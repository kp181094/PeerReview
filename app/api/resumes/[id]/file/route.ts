import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const versionId = req.nextUrl.searchParams.get("version");
  const user = await getCurrentUser();

  const resume = await prisma.resume.findUnique({
    where: { id },
    include: {
      versions: versionId
        ? { where: { id: versionId } }
        : { orderBy: { versionNumber: "desc" }, take: 1 },
    },
  });

  if (!resume) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (!resume.isPublic && resume.ownerId !== user?.id) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const version = resume.versions[0];
  if (!version?.fileData) {
    return NextResponse.json({ error: "No original file stored for this version." }, { status: 404 });
  }

  return new NextResponse(new Uint8Array(version.fileData), {
    headers: {
      "Content-Type": version.fileMime || "application/octet-stream",
      "Content-Disposition": `inline; filename="${version.fileName || "resume"}"`,
    },
  });
}
