// app/api/student-activities/[id]/route.ts
export const runtime = "nodejs";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import path from "path";
import { unlink } from "fs/promises";

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const url = new URL(req.url);
  const studentId = url.searchParams.get("studentId") ?? undefined;

  const idStr = params.id;                  // ✅ ใช้ params.id ให้ตรงกับ [id]
  const activityId = Number(idStr);

  console.log("[DELETE] idStr=", idStr, "parsed=", activityId, "studentId=", studentId);

  if (!Number.isFinite(activityId) || !Number.isInteger(activityId)) {
    return NextResponse.json({ success: false, error: "activityId ไม่ถูกต้อง" }, { status: 400 });
  }

  try {
    const activity = await prisma.studentActivity.findUnique({
      where: { id: activityId },
      include: { photos: true },
    });
    if (!activity) return NextResponse.json({ success: false, error: "ไม่พบกิจกรรม" }, { status: 404 });

    if (studentId && activity.studentId !== studentId) {
      return NextResponse.json({ success: false, error: "ไม่มีสิทธิ์ลบกิจกรรมนี้" }, { status: 403 });
    }

    const uploadDir = path.resolve(process.cwd(), "public", "uploads");
    for (const p of activity.photos) {
      try { await unlink(path.join(uploadDir, p.filename)); } catch {}
    }

    await prisma.$transaction([
      prisma.studentActivityPhoto.deleteMany({ where: { activityId } }),
      prisma.studentActivity.delete({ where: { id: activityId } }),
    ]);

    return NextResponse.json({ success: true, deletedActivityId: activityId });
  } catch (e: any) {
    console.error("DELETE activity error:", e);
    return NextResponse.json({ success: false, error: e?.message ?? "Internal Server Error" }, { status: 500 });
  }
}
