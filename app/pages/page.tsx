import type { Metadata } from "next";
import Link from "next/link";
import { getAllPosts, UNLISTED_PAGES } from "@/lib/posts";
import { monthYear } from "@/lib/dates";

export const metadata: Metadata = {
    title: "Sitemap",
    description: "Every page on this site, including standalone pages not listed on the home page.",
    alternates: { canonical: "/pages" },
};

type Entry = { href: string; title: string; date?: string; note?: string };

function EntryList({ entries }: { entries: Entry[] }) {
    return (
        <ul className="space-y-2">
            {entries.map((e) => {
                const external = e.href.startsWith("http");
                return (
                    <li key={e.href} className="flex gap-4 items-baseline">
                        <span className="font-mono text-xs text-gray-500 w-16 shrink-0">{monthYear(e.date)}</span>
                        <span>
                            <a
                                href={e.href}
                                className="underline text-link hover:text-link-hover"
                                {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                                dangerouslySetInnerHTML={{ __html: e.title }}
                            />
                            {e.note && <span className="text-gray-500 text-sm"> · {e.note}</span>}
                        </span>
                    </li>
                );
            })}
        </ul>
    );
}

export default function SitemapPage() {
    const byDate = (a: Entry, b: Entry) => (b.date ?? "").localeCompare(a.date ?? "");

    const writing: Entry[] = getAllPosts()
        .map((p) => ({
            href: p.url ?? `/blogs/${p.slug}`,
            title: p.frontMatter.title,
            date: p.frontMatter.date,
            note: p.subgroup ? `${p.group}: ${p.subgroup}` : p.group,
        }))
        .sort(byDate);

    const other: Entry[] = UNLISTED_PAGES.map((p) => ({
        href: p.url,
        title: p.title,
        date: p.date,
        note: p.description,
    })).sort(byDate);

    return (
        <section className="max-w-3xl mx-auto w-full">
            <h1 className="text-3xl font-bold text-ink mb-2">Sitemap</h1>
            <p className="text-base text-ink mb-10">
                Every page on this site. Also available as <a href="/sitemap.xml" className="underline text-link hover:text-link-hover">sitemap.xml</a>.
            </p>

            <h2 className="archive-heading">Pages</h2>
            <ul className="space-y-2 mb-10">
                <li><Link href="/" className="underline text-link hover:text-link-hover">Home</Link></li>
                <li><Link href="/about" className="underline text-link hover:text-link-hover">Work</Link></li>
                <li><Link href="/apps" className="underline text-link hover:text-link-hover">Apps</Link></li>
                <li><a href="/rss.xml" className="underline text-link hover:text-link-hover">RSS feed</a></li>
            </ul>

            {other.length > 0 && (
                <>
                    <h2 className="archive-heading">Other pages</h2>
                    <div className="mb-10">
                        <EntryList entries={other} />
                    </div>
                </>
            )}

            <h2 className="archive-heading">Writing</h2>
            <EntryList entries={writing} />
        </section>
    );
}
