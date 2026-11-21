import type { Metadata } from "next";

export const metadata: Metadata = { robots: { index: false } };

export default function EntryPage() {
  return (
    <main>
      <meta httpEquiv="refresh" content="0;url=/en/" />
      <a href="/en/">Continue in English</a>
    </main>
  );
}
