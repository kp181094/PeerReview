import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Calistoga } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import VerifyEmailBanner from "@/components/VerifyEmailBanner";
import { getCurrentUser } from "@/lib/session";
import { getEffectivePlanTier } from "@/lib/plans";

const display = Inter({ subsets: ["latin"], variable: "--font-display", weight: ["600", "700"] });
const body = Inter({ subsets: ["latin"], variable: "--font-body" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono", weight: ["400", "500", "700"] });
// Editorial display face, used for marketing headlines only (font-serif). The app
// UI keeps Inter (font-display) so product chrome stays neutral and functional.
const serif = Calistoga({ subsets: ["latin"], variable: "--font-serif", weight: "400" });

export const metadata: Metadata = {
  title: "PeerReview — Build Better Resumes, Together",
  description: "GitHub-style pull request review for resumes. Upload, get AI + human feedback, track versions, get hired.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();

  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable} ${serif.variable}`}>
      <body className="font-body bg-bg text-text antialiased min-h-screen flex flex-col">
        <Navbar
          user={
            user
              ? { username: user.username, name: user.name, xp: user.xp, planTier: getEffectivePlanTier(user) }
              : null
          }
        />
        {user && !user.emailVerified && <VerifyEmailBanner />}
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
