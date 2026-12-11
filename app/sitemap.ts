import type { MetadataRoute } from "next";
import { getAllPosts, UNLISTED_PAGES } from "@/lib/posts";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
    const posts = getAllPosts();

    const staticRoutes: MetadataRoute.Sitemap = [
        { url: `${SITE_URL}/`, changeFrequency: "weekly", priority: 1 },
        { url: `${SITE_URL}/about`, changeFrequency: "monthly", priority: 0.8 },
        { url: `${SITE_URL}/apps`, changeFrequency: "monthly", priority: 0.5 },
        { url: `${SITE_URL}/site-map`, changeFrequency: "monthly", priority: 0.3 },
    ];

    const postRoutes: MetadataRoute.Sitemap = posts
        // Only internal blog posts (external links have `url`) get their own page.
        .filter((p) => !p.url)
        .map((p) => ({
            url: `${SITE_URL}/blogs/${p.slug}`,
            lastModified: p.frontMatter.date ? new Date(p.frontMatter.date) : undefined,
            changeFrequency: "yearly",
            priority: 0.7,
        }));

    // Standalone HTML pages served from public/, listed on the landing page or not.
    const htmlRoutes: MetadataRoute.Sitemap = [
        ...posts
            .filter((p) => p.url?.startsWith("/"))
            .map((p) => ({ url: p.url!, date: p.frontMatter.date })),
        ...UNLISTED_PAGES,
    ].map((p) => ({
        url: `${SITE_URL}${p.url}`,
        lastModified: p.date ? new Date(p.date) : undefined,
        changeFrequency: "yearly",
        priority: 0.6,
    }));

    return [...staticRoutes, ...postRoutes, ...htmlRoutes];
}
