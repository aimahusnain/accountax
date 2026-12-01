import type { Metadata } from "next";
import { Geist, Geist_Mono, Instrument_Sans } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import { SiteHeader } from "@/components/site-header";
import { SiteHeaderWithSession } from "@/components/site-header-server";
import { Footer } from "@/components/footer";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/toast";
import { Suspense } from "react";

const instrumentSans = Instrument_Sans({subsets:['latin'],variable:'--font-sans'});

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Accountax",
  description: "Accounting software for everyone",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={cn("h-full", "antialiased", geistSans.variable, geistMono.variable, "font-sans", instrumentSans.variable)}
    >
      <body className="min-h-full flex flex-col bg-[#eff0f3]">
        <Suspense fallback={<SiteHeader user={null} />}>
          <SiteHeaderWithSession />
        </Suspense>
        <Toaster>
          <TooltipProvider>{children}</TooltipProvider>
        </Toaster>
        <Footer />
      </body>
    </html>
  );
}
