// Draws a small flat picture of a page: a bar per word, plus its pictures, rules,
// code blocks and tables. It reads the layout once and leaves the page alone.
export function drawPage(source: HTMLElement, canvas: HTMLCanvasElement, width: number) {
    const page = source.getBoundingClientRect();
    const scale = width / page.width;
    const height = page.height * scale;
    // Browsers refuse very tall canvases, so long pages get a coarser picture.
    const density = Math.min(window.devicePixelRatio || 1, 2, 16000 / height);
    canvas.width = Math.round(width * density);
    canvas.height = Math.round(height * density);
    canvas.style.height = `${height}px`;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.imageSmoothingQuality = "high";
    ctx.scale(scale * density, scale * density);
    ctx.translate(-page.left, -page.top);

    const fill = (color: string, r: DOMRect) => {
        ctx.fillStyle = color;
        ctx.fillRect(r.left, r.top, r.width, r.height);
    };

    source.querySelectorAll<HTMLElement>("pre, iframe, video, blockquote, hr, td, th, img").forEach((el) => {
        const r = el.getBoundingClientRect();
        if (!r.width) return;
        if (el instanceof HTMLImageElement) {
            if (el.complete && el.naturalWidth) ctx.drawImage(el, r.left, r.top, r.width, r.height);
            else fill("#eceef1", r);
        } else if (el.matches("td, th")) {
            ctx.strokeStyle = "#d1d5db";
            ctx.lineWidth = 2;
            ctx.strokeRect(r.left, r.top, r.width, r.height);
        } else if (el.matches("blockquote")) {
            fill("#6b7280", new DOMRect(r.left, r.top, 6, r.height));
        } else if (el.matches("hr")) {
            fill("#d1d5db", new DOMRect(r.left, r.top, r.width, 3));
        } else {
            fill(el.matches("pre") ? "#eef0f3" : "#e5e7eb", r);
        }
    });

    const inks = new Map<Element, { color: string; bold: boolean } | null>();
    const inkOf = (el: Element) => {
        if (!inks.has(el)) {
            // Math keeps a second, hidden version of itself for screen readers.
            const style = el.closest(".katex-mathml, script, style") ? null : getComputedStyle(el);
            inks.set(el, style && style.visibility !== "hidden"
                ? { color: style.color, bold: Number(style.fontWeight) >= 600 }
                : null);
        }
        return inks.get(el)!;
    };

    const range = document.createRange();
    const texts = document.createTreeWalker(source, NodeFilter.SHOW_TEXT);
    while (texts.nextNode()) {
        const node = texts.currentNode as Text;
        const ink = node.parentElement && inkOf(node.parentElement);
        if (!ink) continue;
        ctx.fillStyle = ink.color;
        ctx.globalAlpha = ink.bold ? 0.85 : 0.5;
        for (const word of node.data.matchAll(/\S+/g)) {
            range.setStart(node, word.index);
            range.setEnd(node, word.index + word[0].length);
            const r = range.getBoundingClientRect();
            // The middle of the line, where the letters are.
            if (r.width) ctx.fillRect(r.left, r.top + r.height * 0.28, r.width, r.height * 0.42);
        }
    }
}
