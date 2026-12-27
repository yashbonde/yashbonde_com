// Filter groups for the landing page. Posts keep their specific tags in MDX
// (shown on post pages, RSS and llms.txt); the landing filter only shows these
// broader groups. A post belongs to exactly one: the first here that lists any of
// its tags, so order matters when a post's tags span several.
// The color marks the group on the landing page; white text must read on it.
export const TAG_GROUPS: { name: string; color: string; tags: string[] }[] = [
    { name: "Agents", color: "#c2410c", tags: ["Agent Engineering", "Toroid Kernel", "Razorpay"] },
    { name: "Neural Automata", color: "#534ab7", tags: ["Neural Automata", "Automata Theory", "Neural Networks", "Transformer", "Research"] },
    { name: "Reinforcement Learning", color: "#0f766e", tags: ["Reinforcement Learning", "Freeciv"] },
    { name: "Project Artha", color: "#a16207", tags: ["Project Artha"] },
    { name: "Essays", color: "#5f6670", tags: ["Shorts", "Notes", "Bharat (India)"] },
    { name: "Code & Talks", color: "#a63a6b", tags: ["Code", "YouTube"] },
];

function groupOf(tags: string[] | undefined): string | undefined {
    return TAG_GROUPS.find((g) => tags?.some((t) => g.tags.includes(t)))?.name;
}

// Turns a `?tag=` value into a group name. Old links that used a specific tag
// open the group containing it; anything else (years, unknown tags) shows all.
export function resolveFilter(param: string | null): string | null {
    if (!param) return null;
    if (TAG_GROUPS.some((g) => g.name === param)) return param;
    return TAG_GROUPS.find((g) => g.tags.includes(param))?.name ?? null;
}

export function groupColor(groupName: string): string | undefined {
    return TAG_GROUPS.find((g) => g.name === groupName)?.color;
}

type Tagged = { frontMatter: { tags?: string[] } };

// The one group that stands for a set of posts: whichever is most common.
export function topicOf(posts: Tagged[]): string | undefined {
    const counts = new Map<string, number>();
    for (const post of posts) {
        const name = groupOf(post.frontMatter.tags);
        if (name) counts.set(name, (counts.get(name) ?? 0) + 1);
    }
    return [...counts].sort((a, b) => b[1] - a[1])[0]?.[0];
}

// The landing page shows a series as one row, and other posts on their own.
export function rowKey(post: { slug: string; group?: string }): string {
    return post.group ? `group-${post.group}` : post.slug;
}

// Topic of every landing row. A series stays whole under a single topic, even
// when one of its posts is tagged differently.
export function rowTopics(posts: (Tagged & { slug: string; group?: string })[]): Map<string, string | undefined> {
    const rows = new Map<string, Tagged[]>();
    for (const post of posts) rows.set(rowKey(post), [...(rows.get(rowKey(post)) ?? []), post]);
    return new Map([...rows].map(([key, rowPosts]) => [key, topicOf(rowPosts)]));
}
