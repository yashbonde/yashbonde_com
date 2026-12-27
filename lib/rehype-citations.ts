import type { Reference } from "@/lib/posts";

type Node = {
    type: string;
    tagName?: string;
    value?: string;
    properties?: Record<string, unknown>;
    children?: Node[];
};

const SKIP = new Set(["a", "code", "pre"]);

// Turns "[n]" in the text into a link to the nth reference: its URL when it has
// one, otherwise a red link down to its entry in the reference list.
export function rehypeCitations({ references }: { references: Reference[] }) {
    const link = (label: string, n: number): Node => {
        const { url } = references[n - 1];
        return {
            type: "element",
            tagName: "a",
            properties: {
                href: url ?? `#ref-${n}`,
                "data-ref": String(n),
                ...(!url && { className: ["ref-missing"] }),
            },
            children: [{ type: "text", value: label }],
        };
    };

    const visit = (node: Node) => {
        if (!node.children || SKIP.has(node.tagName ?? "")) return;
        node.children = node.children.flatMap((child) => {
            if (child.type !== "text") {
                visit(child);
                return [child];
            }
            return (child.value ?? "")
                .split(/(\[\d+\])/)
                .filter(Boolean)
                .map((part): Node => {
                    const n = Number(part.match(/^\[(\d+)\]$/)?.[1]);
                    return references[n - 1] ? link(part, n) : { type: "text", value: part };
                });
        });
    };

    return (tree: unknown) => visit(tree as Node);
}
