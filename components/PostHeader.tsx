import Link from "next/link";
import type { FrontMatter } from "@/lib/posts";
import { groupColor, topicOf } from "@/lib/tag-groups";
import { monthYear } from "@/lib/dates";

// Same shape as the landing page intro: picture on the left, words on the right.
// Posts without a cover show just the words.
export default function PostHeader({ post }: { post: FrontMatter }) {
    const topic = topicOf([{ frontMatter: post }]);

    return (
        <header className="post-header">
            {post.ogImage && (
                <div className="post-cover">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={post.ogImage} alt="" />
                </div>
            )}
            <div className="post-heading">
                <div className="post-meta">
                    {topic && (
                        <>
                            <span
                                className="topic-dot"
                                style={{ "--topic": groupColor(topic) } as React.CSSProperties}
                                aria-hidden="true"
                            />
                            <Link href={`/?tag=${encodeURIComponent(topic)}`} prefetch={false}>{topic}</Link>
                        </>
                    )}
                    {topic && post.date && <span aria-hidden="true"> · </span>}
                    {post.date && <time dateTime={post.date}>{monthYear(post.date)}</time>}
                </div>
                <h1 className="post-title">{post.title}</h1>
                {post.subtitle && <p className="post-dek">{post.subtitle}</p>}
            </div>
        </header>
    );
}
