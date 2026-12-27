import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Work",
    alternates: { canonical: "/about" },
};

// The layout draws everything; this only makes /about a route.
export default function WorkPage() {
    return null;
}
