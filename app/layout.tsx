import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import FooterSAU from "../components/FooterSAU";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Kinkun APP",
  description: "ขายและจัดการข้อมูลร้านค้าด้วย Supabase",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex min-h-screen flex-col">
        {children}
        <FooterSAU />
      </body>
    </html>
  );
}
