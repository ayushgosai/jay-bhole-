import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Jay Bhole Motor Driving School — Management System",
  description:
    "Professional driving school management system for Jay Bhole Motor Driving School — student registration, installment payments, daily attendance tracking, and GST-style billing.",
  keywords: "driving school, jay bhole, motor driving, student management",
  icons: {
    icon: "/logo.png",
    shortcut: "/logo.png",
    apple: "/logo.png",
  },
};

import { AppSplashScreen } from "@/components/splash/AppSplashScreen";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning data-scroll-behavior="smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-[var(--bg-main)] text-[var(--text-primary)] antialiased">
        <AppSplashScreen />
        {children}
      </body>
    </html>
  );
}
