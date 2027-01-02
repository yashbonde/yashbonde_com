import fs from "node:fs/promises";
import { readFileSync } from "node:fs";
import path from "node:path";
import matter from "gray-matter";

const CONTENT_DIRS = [
    path.join(process.cwd(), "content", "blog"),
];

export type Reference = {
    title: string;
    url?: string;
    author?: string;
    year?: string | number;
};

export type FrontMatter = {
    title: string;
    subtitle?: string;
    date?: string;
    tags?: string[];
    disclaimer?: string;
    ogImage?: string;
    generated?: boolean;
    hide?: boolean;
    // Both are on unless set to false.
    minimap?: boolean;
    sideMenu?: boolean;
    eyebrow?: string;
    generator?: string;
    references: Reference[];
    [key: string]: unknown;
};

export type Post = {
    slug: string;
    url?: string;
    group?: string;
    subgroup?: string;
    frontMatter: FrontMatter;
};

// The index controls ordering and includes non-post artifacts. For internal posts,
// metadata comes from MDX frontmatter so titles, tags, and visibility have one
// source of truth.
const POST_INDEX: { slug: string; url?: string; title: string; date: string; tags: string[]; group?: string; subgroup?: string; generated?: boolean; eyebrow?: string; generator?: string; ogImage?: string }[] = [
    // 2027
    { slug: "toroid-kernel", url: "https://toroid-kernel.yashbonde.com", title: "Toroid Kernel: a harness for distributed intelligence", date: "2027-01-02", tags: ["Toroid Kernel", "Agent Engineering"] },

    // 2026
    { group: "Code Lattice: New dimensions for coding", slug: "code-lattice-paper", title: "Code Lattice: Traffic-Shaped Codebases Under Human Judgement", date: "2026-12-09", tags: ["Agent Engineering"] },
    { group: "Code Lattice: New dimensions for coding", slug: "code-lattice-toroid", url: "/pages/code-lattice-toroid.html", title: "Code Lattice for Toroid", date: "2026-12-10", tags: ["Agent Engineering"] },
    { group: "Code Lattice: New dimensions for coding", slug: "code-lattice-fieldday", url: "/pages/code-lattice-fieldday.html", title: "Code Lattice for Fieldday", date: "2026-12-06", tags: ["Agent Engineering"] },
    { group: "Code Lattice: New dimensions for coding", slug: "code-lattice-skill", url: "/pages/code-lattice-skill.html", title: "Code Lattice Skill", date: "2026-12-27", tags: ["Agent Engineering"] },
    { group: "Code Lattice: New dimensions for coding", slug: "code-lattice-related-work", url: "/pages/code-lattice-related-work.html", title: "Code Lattice: Related Work", date: "2026-12-06", tags: ["Agent Engineering"] },

    { slug: "artha-bench", title: "Can a model build the library?", date: "2026-08-09", tags: ["Project Artha"], ogImage: "https://data.yashbonde.com/website/images/artha-bench-temple.webp" },
    { slug: "razorpay-ai-learnings", title: "8 lessons working in Agentic Era", date: "2026-07-31", tags: ["Razorpay", "Agent Engineering"], ogImage: "https://data.yashbonde.com/website/images/red-mountain-viaduct.webp" },
    { slug: "toroid-agentic-kernels", title: "Toroid: Agentic Micro-Kernels", date: "2026-04-20", tags: ["Toroid Kernel", "Agent Engineering"], ogImage: "https://data.yashbonde.com/website/images/toroid-OG-image.og.jpg" },
    // { slug: "automata/6-anna-nueral-model", title: "Neural Automata #6: ANNA", date: "2026-02-13", tags: ["Notes", "Neural Automata", "Neural Networks", "Research"] },
    // { slug: "automata/5-i-mean-why", title: "Neural Automata #5: I mean, why?", date: "2026-02-12", tags: ["Notes", "Neural Automata", "Neural Networks", "Research"] },

    // { group: "Neural Automata", slug: "automata/4a-code-review-neural-automata", title: "Neural Automata #4a: Technical Overview", date: "2026-02-11", tags: ["Notes", "Neural Automata", "Neural Networks", "Research"] },
    // { slug: "automata/4-literature-review-neural-automata", title: "Neural Automata #4: Literature review", date: "2026-02-11", tags: ["Notes", "Neural Automata", "Neural Networks", "Research"] },
    { group: "Neural Automata", slug: "automata/3-types-of-automata", title: "Neural Automata #3: The species of computers", date: "2026-02-15", tags: ["Notes", "Neural Automata", "Neural Networks"] },
    { group: "Neural Automata", slug: "automata/2-real-computers", title: "Neural Automata #2: How to build a computer", date: "2026-02-14", tags: ["Notes", "Automata Theory", "Neural Networks"] },
    { group: "Neural Automata", slug: "automata/1-automata-history", title: "Neural Automata #1: Theoretical computers", date: "2026-02-06", tags: ["Notes", "Automata Theory"] },
    { group: "Neural Automata", slug: "automata/0-prologue-start", title: "Neural Automata #0: Hitchhiker's Guide", date: "2026-02-05", tags: ["Notes", "Automata Theory", "Neural Networks"] },
    { group: "Neural Automata", subgroup: "Supplementary", slug: "industrial-automaton", url: "https://github.com/yashbonde/industrial-automaton", title: "Code Repo (industrial-automaton)", date: "2026-02-24", tags: ["Code", "Neural Automata"] },
    { group: "Neural Automata", subgroup: "Supplementary", slug: "neural-automata-implicit-transformers", url: "/pages/neural-automata-implicit-transformers.html", title: "Neural Automata: Implicit Memory Models", date: "2026-02-17", tags: ["Notes", "Neural Automata"] },
    { group: "Neural Automata", subgroup: "Supplementary", slug: "neural-automata-matrix-memory", url: "/pages/neural-automata-matrix-memory.html", title: "Neural Automata: Matrix (Random Access) Memory", date: "2026-02-17", tags: ["Notes", "Neural Automata"] },
    { group: "Neural Automata", subgroup: "Supplementary", slug: "neural-automata-stack-rnn-comparison", url: "/pages/neural-automata-stack-rnn-comparison.html", title: "Neural Automata: Stack Memory Models", date: "2026-02-17", tags: ["Notes", "Neural Automata", "Research"] },
    { group: "Neural Automata", subgroup: "Supplementary", slug: "neural-automata-task-visualizer", url: "/pages/neural-automata-task-visualizer.html", title: "Neural Automata Task Visualizer", date: "2026-02-13", tags: ["Notes", "Neural Automata", "Research"] },
    { slug: "open-square-prism", url: "https://github.com/yashbonde/open-square-prism", title: "Open<sup>2</sup>Prism: A clone of OpenAI Prism for personal notes", date: "2026-02-04", tags: ["Code"] },

    // 2025
    { slug: "panchayati-raj", title: "Did India's Constitution makers really care about local democracy?", date: "2025-11-30", tags: ["Bharat (India)"] },
    { slug: "software-of-making", title: "The software of making", date: "2025-06-21", tags: ["Shorts"] },
    { slug: "on-rag-system-basics", title: "On RAG system basics", date: "2025-02-22", tags: ["Agent Engineering"] },
    { group: "Project Arth", slug: "artha/project-arth-ui-design-and-implementation", title: "Project Arth: UI Design and Implementation", date: "2025-01-20", tags: ["Project Artha"] },
    { group: "Project Arth", slug: "artha/project-arth-introduction", title: "Project Arth: Introduction", date: "2025-01-15", tags: ["Project Artha"] },

    // 2024
    { group: "Musings", slug: "every-diwali-i-do-something-just-for-my-personal-growth", title: "Third in the series of musings", date: "2024-10-31", tags: ["Shorts"] },

    // 2023
    { slug: "accel-india-talk-2023-youtube", url: "https://www.youtube.com/watch?v=cDOdAUYIJ_k", title: "Accel India Summit (YouTube)", date: "2023-11-03", tags: ["YouTube"] },

    // 2020
    { group: "Chess Engine", slug: "chess-ai-youtube", url: "https://www.youtube.com/watch?v=Xd0psila1Ug&list=PLDwlXbwbl9GN4byp44SmqzrRGwHNbUqg3", title: "Chess AI Livestreams (YouTube)", date: "2020-11-30", tags: ["YouTube"] },
    { group: "Chess Engine", slug: "chess-engine-part-1-5", title: "Chess Engine - (Part 1.5)", date: "2020-11-23", tags: ["Neural Networks", "Research"] },
    { group: "Chess Engine", slug: "chess-engine-part-1", title: "Chess Engine - (Part 1)", date: "2020-11-21", tags: ["Neural Networks", "Research"] },
    { slug: "reading-list-neural-graph-execution", title: "Reading List on Neural Graph Execution", date: "2020-05-11", tags: ["Neural Networks", "Neural Automata", "Research", "Notes"] },
    { group: "Barto Sutton", slug: "rl/chapter-6-exercises", title: "RL Chapter 6: Exercises", date: "2020-04-27", tags: ["Reinforcement Learning", "Notes"] },
    { group: "Barto Sutton", slug: "rl/chapter-6-temporal-difference-learning", title: "RL Chapter 6: Temporal Difference Learning", date: "2020-04-27", tags: ["Reinforcement Learning", "Notes"] },
    { group: "Barto Sutton", slug: "rl/chapter-5-exercises", title: "RL Chapter 5: Exercises", date: "2020-04-11", tags: ["Reinforcement Learning", "Notes"] },
    { group: "Barto Sutton", slug: "rl/chapter-5-monte-carlo-methods", title: "RL Chapter 5: Monte Carlo Methods", date: "2020-04-11", tags: ["Reinforcement Learning", "Notes"] },
    { slug: "teaching-machines-rules-algorithms-cellular-automata", title: "Teaching Machines Rules and Algorithms", date: "2020-04-04", tags: ["Neural Networks", "Neural Automata", "Research"] },

    // 2019
    { group: "Barto Sutton", slug: "rl/chapter-4-dynamic-programming", title: "RL Chapter 4: Dynamic Programming", date: "2019-08-25", tags: ["Reinforcement Learning", "Notes"] },
    { group: "Barto Sutton", slug: "rl/chapter-4-exercises", title: "RL Chapter 4: Exercises", date: "2019-08-25", tags: ["Reinforcement Learning", "Notes"] },
    { group: "Barto Sutton", slug: "rl/chapter-3-goals-and-rewards", title: "RL Chapter 3: Goals and Rewards", date: "2019-07-14", tags: ["Reinforcement Learning", "Notes"] },
    { slug: "how-to-read-textbooks-like-pro", title: "How to Read Textbooks like a Pro", date: "2019-05-31", tags: ["Shorts"] },
    { group: "Barto Sutton", slug: "rl/chapter-2-additional-topics", title: "RL Chapter 2: Additional Topics", date: "2019-05-19", tags: ["Reinforcement Learning", "Notes"] },
    { group: "Barto Sutton", slug: "rl/chapter-2-exercises", title: "RL Chapter 2: Exercises", date: "2019-05-19", tags: ["Reinforcement Learning", "Notes"] },
    { group: "Barto Sutton", slug: "rl/chapter-2-multi-armed-bandit", title: "RL Chapter 2: Multi-Armed Bandit", date: "2019-05-19", tags: ["Reinforcement Learning", "Notes"] },
    { slug: "transfer-learning-rl-generative-models", title: "Transfer Learning in RL using Generative Models", date: "2019-01-23", tags: ["Research"] },
    { group: "Freeciv", slug: "freeciv-learning-environment-update-2", title: "Freeciv Learning Environment Update #2", date: "2019-01-08", tags: ["Freeciv"] },

    // 2018
    { group: "Musings", slug: "second-series-musings", title: "Second in the Series of Musings", date: "2018-12-29", tags: ["Shorts"] },
    { group: "Freeciv", slug: "lets-go-over-few-things-freeciv", title: "Let's go over a few things freeciv!", date: "2018-11-19", tags: ["Freeciv"] },
    { group: "Freeciv", slug: "call-for-army-of-beasts", title: "Call for an Army of Be(a)sts!", date: "2018-11-09", tags: ["Freeciv"] },
    { slug: "the-mathematical-probability-of-failure", title: "The mathematical probability of failure", date: "2018-10-04", tags: ["Shorts"] },
    { group: "Let's build 'Attention is all you need'", slug: "lets-build-attention-is-all-you-need-2-2", title: "Let's build 'Attention is all you need' — 2/2", date: "2018-09-21", tags: ["Transformer", "Neural Networks"] },
    { group: "Let's build 'Attention is all you need'", slug: "lets-build-attention-is-all-you-need-1-2", title: "Let's build 'Attention is all you need' — 1/2", date: "2018-08-27", tags: ["Transformer", "Neural Networks", "Notes"] },
    { group: "Musings", slug: "first-series-musings", title: "First in the series of musings", date: "2018-08-15", tags: ["Shorts"] },

    // typesetting
    { slug: "typesetting", title: "Typesetting and the Software of Making", date: "2018-08-14", tags: ["Notes"] },
];

// Standalone HTML pages that are published (sitemap, /sitemap, llms.txt) but kept
// off the landing page list.
export const UNLISTED_PAGES: { url: string; title: string; date: string; description?: string }[] = [];

function getIndexedPosts(): Post[] {
    return POST_INDEX.map(p => {
        let fileFrontMatter: Record<string, unknown> = {};

        if (!p.url) {
            for (const extension of ["mdx", "md"]) {
                try {
                    const raw = readFileSync(path.join(CONTENT_DIRS[0], `${p.slug}.${extension}`), "utf8");
                    fileFrontMatter = matter(raw).data;
                    break;
                } catch {
                    // Try the next extension; index metadata remains the fallback.
                }
            }
        }

        return {
            slug: p.slug,
            url: p.url,
            group: p.group,
            subgroup: p.subgroup,
            frontMatter: {
                title: p.title,
                date: p.date,
                tags: p.tags,
                generated: p.generated,
                eyebrow: p.eyebrow,
                generator: p.generator,
                ogImage: p.ogImage,
                ...fileFrontMatter,
                references: (fileFrontMatter.references as Reference[] | undefined) || [],
            } as FrontMatter,
        };
    });
}

export function getAllPosts(options: { includeHidden?: boolean } = {}): Post[] {
    const posts = getIndexedPosts();
    return options.includeHidden ? posts : posts.filter(p => p.frontMatter.hide !== true);
}

export function getCombinedPosts(): Post[] {
    return getAllPosts();
}

export function getAllTags(): string[] {
    const allTags = POST_INDEX.flatMap(p => p.tags);
    return [...new Set(allTags)].sort();
}

export function getPostsByTag(tag: string): Post[] {
    return getAllPosts().filter(p => p.frontMatter.tags?.includes(tag));
}

// Only this function reads from disk — when rendering a single blog post.
export async function getPostBySlug(slug: string): Promise<
    | { slug: string; frontMatter: FrontMatter; content: string }
    | null
> {
    for (const dir of CONTENT_DIRS) {
        const candidates = [
            path.join(dir, `${slug}.mdx`),
            path.join(dir, `${slug}.md`),
        ];
        for (const filePath of candidates) {
            try {
                const raw = await fs.readFile(filePath, "utf8");
                const { data, content } = matter(raw);
                const frontMatter = {
                    ...data,
                    references: data.references || [],
                    tags: data.tags || [],
                } as FrontMatter;
                return { slug, frontMatter, content };
            } catch {
                // try next
            }
        }
    }
    return null;
}

// The first image in a post, for link previews when no ogImage is given. SVGs
// are skipped: social sites don't show them.
export function extractFirstImage(content: string): string | null {
    const images = content.matchAll(/!\[[^\]]*\]\(\s*([^)\s]+)[^)]*\)|<img[^>]+src=["']([^"']+)["']/gi);
    for (const [, markdownUrl, htmlUrl] of images) {
        const url = markdownUrl ?? htmlUrl;
        if (!/\.svg(?:[?#]|$)/i.test(url)) return url;
    }
    return null;
}
