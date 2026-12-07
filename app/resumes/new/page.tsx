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
      <div className="mb-6">
        <BackButton fallbackHref="/dashboard" />
      </div>
      <h1 className="text-display-md">Upload your resume</h1>
      <p className="text-body text-textMuted mt-3">
        Upload a PDF or DOCX and we&apos;ll pull the text out automatically — this becomes version 1.
        You&apos;ll get an instant AI review, and the community can start leaving inline feedback right away.
      </p>
      <p className="text-caption text-textFaint mt-3 mb-9">
        Don&apos;t have a resume yet?{" "}
        <Link href="/templates" className="text-signal hover:text-signal-strong font-medium">
          Build one from a template instead &rarr;
        </Link>
      </p>

      <NewResumeForm action={createResume} />
    </div>
  );
}
