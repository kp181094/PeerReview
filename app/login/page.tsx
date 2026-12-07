import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentUser } from "@/lib/session";
import LoginForm from "@/components/LoginForm";
import Logo from "@/components/Logo";

export const metadata = { title: "Log in — PeerReview" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string }>;
}) {
  const user = await getCurrentUser();
  if (user) redirect("/dashboard");

  const { from } = await searchParams;

  return (
    <div className="min-h-[calc(100vh-14rem)] flex items-center justify-center px-5 py-16">
      <div className="w-full max-w-[25rem]">
        {/* The mark is repeated here on purpose. An auth screen is often the
            first page a user lands on from a shared link, and the header bar
            alone is a thin claim to identity when the rest of the viewport is
            a form. */}
        <Link href="/" className="flex justify-center mb-7" aria-label="PeerReview home">
          <Logo size="md" />
        </Link>

        <div className="panel p-7 sm:p-8">
          <h1 className="text-display-sm text-center">Welcome back</h1>
          <p className="text-body-sm text-textMuted text-center mt-2 mb-7">
            Log in to review resumes and track your progress.
          </p>

          <LoginForm redirectTo={from && from.startsWith("/") ? from : "/dashboard"} />
        </div>
      </div>
    </div>
  );
}
