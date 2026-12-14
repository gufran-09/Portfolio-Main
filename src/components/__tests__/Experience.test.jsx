import { act } from "react";
import { createRoot } from "react-dom/client";
import gsap from "gsap";
import Experience from "../Experience.jsx";
import { EXPERIENCE } from "../../data/content.js";

jest.mock("gsap", () => {
    const revert = jest.fn();
    return {
        __esModule: true,
        default: {
            registerPlugin: jest.fn(),
            to: jest.fn(),
            matchMedia: jest.fn(() => ({
                add: (_query, cb) => cb(),
                revert,
            })),
            __mockRevert: revert,
        },
    };
});

jest.mock("gsap/ScrollTrigger", () => ({
    __esModule: true,
    ScrollTrigger: {
        refresh: jest.fn(),
    },
}));

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

let container = null;
let root = null;

beforeAll(() => {
    global.IntersectionObserver = class {
        observe() {}
        unobserve() {}
        disconnect() {}
    };

    if (!window.matchMedia) {
        window.matchMedia = (query) => ({
            matches: query.includes("min-width: 768px"),
            media: query,
            onchange: null,
            addListener: () => {},
            removeListener: () => {},
            addEventListener: () => {},
            removeEventListener: () => {},
            dispatchEvent: () => false,
        });
    }
});

beforeEach(() => {
    gsap.to.mockClear();
    gsap.__mockRevert.mockClear();
    gsap.matchMedia.mockImplementation(() => ({
        add: (_query, cb) => cb(),
        revert: gsap.__mockRevert,
    }));
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
});

afterEach(() => {
    act(() => {
        root.unmount();
    });
    container.remove();
    container = null;
});

describe("Experience GSAP Pinned Horizontal Section", () => {
    test("renders all experience panels with dynamic numbering, GSAP ScrollTrigger config, and cleanup", async () => {
        await act(async () => {
            root.render(<Experience />);
        });

        const total = String(EXPERIENCE.length).padStart(2, "0");

        EXPERIENCE.forEach((item, idx) => {
            const num = String(idx + 1).padStart(2, "0");
            const desktopPanel = container.querySelector(
                `[data-testid="experience-row-${idx + 1}"]`
            );
            const mobilePanel = container.querySelector(
                `[data-testid="experience-mobile-row-${idx + 1}"]`
            );

            expect(desktopPanel).not.toBeNull();
            expect(mobilePanel).not.toBeNull();
            expect(desktopPanel.className).toContain("w-screen");
            expect(desktopPanel.textContent).toContain(item.role);
            expect(desktopPanel.textContent).toContain(item.org);
            expect(desktopPanel.textContent).toContain(item.period);
            expect(desktopPanel.textContent).toContain(num);
            expect(desktopPanel.textContent).toContain(total);
        });

        const firstPanel = container.querySelector('[data-testid="experience-row-1"]');
        expect(firstPanel.textContent).toContain("Scroll to explore");

        const massMutualPanel = container.querySelector('[data-testid="experience-row-3"]');
        expect(massMutualPanel.textContent).toContain("MassMutual");
        expect(massMutualPanel.textContent).toContain("Technical Training & Exposure");
        expect(massMutualPanel.textContent).toContain("Software Engineering");
        expect(massMutualPanel.textContent).toContain("Cloud Engineering & DevOps");
        expect(massMutualPanel.textContent).toContain("Artificial Intelligence");

        expect(gsap.to).toHaveBeenCalledTimes(1);
        const [, tweenConfig] = gsap.to.mock.calls[0];
        expect(tweenConfig.ease).toBe("none");
        expect(typeof tweenConfig.x).toBe("function");
        expect(tweenConfig.scrollTrigger.pin).toBe(true);
        expect(tweenConfig.scrollTrigger.pinSpacing).toBe(true);
        expect(tweenConfig.scrollTrigger.invalidateOnRefresh).toBe(true);
        expect(typeof tweenConfig.scrollTrigger.end).toBe("function");

        act(() => {
            root.unmount();
        });
        expect(gsap.__mockRevert).toHaveBeenCalled();
    });
});
