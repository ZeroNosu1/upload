// app/api/students/[id]/activities/route.ts
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// ---------- GET: ดึงกิจกรรม + รูปของนิสิต ----------
export async function GET(
  _req: Request,
  ctx: { params: Promise<{ id: string }> }   // ⬅️ Next 15 ต้อง await
) {
  try {
    const { id: studentId } = await ctx.params; // ⬅️ await ก่อนใช้

    // ตรวจว่านิสิตมีจริง
    const student = await prisma.student.findUnique({
      where: { id: studentId },
      select: { id: true, name: true },
    });
    if (!student) {
      return NextResponse.json({ error: "ไม่พบนิสิต" }, { status: 404 });
    }

    // ดึงกิจกรรม + รูปภาพ
    const activities = await prisma.studentActivity.findMany({
      where: { studentId },
      orderBy: { date: "desc" },
      select: {
        id: true,
        title: true,
        detail: true,
        date: true,
        photos: {
          orderBy: { createdAt: "desc" },
          select: { id: true, url: true, createdAt: true },
        },
      },
    });

    return NextResponse.json({ student, activities });
  } catch (e: any) {
    console.error(e);
    return NextResponse.json(
      { error: e?.message ?? "Internal Server Error" },
      { status: 500 }
    );
  }
}

// ---------- POST: เพิ่มกิจกรรมใหม่ให้กับนิสิต ----------
export async function POST(
  req: Request,
  ctx: { params: Promise<{ id: string }> }   // ⬅️ await เช่นกัน
) {
  try {
    const { id: studentId } = await ctx.params;
    const body = await req.json().catch(() => ({} as any));

    const title = (body.title ?? "").trim();
    const detail = (body.detail ?? "").trim();
    const dateStr: string | undefined = body.date; // รูปแบบ YYYY-MM-DD (ไม่ส่งมาก็ได้)

    if (!title) {
      return NextResponse.json(
        { success: false, error: "กรุณาระบุชื่อกิจกรรม (title)" },
        { status: 400 }
      );
    }

    // เช็กนิสิต
    const student = await prisma.student.findUnique({
      where: { id: studentId },
      select: { id: true },
    });
    if (!student) {
      return NextResponse.json(
        { success: false, error: "ไม่พบนิสิต" },
        { status: 404 }
      );
    }

    const date = dateStr ? new Date(dateStr) : new Date();

    const activity = await prisma.studentActivity.create({
      data: {
        title,
        detail: detail || null,
        date,
        studentId,
      },
    });

    return NextResponse.json({ success: true, activity }, { status: 201 });
  } catch (e: any) {
    console.error("Create activity error:", e);
    return NextResponse.json(
      { success: false, error: e?.message ?? "Internal Server Error" },
      { status: 500 }
    );
  }
}
