import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import LoginForm from "@/components/LoginForm";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string }>;
}) {
  const user = await getCurrentUser();
  if (user) redirect("/dashboard");

  const { from } = await searchParams;

  return (
    <div className="max-w-md mx-auto px-5 py-16">
      <h1 className="font-display text-3xl font-semibold mb-1">Welcome back</h1>
      <p className="text-inkmuted text-sm mb-8">Log in to review resumes and track your progress.</p>

      <LoginForm redirectTo={from && from.startsWith("/") ? from : "/dashboard"} />
    </div>
  );
}
