import { act } from "react";
import { createRoot } from "react-dom/client";
import Projects from "../../Projects.jsx";

jest.mock("react-router-dom", () => ({
    Link: ({ children, to, ...rest }) => (
        <a href={to} {...rest}>
            {children}
        </a>
    ),
}));

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

beforeAll(() => {
    global.IntersectionObserver = class {
        observe() {}
        unobserve() {}
        disconnect() {}
    };
});

let container = null;
let root = null;

beforeEach(() => {
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
    document.body.style.overflow = "";
});

afterEach(() => {
    act(() => {
        root.unmount();
    });
    container.remove();
    container = null;
    document.body.style.overflow = "";
});

async function flush(ms = 30) {
    await act(async () => {
        await new Promise((r) => setTimeout(r, ms));
    });
}

function renderProjects() {
    return act(async () => {
        root.render(<Projects />);
    });
}

describe("Projects & ProjectDetailsModal", () => {
    test("opens Loan Sentry modal on card click, cycles screenshots, locks body scroll, and closes on Escape", async () => {
        await renderProjects();

        const card = container.querySelector('[data-testid="project-card-01"] article');
        expect(card).not.toBeNull();

        await act(async () => {
            card.click();
        });
        await flush();

        const modal = container.querySelector('[data-testid="project-details-modal"]');
        expect(modal).not.toBeNull();
        expect(modal.textContent).toContain("Loan Sentry");
        expect(modal.textContent).toContain("My Contribution");
        expect(modal.textContent).toContain("Key Highlights");
        expect(modal.textContent).toContain("Architecture");
        expect(document.body.style.overflow).toBe("hidden");

        const nextBtn = modal.querySelector('button[aria-label="Next screenshot"]');
        expect(nextBtn).not.toBeNull();
        const firstImgAlt = modal.querySelector("img[alt]")?.getAttribute("alt");
        await act(async () => {
            nextBtn.click();
        });
        await flush();
        const secondImgAlt = modal.querySelector("img[alt]")?.getAttribute("alt");
        expect(secondImgAlt).not.toBe(firstImgAlt);

        await act(async () => {
            window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
        });
        await flush(250);

        expect(container.querySelector('[data-testid="project-details-modal"]')).toBeNull();
        expect(document.body.style.overflow).toBe("");
    });

    test("clicking GitHub link on Loan Sentry card does not open modal", async () => {
        await renderProjects();

        const ghLink = container.querySelector(
            '[data-testid="project-card-01"] a[aria-label="Loan Sentry GitHub repository"]'
        );
        expect(ghLink).not.toBeNull();

        await act(async () => {
            ghLink.click();
        });
        await flush();

        expect(container.querySelector('[data-testid="project-details-modal"]')).toBeNull();
    });

    test("switches across all 5 case study tabs cleanly for Cortex Flow without leaking other projects", async () => {
        await renderProjects();

        await act(async () => {
            container.querySelector('[data-testid="project-card-02"] article').click();
        });
        await flush();

        const modal = container.querySelector('[data-testid="project-details-modal"]');
        expect(modal.textContent).toContain("Cortex Flow");

        const tabs = [
            { id: "architecture", expected: "Express 5 Engine" },
            { id: "contribution", expected: "Individual Engineering Contributions" },
            { id: "tech-stack", expected: "Backend" },
            { id: "learnings", expected: "AES-256-GCM" },
            { id: "overview", expected: "Key Highlights" },
        ];

        for (const tab of tabs) {
            await act(async () => {
                modal.querySelector(`[data-testid="project-tab-${tab.id}"]`).click();
            });
            await flush();
            expect(modal.textContent).toContain(tab.expected);
            expect(modal.textContent).not.toContain("Loan Sentry");
        }
    });
});
