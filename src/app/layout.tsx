import type { Metadata } from "next";
import "./globals.css";
import { TopNav } from "@/components/TopNav";

export const metadata: Metadata = {
  title: "PBJ • Pembelajaran Bisnis Jepang",
  description: "Platform pembelajaran bisnis Jepang dengan materi visual, kuis, dan latihan suara.",
  icons: {
    icon: "/assets/home/icon.png",
    shortcut: "/assets/home/icon.png",
    apple: "/assets/home/icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="bg-[#F6FAFF] text-[#1D2A44] antialiased">
        <TopNav />
        {children}
      </body>
    </html>
  );
}
