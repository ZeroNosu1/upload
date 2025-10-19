import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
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
  title: "ระบบกิจกรรมนิสิต",
  description: "แอปจัดการกิจกรรมและรูปภาพของนิสิต",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th" className="scroll-smooth">
      <body
        className={`
          ${geistSans.variable} ${geistMono.variable}
          antialiased text-gray-800
          bg-gradient-to-br from-blue-50 via-white to-indigo-50
          min-h-screen
          selection:bg-blue-200 selection:text-blue-900
          transition-colors duration-500
        `}
      >
        {/* 🌤️ แสง gradient background */}
        <div className="fixed inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-indigo-100 via-white to-blue-50 opacity-90" />

        {/* 🪄 fade-in animation wrapper */}
        <div className="animate-fadeIn">
          {children}
        </div>
      </body>
    </html>
  );
}
