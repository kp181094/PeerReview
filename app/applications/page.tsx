import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { createApplication, updateApplicationStatus, updateApplicationNotes, deleteApplication } from "./actions";
import NewApplicationForm from "@/components/NewApplicationForm";
import ApplicationCard from "@/components/ApplicationCard";

const COLUMNS: { status: "SAVED" | "APPLIED" | "INTERVIEWING" | "OFFER" | "REJECTED"; label: string }[] = [
  { status: "SAVED", label: "Saved" },
  { status: "APPLIED", label: "Applied" },
  { status: "INTERVIEWING", label: "Interviewing" },
  { status: "OFFER", label: "Offer" },
  { status: "REJECTED", label: "Rejected" },
];

export default async function ApplicationsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const [applications, resumes] = await Promise.all([
    prisma.jobApplication.findMany({
      where: { userId: user.id },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.resume.findMany({
      where: { ownerId: user.id },
      include: { versions: { orderBy: { versionNumber: "desc" }, take: 1 } },
    }),
  ]);

  const resumeOptions = resumes
    .filter((r) => r.versions[0])
    .map((r) => ({ id: r.versions[0].id, label: `${r.title} (v${r.versions[0].versionNumber})` }));

  return (
    <div className="max-w-7xl mx-auto px-5 py-10">
      <h1 className="font-display text-3xl font-semibold mb-1">Application tracker</h1>
      <p className="text-inkmuted text-sm mb-8 max-w-2xl">
        Log every role you apply to, see how well your resume matches the job description before you
        apply, and track where each one stands.
      </p>

      <NewApplicationForm action={createApplication} resumeOptions={resumeOptions} />

      <div className="mt-8 grid grid-cols-1 md:grid-cols-5 gap-4">
        {COLUMNS.map((col) => {
          const items = applications.filter((a) => a.status === col.status);
          return (
            <div key={col.status} className="min-w-0">
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-display text-sm font-semibold text-inkmuted uppercase tracking-wide">
                  {col.label}
                </h2>
                <span className="commit-tag text-xs text-textFaint">{items.length}</span>
              </div>
              <div className="space-y-3">
                {items.map((app) => (
                  <ApplicationCard
                    key={app.id}
                    application={{
                      id: app.id,
                      company: app.company,
                      role: app.role,
                      jobUrl: app.jobUrl,
                      status: app.status,
                      matchScore: app.matchScore,
                      matchedKeywords: app.matchedKeywords ? JSON.parse(app.matchedKeywords) : [],
                      missingKeywords: app.missingKeywords ? JSON.parse(app.missingKeywords) : [],
                      notes: app.notes,
                    }}
                    statuses={COLUMNS.map((c) => c.status)}
                    updateStatus={updateApplicationStatus}
                    updateNotes={updateApplicationNotes}
                    onDelete={deleteApplication}
                  />
                ))}
                {items.length === 0 && (
                  <p className="text-xs text-textFaint border border-dashed border-line rounded-md p-4 text-center">
                    Nothing here yet
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
