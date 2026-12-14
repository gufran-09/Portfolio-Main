import { act } from "react";
import { createRoot } from "react-dom/client";
import AchievementsCredentials from "../AchievementsCredentials.jsx";

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

let container = null;
let root = null;

beforeAll(() => {
    global.IntersectionObserver = class {
        observe() {}
        unobserve() {}
        disconnect() {}
    };
});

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

describe("AchievementsCredentials hover-reveal & lightbox", () => {
    test("renders achievements & certifications and opens lightbox for Agent Ascend", async () => {
        await act(async () => {
            root.render(<AchievementsCredentials />);
        });
        await flush();

        const agentCard = container.querySelector('[data-testid="achievement-card-agent-ascend"]');
        expect(agentCard).not.toBeNull();
        expect(agentCard.textContent).toContain("Bower AI Hackathon - Runner-Up");
        expect(agentCard.querySelector("img")?.getAttribute("src")).toBe(
            "/assets/images/agent-ascend-award.jpg"
        );

        const viewBtn = Array.from(agentCard.querySelectorAll("button")).find((b) =>
            b.textContent.includes("View Achievement")
        );
        expect(viewBtn).toBeTruthy();

        await act(async () => {
            viewBtn.click();
        });
        await flush();

        const lightbox = container.querySelector('[data-testid="evidence-lightbox"]');
        expect(lightbox).not.toBeNull();
        expect(document.body.style.overflow).toBe("hidden");

        await act(async () => {
            window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
        });
        await flush(250);

        expect(container.querySelector('[data-testid="evidence-lightbox"]')).toBeNull();
        expect(document.body.style.overflow).toBe("");
    });

    test("renders uploaded achievement photos and toggles mobile preview", async () => {
        await act(async () => {
            root.render(<AchievementsCredentials />);
        });
        await flush();

        const festronix = container.querySelector(
            '[data-testid="achievement-card-festronix-webathon-2025"]'
        );
        expect(
            festronix.querySelector('img[src="/assets/images/festronix-webathon-2025.jpg"]')
        ).not.toBeNull();

        const mathDay = container.querySelector(
            '[data-testid="achievement-card-national-mathematics-day"]'
        );
        expect(
            mathDay.querySelector('img[src="/assets/images/national-mathematics-day.jpg"]')
        ).not.toBeNull();

        const awsSbg = container.querySelector(
            '[data-testid="achievement-card-aws-sbg-leadership"]'
        );
        expect(
            awsSbg.querySelector('img[src="/assets/images/aws-sbg-leadership.jpg"]')
        ).not.toBeNull();

        const awsCert = container.querySelector('[data-testid="certification-card-aws-ccp"]');
        expect(
            awsCert.querySelector('img[src="/assets/images/aws-ccp-badge.png"]')
        ).not.toBeNull();
        expect(awsCert.textContent).toContain("Verify Credential");
        expect(awsCert.querySelector('a[href*="credly.com"]')).not.toBeNull();

        const previewImgs = Array.from(
            container.querySelectorAll('article button[aria-label^="Enlarge "] img')
        );
        expect(previewImgs.length).toBeGreaterThanOrEqual(4);
        for (const img of previewImgs) {
            expect(img.className).toContain("object-contain");
            expect(img.className).toContain("object-center");
            expect(img.className).not.toContain("object-cover");
        }
    });
});
