"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { prefersReducedMotion, useBrowserLayoutEffect } from "@/lib/motion";

// "/" and "/about" are two tabs of one page and have their own transition.
const pageOf = (pathname: string) => (pathname === "/about" ? "/" : pathname);

// Plays the page entrance backwards before following a link to another page:
// content first, then the white sheet, down to the grey canvas. The styles are
// under "Page exit" in globals.css, switched on by data-leaving.
export default function PageTransitions() {
    const router = useRouter();
    const pathname = usePathname();

    // The next page has arrived, so let it make its entrance.
    useBrowserLayoutEffect(() => {
        delete document.documentElement.dataset.leaving;
    }, [pathname]);

    useEffect(() => {
        const root = document.documentElement;
        let leaving = 0; // changes whenever an exit starts or is called off
        let rescue: ReturnType<typeof setTimeout>;

        const reset = () => {
            leaving++;
            clearTimeout(rescue);
            delete root.dataset.leaving;
        };

        const onClick = async (e: MouseEvent) => {
            const link = (e.target as Element).closest?.<HTMLAnchorElement>("a[href]");
            if (!link || e.defaultPrevented || e.button !== 0) return;
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
            if ((link.target && link.target !== "_self") || link.hasAttribute("download")) return;
            const url = new URL(link.href);
            if (url.origin !== location.origin || pageOf(url.pathname) === pageOf(location.pathname)) return;
            if (prefersReducedMotion()) return;

            e.preventDefault();
            if ("leaving" in root.dataset) return;
            const href = url.pathname + url.search + url.hash;
            const isFile = /\.\w+$/.test(url.pathname); // standalone HTML, RSS and so on
            if (!isFile) router.prefetch(href);

            const exit = ++leaving;
            root.dataset.leaving = "";
            const animations = document.getAnimations().filter(
                (a) => a instanceof CSSAnimation && a.animationName.endsWith("-out")
            );
            await Promise.race([
                Promise.allSettled(animations.map((a) => a.finished)),
                new Promise((resolve) => setTimeout(resolve, 1000)),
            ]);
            if (exit !== leaving) return; // the reader went back meanwhile

            // Never leave the reader on an empty page if the next one doesn't come.
            rescue = setTimeout(reset, 8000);
            if (isFile) location.assign(href);
            else router.push(href);
        };

        // Pages restored by the back button come back as they were left.
        const onPageShow = (e: PageTransitionEvent) => { if (e.persisted) reset(); };

        document.addEventListener("click", onClick, { capture: true });
        window.addEventListener("popstate", reset);
        window.addEventListener("pageshow", onPageShow);
        return () => {
            clearTimeout(rescue);
            document.removeEventListener("click", onClick, { capture: true });
            window.removeEventListener("popstate", reset);
            window.removeEventListener("pageshow", onPageShow);
        };
    }, [router]);

    return null;
}
