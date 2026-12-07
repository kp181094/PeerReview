import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentUser } from "@/lib/session";
import RegisterForm from "@/components/RegisterForm";
import Logo from "@/components/Logo";

export const metadata = { title: "Create your account — PeerReview" };

export default async function RegisterPage() {
  const user = await getCurrentUser();
  if (user) redirect("/dashboard");

  return (
    <div className="min-h-[calc(100vh-14rem)] flex items-center justify-center px-5 py-16">
      <div className="w-full max-w-[25rem]">
        <Link href="/" className="flex justify-center mb-7" aria-label="PeerReview home">
          <Logo size="md" />
        </Link>

        <div className="panel p-7 sm:p-8">
          <h1 className="text-display-sm text-center">Create your account</h1>
          <p className="text-body-sm text-textMuted text-center mt-2 mb-7">
            Start uploading, reviewing, and improving resumes.
          </p>

          <RegisterForm />
        </div>

        <p className="text-caption text-textFaint text-center mt-6 leading-relaxed">
          By creating an account you agree to our{" "}
          <Link href="/terms" className="text-textMuted hover:text-text underline underline-offset-2">
            Terms
          </Link>{" "}
          and{" "}
          <Link href="/privacy" className="text-textMuted hover:text-text underline underline-offset-2">
            Privacy Policy
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
