import type { Metadata } from "next";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { NotFoundContent } from "@/components/shared/not-found-content";

export const metadata: Metadata = { title: "Page not found" };

// Used for every 404, including notFound() calls from pages. It adds the navbar and footer itself.
export default function RootNotFound() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <NotFoundContent />
      </main>
      <Footer />
    </div>
  );
}
