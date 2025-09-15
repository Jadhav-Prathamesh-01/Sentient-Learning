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
  title: "Sentient Learning - AI-Powered Educational Platform",
  description: "Revolutionary AI-powered learning companions that make education personal, engaging, and effective for students across India. Transform your learning journey with cutting-edge AI technology.",
  keywords: "AI education, personalized learning, educational technology, India, students, teachers, institutions",
  authors: [{ name: "Sentient Learning" }],
  creator: "Sentient Learning",
  publisher: "Sentient Learning",
  robots: "index, follow",
  openGraph: {
    title: "Sentient Learning - AI-Powered Educational Platform",
    description: "Revolutionary AI-powered learning companions for students, teachers, and institutions",
    url: "https://sentienteduai.com",
    siteName: "Sentient Learning",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Sentient Learning - AI-Powered Educational Platform",
    description: "Revolutionary AI-powered learning companions for students, teachers, and institutions",
    creator: "@sentientlearning",
  },
  verification: {
    google: "your-google-verification-code",
  },
  icons: {
    icon: [
      { url: "/logo.jpeg", type: "image/jpeg" },
      { url: "/logo.jpeg", sizes: "32x32", type: "image/jpeg" },
      { url: "/logo.jpeg", sizes: "16x16", type: "image/jpeg" },
    ],
    shortcut: "/logo.jpeg",
    apple: "/logo.jpeg",
    other: [
      {
        rel: "apple-touch-icon",
        url: "/logo.jpeg",
      },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
