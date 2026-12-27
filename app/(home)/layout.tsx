import Image from "next/image";
import { Suspense, type ReactNode } from "react";
import { getCombinedPosts } from "@/lib/posts";
import { TAG_GROUPS, rowTopics } from "@/lib/tag-groups";
import LandingBlogList from "@/components/LandingBlogList";
import HomeTabs from "@/components/HomeTabs";
import WorkHistory from "@/components/WorkHistory";

// Shared by / and /about, so moving between them keeps the page in place and
// only switches tabs.
export default function HomeLayout({ children }: { children: ReactNode }) {
  const posts = getCombinedPosts();
  // Landing filters are tag groups; only show groups that have posts.
  const topics = new Set(rowTopics(posts).values());
  const tags = TAG_GROUPS.map((g) => g.name).filter((name) => topics.has(name));

  return (
    <section className="home-page max-w-3xl mx-auto">
      {/* Letter Header */}
      <div className="mb-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-end gap-4 sm:gap-6 md:gap-8 mb-6">
          <div className="home-photo flex-shrink-0 w-full sm:w-auto">
            <Image
              src="https://ndotovhaihcfvwintgpc.supabase.co/storage/v1/object/public/yashbonde/photos/IMG_5522.webp"
              alt="Yash Bonde"
              width={400}
              height={250}
              className="object-cover max-w-full h-auto"
              priority

            />
          </div>
          <div className="home-intro flex-1">
            <p className="text-3xl font-serif font-bold text-ink  mb-2">Yash's Notes</p>
            <p className="text-base text-ink mb-6">AI Engineer, Founder&apos;s Office • Razorpay. AI Researcher. Lived a 0 → 1 Devtool Startup. Product Builder. Developing{' '}
              <a href="https://artha-pearl.vercel.app"
                target="_blank"
                rel="noopener noreferrer"
                className="underline text-link hover:text-link-hover"
              >
                Project अर्थ (Artha)
              </a>.
            </p>
            <p className="text-base text-ink">
              Working on neural networks and automata theory.
              I think we can build an end to end neural computer by 2030.
              My we<span className="font-semibold">b-log</span> is a bunch of structured thoughts, code commits or tweets over the years.
              Follow on <a href="https://in.linkedin.com/in/yash-bonde" target="_blank" rel="noopener noreferrer" className="underline text-link hover:text-link-hover">
                LinkedIn
              </a>, <a href="https://x.com/bondebhai" target="_blank" rel="noopener noreferrer" className="underline text-link hover:text-link-hover">
                X
              </a>, <a href="https://www.youtube.com/@yash_bonde" target="_blank" rel="noopener noreferrer" className="underline text-link hover:text-link-hover">
                YouTube
              </a>.
            </p>
            {/* 
            <p className="text-base text-ink mb-2">
              Click on the filters below to search things faster!
            </p> */}

          </div>
        </div>
      </div>

      <HomeTabs
        artifacts={
          <Suspense>
            <LandingBlogList initialPosts={posts} initialTags={tags} />
          </Suspense>
        }
        work={<WorkHistory />}
      />
      {children}

      <div className="home-footer mt-8 border-t border-gray-200 pt-8 mx-auto" style={{ maxWidth: '48rem', width: '100%' }}>
        <p className="text-gray-500 italic text-sm">
          The opinions expressed herein are solely those of the author in their individual capacity and do not necessarily reflect the official policy or position of any current or former employer, client, or affiliated organization.
          {" "}
          <a
            href={`https://github.com/yashbonde/yashbonde_com`}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:link-hover transition-colors"
          >
            See source
          </a> · <a href="/pages" className="hover:link-hover transition-colors">Sitemap</a>.
        </p>
      </div>
    </section>
  );
}
