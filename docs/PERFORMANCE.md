# Performance & Accessibility

- **Performance**: Lazy-loaded `GufranChatWindow` (`React.lazy` + `Suspense`), `loading="lazy"` on below-the-fold images, `esbuild`-minified Lambda bundle (`<1MB`), and BM25 retrieval cached in Lambda memory across warm invocations.
- **Scroll & Motion**: `prefers-reduced-motion` respected across Hero, About, Experience (GSAP ScrollTrigger disabled on mobile and reduced-motion), Projects, and `GufranMascot`.
- **Accessibility**: Keyboard-accessible mascot button, `Escape`-to-close chat dialog, `aria-label`s, `aria-live="polite"` status updates, and high-contrast `#111827` / `#374151` text on light backgrounds.
