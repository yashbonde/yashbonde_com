"use client";

import Image from "next/image";
import Link from "next/link";
import { Suspense, useState, useEffect, useId, useMemo, useCallback, useRef, type CSSProperties, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import { groupColor, resolveFilter, rowKey, rowTopics } from "@/lib/tag-groups";
import { EASE_OUT, prefersReducedMotion, useBrowserLayoutEffect } from "@/lib/motion";
import { monthOf, monthYear, yearOf } from "@/lib/dates";

type Post = {
    slug: string;
    url?: string;
    group?: string;
    subgroup?: string;
    frontMatter: {
        title: string;
        subtitle?: string;
        date?: string;
        tags?: string[];
        generated?: boolean;
        ogImage?: string;
    };
};

type LandingBlogListProps = {
    initialPosts: Post[];
    initialTags: string[];
};

// Rows shown as a full-width card, by section name or post slug. The background
// comes from the picture; "contain" is for pictures drawn on plain white.
const CARDS: Record<string, { image: string; background: string; dark?: boolean; contain?: boolean }> = {
    "Code Lattice: New dimensions for coding": { image: "https://data.yashbonde.com/website/images/code-lattice-cover.webp", background: "#e9e7f8", contain: true },
    "Neural Automata": { image: "https://data.yashbonde.com/website/images/neural-automata/arch-card.webp", background: "#e6efd3" },
    "panchayati-raj": { image: "https://data.yashbonde.com/website/images/constitution-cover.webp", background: "#fbe3d6" },
    "Barto Sutton": { image: "https://data.yashbonde.com/website/images/barto-sutton-cover.webp", background: "#1b0f12", dark: true },
};

// Sets --topic, which the dot, filter button and open section line all use.
const topicStyle = (groupName?: string) =>
    ({ "--topic": (groupName && groupColor(groupName)) || "#5f6670" }) as CSSProperties;

function EmptyFilterState({ tag, onClear }: { tag: string; onClear: () => void }) {
    useEffect(() => {
        const timer = setTimeout(onClear, 3000);
        return () => clearTimeout(timer);
    }, [onClear]);

    return (
        <p className="text-gray-500 italic">
            No posts found for tag &apos;{tag}&apos;. Redirecting...{" "}
            <button onClick={onClear} className="underline text-link hover:text-link-hover">
                clear now
            </button>
        </p>
    );
}

// Inside a section its name is already on screen, so "Neural Automata #3: ..."
// becomes "#3: ..." and "Code Lattice: Related Work" becomes "Related Work".
function titleInSection(title: string, sectionName: string) {
    const prefix = sectionName.split(":")[0];
    if (title.startsWith(`${prefix}: `)) return title.slice(prefix.length + 2);
    if (title.startsWith(`${prefix} #`)) return title.slice(prefix.length + 1);
    return title;
}

type RenderPostLink = (post: Post, title?: string) => ReactNode;

function PieceCount({ count }: { count: number }) {
    return (
        <span className="archive-section-meta">
            <span className="archive-section-count">{count}</span>
            <svg
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
            >
                <polyline points="6 9 12 15 18 9" />
            </svg>
        </span>
    );
}

function SectionPosts({ name, posts, renderPostLink }: { name: string; posts: Post[]; renderPostLink: RenderPostLink }) {
    // Months are enough unless the section spans several years.
    const spansYears = new Set(posts.map(post => yearOf(post.frontMatter.date))).size > 1;
    const dateLabel = spansYears ? monthYear : monthOf;
    return (
        <ul className="archive-section-list">
            {posts.map((post, i) => (
                <li key={post.slug}>
                    {post.subgroup && post.subgroup !== posts[i - 1]?.subgroup && (
                        <h3 className="archive-subsection-title">{post.subgroup}</h3>
                    )}
                    <div className="flex items-baseline">
                        <span className="archive-month" data-with-year={spansYears || undefined}>
                            {dateLabel(post.frontMatter.date)}
                        </span>
                        {renderPostLink(post, titleInSection(post.frontMatter.title, name))}
                    </div>
                </li>
            ))}
        </ul>
    );
}

// A section has its picture on the left, a single post on the right. A section opens its posts under the
// headline, a single post goes to its page; either way the whole card is the target.
// "Code Lattice: New dimensions for coding" reads as a headline with a line under it.
function Card({ card, posts, topic, date, renderPostLink }: {
    card: (typeof CARDS)[string];
    posts: Post[];
    topic?: string;
    date?: string;
    renderPostLink: RenderPostLink;
}) {
    const [open, setOpen] = useState(false);
    const panelId = useId();
    const { group, slug, frontMatter } = posts[0];
    const [headline, ...rest] = (group ?? frontMatter.title).split(": ");
    const dek = rest.join(": ");

    const words = (
        <>
            <span className="card-meta">
                <span className="topic-dot" aria-hidden="true" />
                {topic} · {monthYear(date)}
            </span>
            <span className="card-headline" dangerouslySetInnerHTML={{ __html: headline }} />
            {dek && <span className="card-dek" dangerouslySetInnerHTML={{ __html: dek }} />}
            {group && <PieceCount count={posts.length} />}
        </>
    );

    return (
        <div className="card" data-section={group ? "" : undefined} data-dark={card.dark} style={{ background: card.background }}>
            <div className="card-words">
                {group ? (
                    <button type="button" className="card-target" aria-expanded={open} aria-controls={panelId} onClick={() => setOpen(!open)}>
                        {words}
                    </button>
                ) : (
                    <Link href={`/blogs/${slug}`} className="card-target" prefetch={false}>{words}</Link>
                )}
                {group && (
                    <div id={panelId} className="card-panel" data-open={open} inert={!open}>
                        <div className="card-panel-clip">
                            <SectionPosts name={group} posts={posts} renderPostLink={renderPostLink} />
                        </div>
                    </div>
                )}
            </div>
            <div className="card-picture" data-contain={card.contain}>
                <Image src={card.image} alt="" fill unoptimized />
            </div>
        </div>
    );
}

// A group of posts, collapsed to its name. Clicking the name slides the posts
// open to the right; when both don't fit, the section scrolls sideways.
function ArchiveSection({ name, posts, renderPostLink }: {
    name: string;
    posts: Post[];
    renderPostLink: RenderPostLink;
}) {
    const [open, setOpen] = useState(false);
    const trackRef = useRef<HTMLDivElement>(null);
    const panelRef = useRef<HTMLDivElement>(null);
    const contentRef = useRef<HTMLDivElement>(null);
    const toggleRef = useRef<HTMLButtonElement>(null);
    const panelId = useId();

    // The panel opens to the width of its longest title, so titles stay on one line.
    useEffect(() => {
        const content = contentRef.current;
        if (!content) return;
        const observer = new ResizeObserver(() => {
            panelRef.current?.style.setProperty("--panel-width", `${Math.ceil(content.getBoundingClientRect().width)}px`);
        });
        observer.observe(content);
        return () => observer.disconnect();
    }, []);

    // Keep the panel's right edge in view while it grows.
    useEffect(() => {
        const track = trackRef.current;
        const panel = panelRef.current;
        if (!open || !track || !panel) return;
        const observer = new ResizeObserver(() => {
            track.scrollLeft = track.scrollWidth;
        });
        const stop = () => observer.disconnect();
        observer.observe(panel);
        // Hand scrolling back to the reader once open, or as soon as they scroll.
        const timer = setTimeout(stop, 600);
        track.addEventListener("wheel", stop, { passive: true });
        track.addEventListener("touchstart", stop, { passive: true });
        return () => {
            stop();
            clearTimeout(timer);
            track.removeEventListener("wheel", stop);
            track.removeEventListener("touchstart", stop);
        };
    }, [open]);

    const closeFromPanel = () => {
        setOpen(false);
        toggleRef.current?.focus({ preventScroll: true });
    };

    return (
        <div ref={trackRef} className="archive-section">
            <button
                ref={toggleRef}
                type="button"
                className="archive-section-toggle text-link hover:text-link-hover transition-colors"
                aria-expanded={open}
                aria-controls={panelId}
                onClick={() => setOpen(!open)}
            >
                <span className="archive-section-name">{name}</span>
                <PieceCount count={posts.length} />
            </button>
            <div
                ref={panelRef}
                id={panelId}
                className="archive-section-panel"
                data-open={open}
                inert={!open}
            >
                <div className="archive-section-clip">
                    <div ref={contentRef} className="archive-section-content">
                        <button type="button" className="archive-section-close" onClick={closeFromPanel}>
                            ← close
                        </button>
                        <SectionPosts name={name} posts={posts} renderPostLink={renderPostLink} />
                    </div>
                </div>
            </div>
        </div>
    );
}

// Only the browser knows the filter in the URL, so the page is built with the full
// list. That puts every link in the HTML, where search engines can read it.
export default function LandingBlogList(props: LandingBlogListProps) {
    return (
        <Suspense fallback={<FilteredList {...props} param={null} />}>
            <ListFromUrl {...props} />
        </Suspense>
    );
}

function ListFromUrl(props: LandingBlogListProps) {
    return <FilteredList {...props} param={useSearchParams().get("tag")} />;
}

function FilteredList({ initialPosts, initialTags, param }: LandingBlogListProps & { param: string | null }) {
    // The URL holds the filter, so it clears when the URL goes back to "/".
    const selectedFilter = resolveFilter(param);

    const listRef = useRef<HTMLUListElement>(null);
    const before = useRef<{ height: number; spots: Map<string, { x: number; y: number }> } | null>(null);

    const measureRows = () => {
        const list = listRef.current;
        if (!list) return null;
        const { top, left, height } = list.getBoundingClientRect();
        const spots = [...list.querySelectorAll<HTMLElement>("[data-row]")].map(row => {
            const box = row.getBoundingClientRect();
            return [row.dataset.row!, { x: box.left - left, y: box.top - top }] as const;
        });
        return { height, spots: new Map(spots) };
    };

    // After a filter click, rows that stay glide from where they were, new rows
    // fade in, and the list eases to its new height.
    useBrowserLayoutEffect(() => {
        const list = listRef.current;
        const from = before.current;
        before.current = null;
        if (!list || !from || prefersReducedMotion()) return;

        const to = measureRows()!;
        const timing = { duration: 420, easing: EASE_OUT };
        const animations = [list.animate([{ height: `${from.height}px` }, { height: `${to.height}px` }], timing)];
        list.querySelectorAll<HTMLElement>("[data-row]").forEach(row => {
            const was = from.spots.get(row.dataset.row!);
            const now = to.spots.get(row.dataset.row!)!;
            animations.push(was === undefined
                ? row.animate(
                    [{ opacity: 0, transform: "translateY(0.5rem)" }, { opacity: 1, transform: "none" }],
                    { ...timing, delay: 100, fill: "backwards" }
                )
                : row.animate([{ transform: `translate(${was.x - now.x}px, ${was.y - now.y}px)` }, { transform: "none" }], timing));
        });
        return () => animations.forEach(animation => animation.cancel());
    }, [selectedFilter]);

    const topics = useMemo(() => rowTopics(initialPosts), [initialPosts]);

    const filteredPosts = useMemo(() => {
        if (!selectedFilter) {
            return initialPosts;
        }

        return initialPosts.filter(post => topics.get(rowKey(post)) === selectedFilter);
    }, [selectedFilter, initialPosts, topics]);

    const syncFilterToUrl = useCallback((filter: string | null) => {
        const url = filter ? `/?tag=${encodeURIComponent(filter)}` : "/";
        window.history.replaceState(null, "", url);
    }, []);

    // Rewrite old links (a specific tag or a year) to the group they now map to.
    useEffect(() => {
        if (param && param !== selectedFilter) syncFilterToUrl(selectedFilter);
        // Only on first load.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleFilterClick = (filter: string) => {
        before.current = measureRows();
        const newFilter = selectedFilter === filter ? null : filter;
        syncFilterToUrl(newFilter);
    };

    const renderPostLink = (post: Post, title = post.frontMatter.title) => {
        const isArtifact = !!post.url || !!post.frontMatter.generated;
        const content = (
            <span
                className="text-link group-hover:text-link-hover transition-colors"
                dangerouslySetInnerHTML={{ __html: title }}
            />
        );

        const artifactLabel = isArtifact && (
            <span className="archive-artifact-label">
                {post.url ? "external ↗" : "AI artifact"}
            </span>
        );

        if (post.url) {
            return (
                <a
                    href={post.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group archive-post-link archive-artifact-link"
                >
                    {content}
                    {artifactLabel}
                </a>
            );
        }

        return (
            <Link
                href={`/blogs/${post.slug}`}
                className={`group archive-post-link ${isArtifact ? "archive-artifact-link" : ""}`}
                prefetch={false}
            >
                {content}
                {artifactLabel}
            </Link>
        );
    };

    const renderPostItems = (posts: Post[]) => {
        // One row per ungrouped post or group. A group sits where its first post
        // is and takes the date of its newest one.
        const rows = new Map<string, Post[]>();
        posts.forEach(post => rows.set(rowKey(post), [...(rows.get(rowKey(post)) ?? []), post]));

        let prevYear = '';
        return [...rows].map(([key, rowPosts]) => {
            const date = rowPosts.map(post => post.frontMatter.date ?? '').sort().at(-1);
            const topic = topics.get(key);
            const card = CARDS[rowPosts[0].group ?? key];
            if (card) {
                prevYear = ''; // the row after a card shows its year again
                return (
                    <li key={key} data-row={key} className="card-row" style={topicStyle(topic)}>
                        <Card card={card} posts={rowPosts} topic={topic} date={date} renderPostLink={renderPostLink} />
                    </li>
                );
            }

            const year = yearOf(date);
            const yearLabel = year !== prevYear ? year : '';
            prevYear = year;
            return (
                <li key={key} data-row={key} className="flex items-baseline" style={topicStyle(topic)}>
                    <span className="archive-year">{yearLabel}</span>
                    <span className="archive-month">{monthOf(date)}</span>
                    <span className="topic-dot" role="img" aria-label={topic} title={topic} />
                    {rowPosts.length > 1
                        ? <ArchiveSection name={rowPosts[0].group!} posts={rowPosts} renderPostLink={renderPostLink} />
                        : renderPostLink(rowPosts[0])}
                </li>
            );
        });
    };

    return (
        <div>
            <div className="mb-8">
                {/* Filters */}
                {initialTags.length > 0 && (
                    <div className="flex flex-wrap gap-2 font-mono text-xs">
                        {/* Tag group filters */}
                        {initialTags.map((tag) => (
                            <button
                                key={tag}
                                type="button"
                                onClick={() => handleFilterClick(tag)}
                                className="topic-filter"
                                style={topicStyle(tag)}
                                aria-pressed={selectedFilter === tag}
                            >
                                <span className="topic-dot" aria-hidden="true" />
                                {tag}
                            </button>
                        ))}
                    </div>
                )}
            </div>

            <div className="landing-archive-grid">
                <section className="archive-column" aria-label="Artifacts">
                    <ul ref={listRef} className="archive-list">{renderPostItems(filteredPosts)}</ul>
                </section>

                {filteredPosts.length === 0 && selectedFilter && (
                    <EmptyFilterState
                        tag={selectedFilter}
                        onClear={() => {
                            syncFilterToUrl(null);
                        }}
                    />
                )}
                {filteredPosts.length === 0 && !selectedFilter && (
                    <p className="text-gray-500 italic">No posts found.</p>
                )}
            </div>
        </div>
    );
}
