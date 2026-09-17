import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import RegisterForm from "@/components/RegisterForm";

export default async function RegisterPage() {
  const user = await getCurrentUser();
  if (user) redirect("/dashboard");

  return (
    <div className="max-w-md mx-auto px-5 py-16">
      <h1 className="font-display text-3xl font-semibold mb-1">Create your account</h1>
      <p className="text-inkmuted text-sm mb-8">Start uploading, reviewing, and improving resumes.</p>

      <RegisterForm />
    </div>
  );
}
