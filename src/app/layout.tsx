import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { SessionProvider } from "@/components/providers/SessionProvider";
import { Toaster } from "react-hot-toast";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
});

export const metadata: Metadata = {
  title: "Tetakas.com - POS Offline untuk Warung | Kasir, Inventory & HRIS",
  description: "Platform lengkap untuk kelola warung: POS offline-first, inventory otomatis, dan HRIS. Tetap jalan meski internet mati! Mulai gratis 7 hari. Cocok untuk warteg, RM Padang, kafe.",
  keywords: ["pos indonesia", "kasir digital", "sistem pos offline", "inventory warung", "hris warung", "warteg", "rm padang", "kafe", "mojokerto"],
  authors: [{ name: "Tetakas.com" }],
  openGraph: {
    title: "Tetakas.com - POS Offline untuk Warung",
    description: "Warung tetap jalan meski internet mati. Platform all-in-one untuk kasir, stock, dan karyawan.",
    type: "website",
    locale: "id_ID",
  },
  twitter: {
    card: "summary_large_image",
    title: "Tetakas.com - POS Offline untuk Warung",
    description: "Warung tetap jalan meski internet mati. Platform all-in-one untuk kasir, stock, dan karyawan.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <SessionProvider>
          {children}
        </SessionProvider>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: {
              background: '#363636',
              color: '#fff',
              borderRadius: '8px',
              fontSize: '14px',
              maxWidth: '400px',
            },
            success: {
              duration: 3000,
              iconTheme: {
                primary: '#22c55e',
                secondary: '#fff',
              },
            },
            error: {
              duration: 4000,
              iconTheme: {
                primary: '#ef4444',
                secondary: '#fff',
              },
            },
          }}
        />
      </body>
    </html>
  );
}
