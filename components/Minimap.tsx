"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { drawPage } from "@/lib/draw-page";

// A small picture of the page pinned to the right edge, like a text editor's
// minimap. Drag the slider to scroll; press anywhere else to jump there.
// Scrolling only slides the picture: nothing is measured or drawn, which is what
// keeps it smooth in Safari.
export default function Minimap() {
    const [mounted, setMounted] = useState(false);
    const boxRef = useRef<HTMLDivElement>(null);
    const pageRef = useRef<HTMLCanvasElement>(null);
    const sliderRef = useRef<HTMLDivElement>(null);

    useEffect(() => setMounted(true), []);

    useEffect(() => {
        const box = boxRef.current;
        const page = pageRef.current;
        const slider = sliderRef.current;
        const source = document.querySelector("main")?.parentElement;
        if (!mounted || !box || !page || !slider || !source) return;

        let size = { scale: 1, maxScroll: 0, travel: 1 };
        let frame = 0;
        let timer: ReturnType<typeof setTimeout> | undefined;

        const place = () => {
            frame = 0;
            const { scale, maxScroll, travel } = size;
            // Safari scrolls past both ends and springs back.
            const scroll = Math.min(maxScroll, Math.max(0, window.scrollY));
            const top = maxScroll ? (scroll / maxScroll) * travel : 0;
            slider.style.transform = `translate3d(0, ${top}px, 0)`;
            page.style.transform = `translate3d(0, ${top - scroll * scale}px, 0)`;
        };
        const draw = () => {
            timer = undefined;
            if (!box.clientWidth) return; // hidden on narrow screens
            const scale = box.clientWidth / source.offsetWidth;
            const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
            const sliderHeight = window.innerHeight * scale;
            // How far the slider can travel. A map taller than the window
            // scrolls along with the page, so the slider still spans the window.
            const travel = Math.max(1, Math.min(source.offsetHeight * scale, box.clientHeight) - sliderHeight);
            size = { scale, maxScroll, travel };
            slider.style.height = `${sliderHeight}px`;
            // A page that fits in the window has nothing to navigate.
            box.style.visibility = maxScroll > 0 ? "" : "hidden";
            if (maxScroll > 0) drawPage(source, page, box.clientWidth);
            place();
        };

        // Wait for things to settle, so a burst of changes is drawn once.
        const refresh = () => {
            clearTimeout(timer);
            timer = setTimeout(draw, 150);
        };

        const onScroll = () => {
            frame ||= requestAnimationFrame(place);
            if (timer) refresh(); // hold any redraw until scrolling stops
        };

        // The page slides into place as it opens; draw it where it comes to rest.
        let stopped = false;
        const entrance = source.getAnimations({ subtree: true }).map((a) => a.finished);
        Promise.race([Promise.allSettled(entrance), new Promise((resolve) => setTimeout(resolve, 2000))])
            .then(() => { if (!stopped) draw(); });

        const scrollTo = (top: number) => window.scrollTo({ top, behavior: "instant" });

        let drag: { y: number; scroll: number } | null = null;
        const onDown = (e: PointerEvent) => {
            if (e.button !== 0) return;
            e.preventDefault();
            if (e.target !== slider) {
                const y = e.clientY - page.getBoundingClientRect().top;
                scrollTo(y / size.scale - window.innerHeight / 2);
            }
            drag = { y: e.clientY, scroll: window.scrollY };
            box.setPointerCapture(e.pointerId);
            box.dataset.dragging = "";
        };
        const onMove = (e: PointerEvent) => {
            if (!drag) return;
            scrollTo(drag.scroll + ((e.clientY - drag.y) * size.maxScroll) / size.travel);
        };
        const onUp = () => {
            drag = null;
            delete box.dataset.dragging;
        };

        const observer = new ResizeObserver(refresh);
        observer.observe(source);
        window.addEventListener("resize", refresh);
        window.addEventListener("scroll", onScroll, { passive: true });
        // Pictures load late, and load events don't bubble.
        source.addEventListener("load", refresh, true);
        box.addEventListener("pointerdown", onDown);
        box.addEventListener("pointermove", onMove);
        box.addEventListener("lostpointercapture", onUp);
        return () => {
            stopped = true;
            clearTimeout(timer);
            cancelAnimationFrame(frame);
            observer.disconnect();
            window.removeEventListener("resize", refresh);
            window.removeEventListener("scroll", onScroll);
            source.removeEventListener("load", refresh, true);
            box.removeEventListener("pointerdown", onDown);
            box.removeEventListener("pointermove", onMove);
            box.removeEventListener("lostpointercapture", onUp);
        };
    }, [mounted]);

    if (!mounted) return null;
    return createPortal(
        <div ref={boxRef} className="minimap" aria-hidden="true">
            <canvas ref={pageRef} className="minimap-page" />
            <div ref={sliderRef} className="minimap-slider" />
        </div>,
        document.body
    );
}
