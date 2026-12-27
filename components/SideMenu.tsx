"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";

type Section = { id: string; title: string; nested: boolean };

const LINKS_ID = "important-links";

function headingTitle(heading: HTMLElement) {
    const copy = heading.cloneNode(true) as HTMLElement;
    // KaTeX renders math twice; keep only the visible version.
    copy.querySelectorAll(".katex-mathml").forEach((el) => el.remove());
    return copy.textContent?.trim() ?? "";
}

// Section menu pinned to the left edge. Highlights the section being read and
// scrolls on its own when the list is taller than the window.
export default function SideMenu() {
    const [sections, setSections] = useState<Section[]>([]);
    const [activeId, setActiveId] = useState<string | null>(null);
    const navRef = useRef<HTMLElement>(null);
    const clickedRef = useRef<string | null>(null);

    useEffect(() => {
        const all = [...document.querySelectorAll<HTMLElement>("article :is(h1, h2, h3, h4, [data-menu-item])[id]")];
        // Posts start at different heading levels, so list the top two in use.
        // Marked items, such as speakers, sit under the section they are in.
        const isItem = (h: HTMLElement) => "menuItem" in h.dataset;
        const levels = [...new Set(all.filter((h) => h.id !== LINKS_ID && !isItem(h)).map((h) => h.tagName))].sort();
        const headings = all.filter((h) => h.id === LINKS_ID || isItem(h) || levels.slice(0, 2).includes(h.tagName));
        if (headings.length < 2) return; // nothing to navigate between
        setSections(headings.map((h) => ({
            id: h.id,
            title: headingTitle(h),
            nested: h.id !== LINKS_ID && h.tagName !== levels[0],
        })));

        const update = () => {
            if (clickedRef.current) return setActiveId(clickedRef.current);
            // A heading counts as reached 40px from the top, just past the gap
            // left above it after a jump. Over the last screen that line slides
            // to the bottom, since headings there can't scroll any higher.
            const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
            const range = Math.max(1, Math.min(window.innerHeight, maxScroll));
            const nearEnd = Math.max(0, 1 - (maxScroll - window.scrollY) / range);
            const line = 40 + nearEnd * (window.innerHeight - 40);
            setActiveId(headings.findLast((h) => h.getBoundingClientRect().top <= line)?.id ?? null);
        };
        // A clicked item stays highlighted until the reader scrolls themselves.
        const release = () => { clickedRef.current = null; };
        const inputs = ["wheel", "touchmove", "keydown", "pointerdown"] as const;

        update();
        window.addEventListener("scroll", update, { passive: true });
        window.addEventListener("resize", update);
        inputs.forEach((type) => window.addEventListener(type, release, { passive: true }));
        return () => {
            window.removeEventListener("scroll", update);
            window.removeEventListener("resize", update);
            inputs.forEach((type) => window.removeEventListener(type, release));
        };
    }, []);

    // Keep the highlighted item in view, moving only the menu and not the page.
    useEffect(() => {
        const nav = navRef.current;
        const item = nav?.querySelector<HTMLElement>("[aria-current]");
        if (!nav || !item) return;
        const box = nav.getBoundingClientRect();
        const { top, bottom } = item.getBoundingClientRect();
        if (top < box.top + 40) nav.scrollTop += top - box.top - 40;
        else if (bottom > box.bottom - 40) nav.scrollTop += bottom - box.bottom + 40;
    }, [activeId]);

    const goTo = (e: MouseEvent, id: string) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return; // let new tabs and windows open
        e.preventDefault();
        clickedRef.current = id;
        setActiveId(id);
        const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        document.getElementById(id)?.scrollIntoView({ behavior: reduceMotion ? "instant" : "smooth" });
        window.history.pushState(null, "", `#${id}`);
    };

    if (sections.length === 0) return null;
    return createPortal(
        <nav ref={navRef} className="side-menu" aria-label="Sections">
            <Link href="/" className="side-menu-home" prefetch={false}>yashbonde.com</Link>
            <ul>
                {sections.map(({ id, title, nested }) => (
                    <li key={id}>
                        <a
                            href={`#${id}`}
                            data-nested={nested || undefined}
                            aria-current={id === activeId ? "location" : undefined}
                            onClick={(e) => goTo(e, id)}
                        >
                            {title}
                        </a>
                    </li>
                ))}
            </ul>
        </nav>,
        document.body
    );
}
