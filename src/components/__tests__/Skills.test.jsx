import { act } from "react";
import { createRoot } from "react-dom/client";
import Skills from "../Skills.jsx";
import { TECH_STACK_CATEGORIES } from "../../data/techStack.js";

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
});

afterEach(() => {
    act(() => {
        root.unmount();
    });
    container.remove();
    container = null;
});

describe("Skills & TechLogo", () => {
    test("renders all categories and technology names without truncation", async () => {
        await act(async () => {
            root.render(<Skills />);
        });

        const allItems = TECH_STACK_CATEGORIES.flatMap((c) => c.items);
        for (const item of allItems) {
            expect(container.textContent).toContain(item.name);
        }

        const truncated = container.querySelectorAll(".truncate");
        expect(truncated.length).toBe(0);

        const logos = container.querySelectorAll("svg, img");
        expect(logos.length).toBeGreaterThanOrEqual(allItems.length);
    });
});
