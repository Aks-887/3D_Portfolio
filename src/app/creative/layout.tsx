import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Creative Studio — Ayush Singh",
  description: "Photography, cinematography, and visual direction by Ayush Singh.",
};

export default function CreativeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="bg-cre-bg min-h-screen text-cre-ink selection:bg-cre-orange selection:text-cre-bg">
      {children}
    </div>
  );
}
