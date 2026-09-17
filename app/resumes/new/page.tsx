import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentUser } from "@/lib/session";
import { createResume } from "./actions";
import NewResumeForm from "@/components/NewResumeForm";
import BackButton from "@/components/BackButton";

export default async function NewResumePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <div className="max-w-2xl mx-auto px-5 py-12">
      <div className="mb-4">
        <BackButton fallbackHref="/dashboard" />
      </div>
      <h1 className="font-display text-3xl font-semibold mb-1">Upload your resume</h1>
      <p className="text-inkmuted text-sm mb-4">
        Upload a PDF or DOCX and we&apos;ll pull the text out automatically — this becomes version 1.
        You&apos;ll get an instant AI review, and the community can start leaving inline feedback right away.
      </p>
      <p className="text-xs text-textFaint mb-8">
        Don&apos;t have a resume yet?{" "}
        <Link href="/templates" className="text-accent-light hover:underline">
          Build one from a template instead →
        </Link>
      </p>

      <NewResumeForm action={createResume} />
    </div>
  );
}
