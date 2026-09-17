import { redirect, notFound } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import TailorForm from "@/components/TailorForm";
import BackButton from "@/components/BackButton";

export default async function TailorPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) redirect(`/login?from=/resumes/${id}/tailor`);

  const resume = await prisma.resume.findUnique({ where: { id } });
  if (!resume || resume.ownerId !== user.id) notFound();

  return (
    <div className="max-w-3xl mx-auto px-5 py-10">
      <div className="mb-4">
        <BackButton fallbackHref={`/resumes/${resume.id}`} label="Back to resume" />
      </div>
      <h1 className="font-display text-3xl font-semibold mb-1">Tailor for a job</h1>
      <p className="text-inkmuted text-sm mb-8 max-w-xl">
        Paste the job description below, or upload it as a file. This checks it against{" "}
        <strong>{resume.title}</strong> and shows what&apos;s missing and where it probably
        belongs.
      </p>

      <TailorForm resumeId={resume.id} />
    </div>
  );
}
