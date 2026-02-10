import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "../context/ThemeContext";
import { BankProvider } from "../context/BankContext";
import { LiabilityProvider } from "../context/LiabilityContext";
import { AppHeader } from "../components/AppHeader";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "MoneyTracker",
  description: "Track bank balances locally in your browser.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-[var(--background)] text-[var(--foreground)]`}
      >
        <ThemeProvider>
          <BankProvider>
            <LiabilityProvider>
              <div className="min-h-dvh bg-[var(--background)] text-[var(--foreground)]">
                <div className="mx-auto flex min-h-dvh max-w-5xl flex-col px-4 py-6 sm:px-6 lg:px-8">
                  <AppHeader />
                  <main className="flex-1 pb-8">{children}</main>
                  <footer className="mt-auto border-t border-zinc-200 pt-4 text-xs text-zinc-500 dark:border-zinc-800">
                    <p>Data stays in your browser. No accounts. No servers.</p>
                  </footer>
                </div>
              </div>
            </LiabilityProvider>
          </BankProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}

