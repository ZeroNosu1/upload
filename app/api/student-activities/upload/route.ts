export const runtime = "nodejs"; // เขียนไฟล์ต้องใช้ Node runtime

import { NextRequest, NextResponse } from "next/server";
import path from "path";
import { writeFile, mkdir } from "fs/promises";
import { v4 as uuidv4 } from "uuid";
import { prisma } from "@/lib/prisma";


export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();

    const studentId = (formData.get("studentId") as string) ?? "";
    const activityIdStr = (formData.get("activityId") as string) ?? "";
    const activityId = Number(activityIdStr);

    if (!studentId || !activityIdStr || !Number.isInteger(activityId)) {
      return NextResponse.json({ success: false, error: "studentId หรือ activityId ไม่ถูกต้อง" }, { status: 400 });
    }

    // ตรวจว่ากิจกรรมเป็นของนักศึกษาคนนี้จริง
    const activity = await prisma.studentActivity.findFirst({
      where: { id: activityId, studentId },
      select: { id: true },
    });
    if (!activity) {
      return NextResponse.json({ success: false, error: "ไม่พบกิจกรรมของนักเรียนคนนี้" }, { status: 404 });
    }

    const files = formData.getAll("files") as File[];
    if (!files?.length) {
      return NextResponse.json({ success: false, error: "ไม่พบไฟล์ที่อัปโหลด" }, { status: 400 });
    }

    const uploadDir = path.resolve(process.cwd(), "public", "uploads");
    await mkdir(uploadDir, { recursive: true });

    const uploaded: any[] = [];

    for (const file of files) {
      if (!file || file.size === 0) continue;
      if (!file.type.startsWith("image/")) continue;

      const buffer = Buffer.from(await file.arrayBuffer());

      const ext = path.extname(file.name) || ".bin";
      const safeName = `${uuidv4()}${ext.toLowerCase()}`;   // ✅ ใช้ template string
      const filePath = path.join(uploadDir, safeName);

      // debug path ให้แน่ใจว่าเขียนลงที่ถูกต้อง
      console.log("CWD =", process.cwd());
      console.log("Saving to =", filePath);

      await writeFile(filePath, buffer);

      const url = `/uploads/${safeName}`;                   // ✅ เป็น string ปกติ

      const photo = await prisma.studentActivityPhoto.create({
        data: { filename: safeName, url, activityId },
      });

      uploaded.push(photo);
    }

    if (uploaded.length === 0) {
      return NextResponse.json({ success: false, error: "ไม่มีไฟล์ที่ถูกอัปโหลด (ชนิดไฟล์ไม่ถูกต้องหรือว่าง)" }, { status: 400 });
    }

    return NextResponse.json({ success: true, count: uploaded.length, photos: uploaded }, { status: 201 });
  } catch (error: any) {
    console.error("Error uploading file:", error);
    return NextResponse.json({ success: false, error: error?.message ?? "Internal Server Error" }, { status: 500 });
  }
}


