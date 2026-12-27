"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

// A scaled-down copy of the page pinned to the right edge, like a text editor's
// minimap. Drag the slider to scroll; press anywhere else to jump there.
export default function Minimap() {
    const [mounted, setMounted] = useState(false);
    const boxRef = useRef<HTMLDivElement>(null);
    const pageRef = useRef<HTMLDivElement>(null);
    const sliderRef = useRef<HTMLDivElement>(null);

    useEffect(() => setMounted(true), []);

    useEffect(() => {
        const box = boxRef.current;
        const page = pageRef.current;
        const slider = sliderRef.current;
        const source = document.querySelector("main")?.parentElement;
        if (!mounted || !box || !page || !slider || !source) return;

        const measure = () => {
            const scale = box.clientWidth / source.offsetWidth;
            const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
            const sliderHeight = window.innerHeight * scale;
            const mapHeight = source.offsetHeight * scale;
            // How far the slider can travel. A map taller than the window
            // scrolls along with the page, so the slider still spans the window.
            const travel = Math.max(1, Math.min(mapHeight, box.clientHeight) - sliderHeight);
            return { scale, maxScroll, sliderHeight, travel };
        };

        const sync = () => {
            const { scale, maxScroll, sliderHeight, travel } = measure();
            const top = maxScroll ? (window.scrollY / maxScroll) * travel : 0;
            slider.style.height = `${sliderHeight}px`;
            slider.style.transform = `translateY(${top}px)`;
            page.style.transform = `translateY(${top - window.scrollY * scale}px) scale(${scale})`;
        };

        const copyPage = () => {
            if (!box.clientWidth) return; // hidden on narrow screens
            const copy = source.cloneNode(true) as HTMLElement;
            // The copy must not capture anchors meant for the real page.
            copy.querySelectorAll("[id]").forEach((el) => el.removeAttribute("id"));
            // Nor load embeds a second time; show a block of the same size.
            const embeds = source.querySelectorAll<HTMLElement>("iframe, video");
            copy.querySelectorAll("iframe, video").forEach((el, i) => {
                const block = document.createElement("div");
                block.className = "minimap-embed";
                block.style.cssText = `width:${embeds[i].offsetWidth}px;height:${embeds[i].offsetHeight}px;margin:0 auto`;
                el.replaceWith(block);
            });
            page.style.width = `${source.offsetWidth}px`;
            page.replaceChildren(copy);
            // A page that fits in the window has nothing to navigate.
            box.style.visibility = measure().maxScroll > 0 ? "" : "hidden";
            sync();
        };

        let frame = 0;
        const refresh = () => {
            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(copyPage);
        };

        const scrollTo = (top: number) => window.scrollTo({ top, behavior: "instant" });

        let drag: { y: number; scroll: number } | null = null;
        const onDown = (e: PointerEvent) => {
            if (e.button !== 0) return;
            e.preventDefault();
            if (e.target !== slider) {
                const y = e.clientY - page.getBoundingClientRect().top;
                scrollTo(y / measure().scale - window.innerHeight / 2);
            }
            drag = { y: e.clientY, scroll: window.scrollY };
            box.setPointerCapture(e.pointerId);
            box.dataset.dragging = "";
        };
        const onMove = (e: PointerEvent) => {
            if (!drag) return;
            const { maxScroll, travel } = measure();
            scrollTo(drag.scroll + ((e.clientY - drag.y) * maxScroll) / travel);
        };
        const onUp = () => {
            drag = null;
            delete box.dataset.dragging;
        };

        const observer = new ResizeObserver(refresh);
        observer.observe(source);
        window.addEventListener("resize", refresh);
        window.addEventListener("scroll", sync, { passive: true });
        box.addEventListener("pointerdown", onDown);
        box.addEventListener("pointermove", onMove);
        box.addEventListener("lostpointercapture", onUp);
        return () => {
            cancelAnimationFrame(frame);
            observer.disconnect();
            window.removeEventListener("resize", refresh);
            window.removeEventListener("scroll", sync);
            box.removeEventListener("pointerdown", onDown);
            box.removeEventListener("pointermove", onMove);
            box.removeEventListener("lostpointercapture", onUp);
            page.replaceChildren();
        };
    }, [mounted]);

    if (!mounted) return null;
    return createPortal(
        <div ref={boxRef} className="minimap" aria-hidden="true">
            <div ref={pageRef} className="minimap-page" inert />
            <div ref={sliderRef} className="minimap-slider" />
        </div>,
        document.body
    );
}
