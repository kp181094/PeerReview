import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import VerifyEmailBanner from "@/components/VerifyEmailBanner";
import { getCurrentUser } from "@/lib/session";
import { getEffectivePlanTier } from "@/lib/plans";

/**
 * Two typefaces, no more.
 *
 * Inter carries every word a user reads — headline and body alike. Loading it
 * as a variable font with the optical-size axis means the same family renders
 * with tighter apertures at 72px and opened-up ones at 14px, which is the
 * reason a single family can hold a whole product without looking monotonous.
 * The OpenType feature set is applied in globals.css.
 *
 * JetBrains Mono is reserved for anything that is *data* rather than prose:
 * version tags, scores, XP, diff lines. Keeping that boundary strict is what
 * makes the numbers read as machine output instead of decoration.
 */
const sans = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  axes: ["opsz"],
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "PeerReview — Build Better Resumes, Together",
  description:
    "GitHub-style pull request review for resumes. Upload, get AI + human feedback, track versions, get hired.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();

  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`}>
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
