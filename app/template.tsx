import type { ReactNode } from "react";
import Header from "@/components/Header";

// A template, unlike a layout, is rebuilt when you move to another page, so the
// entrance animation plays on every arrival. "/" and "/about" share a segment,
// so switching those tabs doesn't replay it.
export default function PageTemplate({ children }: { children: ReactNode }) {
    return (
        <div className="page-sheet min-h-screen max-w-5xl mx-auto bg-paper px-6 py-10 md:px-12">
            <div className="page-header max-w-3xl mx-auto">
                <Header />
            </div>
            <main className="flex flex-col gap-8">
                {children}
            </main>
        </div>
    );
}
