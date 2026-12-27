import type { ReactNode } from "react";

// Moving from one post to another keeps the page around it, so the post needs a
// template of its own to be rebuilt and make its entrance.
export default function PostTemplate({ children }: { children: ReactNode }) {
    return <div className="post-enter">{children}</div>;
}
