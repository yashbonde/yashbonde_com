"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, type ReactNode } from "react";
import { EASE_OUT, prefersReducedMotion, useBrowserLayoutEffect } from "@/lib/motion";

const TABS = [
    { href: "/", label: "Artifacts" },
    { href: "/about", label: "Work" },
];

// Two views of the landing page, one per URL. The URL picks the tab, so links,
// reloads and the back button all work.
export default function HomeTabs({ artifacts, work }: { artifacts: ReactNode; work: ReactNode }) {
    const active = usePathname() === "/about" ? 1 : 0;
    const navRef = useRef<HTMLElement>(null);
    const panelsRef = useRef<HTMLDivElement>(null);
    const previous = useRef(active);

    // Slide the underline to the active tab.
    useBrowserLayoutEffect(() => {
        const nav = navRef.current;
        if (!nav) return;
        const place = () => {
            const tab = nav.querySelector<HTMLElement>("[aria-current]");
            if (!tab) return;
            nav.style.setProperty("--tab-x", `${tab.offsetLeft}px`);
            nav.style.setProperty("--tab-width", `${tab.offsetWidth}px`);
        };
        place();
        // Only animate from the second placement on, not while the page loads.
        const frame = requestAnimationFrame(() => { nav.dataset.ready = ""; });
        const observer = new ResizeObserver(place);
        observer.observe(nav);
        return () => {
            cancelAnimationFrame(frame);
            observer.disconnect();
        };
    }, [active]);

    // Ease between the two heights so the footer glides instead of jumping.
    useBrowserLayoutEffect(() => {
        const panels = panelsRef.current;
        if (!panels || previous.current === active) return;
        const from = panels.children[previous.current] as HTMLElement;
        const to = panels.children[active] as HTMLElement;
        previous.current = active;
        if (prefersReducedMotion()) return;
        const animation = panels.animate(
            [{ height: `${from.offsetHeight}px` }, { height: `${to.offsetHeight}px` }],
            { duration: 420, easing: EASE_OUT }
        );
        return () => animation.cancel();
    }, [active]);

    return (
        <div className="home-views mt-12">
            <nav ref={navRef} className="home-tabs" aria-label="Views">
                {TABS.map(({ href, label }, i) => (
                    <Link key={href} href={href} scroll={false} aria-current={i === active ? "page" : undefined}>
                        {label}
                    </Link>
                ))}
            </nav>
            <div ref={panelsRef} className="home-panels">
                {[artifacts, work].map((panel, i) => (
                    <div
                        key={TABS[i].href}
                        className="home-panel"
                        data-side={i === 0 ? "left" : "right"}
                        data-active={i === active}
                        inert={i !== active}
                    >
                        {panel}
                    </div>
                ))}
            </div>
        </div>
    );
}
