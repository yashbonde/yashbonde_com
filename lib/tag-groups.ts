// Filter groups for the landing page. Posts keep their specific tags in MDX
// (shown on post pages, RSS and llms.txt); the landing filter only shows these
// broader groups. A post matches a group if any of its tags is listed here.
export const TAG_GROUPS: { name: string; tags: string[] }[] = [
    { name: "Agents", tags: ["Agent Engineering", "Toroid Kernel", "Razorpay"] },
    { name: "Neural Automata", tags: ["Neural Automata", "Automata Theory", "Neural Networks", "Transformer", "Research"] },
    { name: "Reinforcement Learning", tags: ["Reinforcement Learning", "Freeciv"] },
    { name: "Project Artha", tags: ["Project Artha"] },
    { name: "Essays", tags: ["Shorts", "Notes", "Bharat (India)"] },
    { name: "Code & Talks", tags: ["Code", "YouTube"] },
];

export function postInGroup(tags: string[] | undefined, groupName: string): boolean {
    const group = TAG_GROUPS.find((g) => g.name === groupName);
    return !!group && !!tags?.some((t) => group.tags.includes(t));
}

// Turns a `?tag=` value into a group name. Old links that used a specific tag
// open the group containing it; anything else (years, unknown tags) shows all.
export function resolveFilter(param: string | null): string | null {
    if (!param) return null;
    if (TAG_GROUPS.some((g) => g.name === param)) return param;
    return TAG_GROUPS.find((g) => g.tags.includes(param))?.name ?? null;
}
