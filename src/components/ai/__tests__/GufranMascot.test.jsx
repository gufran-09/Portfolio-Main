import { act } from "react";
import { createRoot } from "react-dom/client";
import GufranMascot from "../GufranMascot.jsx";

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

let container = null;
let root = null;

beforeAll(() => {
    window.HTMLElement.prototype.scrollIntoView = jest.fn();
});

beforeEach(() => {
    sessionStorage.clear();
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);

    global.fetch = jest.fn((url) => {
        if (String(url).includes("/api/chat/health")) {
            return Promise.resolve({
                ok: true,
                json: () => Promise.resolve({ ok: true }),
            });
        }
        return Promise.resolve({
            ok: true,
            status: 200,
            headers: { get: () => "application/json" },
            json: () =>
                Promise.resolve({
                    reply: "Gufran is a Software Engineer at Vardhaman College of Engineering.",
                }),
        });
    });
});

afterEach(() => {
    act(() => {
        root.unmount();
    });
    container.remove();
    container = null;
    jest.restoreAllMocks();
});

async function flush(ms = 20) {
    await act(async () => {
        await new Promise((r) => setTimeout(r, ms));
    });
}

describe("GufranMascot", () => {
    test("opens chat window on mascot click and displays welcome & suggested chips", async () => {
        await act(async () => {
            root.render(<GufranMascot />);
        });

        const mascotBtn = container.querySelector('[data-testid="gufran-mascot-button"]');
        expect(mascotBtn).not.toBeNull();

        await act(async () => {
            mascotBtn.click();
        });
        await flush();

        const dialog = container.querySelector('[data-testid="gufran-chat-window"]');
        expect(dialog).not.toBeNull();
        expect(dialog.textContent).toMatch(/Hey! I'm Gufran AI/i);
        expect(dialog.textContent).toContain("Who is Gufran? What does he specialize in?");
    });

    test("submits suggested question without client systemPrompt and renders AI reply", async () => {
        await act(async () => {
            root.render(<GufranMascot />);
        });
        await act(async () => {
            container.querySelector('[data-testid="gufran-mascot-button"]').click();
        });
        await flush();

        const chip = Array.from(container.querySelectorAll("button")).find(
            (b) => b.textContent === "Who is Gufran? What does he specialize in?"
        );
        expect(chip).toBeTruthy();

        await act(async () => {
            chip.click();
        });
        await flush();

        expect(container.textContent).toMatch(
            /Gufran is a Software Engineer at Vardhaman College of Engineering./i
        );

        const chatCall = global.fetch.mock.calls.find(([url]) =>
            String(url).includes("/api/chat/stream")
        );
        expect(chatCall).toBeTruthy();
        const sentBody = JSON.parse(chatCall[1].body);
        expect(sentBody.message).toBe("Who is Gufran? What does he specialize in?");
        expect(sentBody.systemPrompt).toBeUndefined();
    });

    test("shows error banner and allows retry when backend fails", async () => {
        let shouldFail = true;
        global.fetch = jest.fn((url) => {
            if (String(url).includes("/api/chat/health")) {
                return Promise.resolve({ ok: true, json: () => Promise.resolve({ ok: true }) });
            }
            if (shouldFail) {
                return Promise.resolve({
                    ok: false,
                    status: 503,
                    headers: { get: () => "application/json" },
                    json: () => Promise.resolve({ detail: "Provider temporarily unavailable." }),
                });
            }
            return Promise.resolve({
                ok: true,
                status: 200,
                headers: { get: () => "application/json" },
                json: () => Promise.resolve({ reply: "Recovered response about AWS." }),
            });
        });

        await act(async () => {
            root.render(<GufranMascot />);
        });
        await act(async () => {
            container.querySelector('[data-testid="gufran-mascot-button"]').click();
        });
        await flush();

        const chip = Array.from(container.querySelectorAll("button")).find(
            (b) => b.textContent === "What is his experience with AWS?"
        );
        await act(async () => {
            chip.click();
        });
        await flush();

        const alert = container.querySelector('[role="alert"]');
        expect(alert).not.toBeNull();
        expect(alert.textContent).toMatch(/Provider temporarily unavailable./i);

        shouldFail = false;
        const retryBtn = Array.from(container.querySelectorAll("button")).find(
            (b) => b.textContent === "Retry"
        );
        await act(async () => {
            retryBtn.click();
        });
        await flush();

        expect(container.textContent).toMatch(/Recovered response about AWS./i);
    });

    test("closes chat window when close button is clicked", async () => {
        await act(async () => {
            root.render(<GufranMascot />);
        });
        await act(async () => {
            container.querySelector('[data-testid="gufran-mascot-button"]').click();
        });
        await flush();

        const closeBtn = container.querySelector('[aria-label="Close chat"]');
        expect(closeBtn).not.toBeNull();

        await act(async () => {
            closeBtn.click();
        });
        await flush(350);

        expect(container.querySelector('[data-testid="gufran-chat-window"]')).toBeNull();
    });
});
