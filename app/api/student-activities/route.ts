// /app/api/student-activities/upload/route.ts  (ปรับ path ให้ตรงโปรเจกต์ของคุณ)
import { NextRequest, NextResponse } from "next/server";
import path from "path";
import { writeFile, mkdir } from "fs/promises";
import { v4 as uuidv4 } from "uuid";
// เลือก import ให้ตรงกับโปรเจกต์ของคุณ
// import prisma from "@/lib/prisma";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs"; // ให้รันบน Node เพื่อใช้ fs ได้

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();

    const studentId = (formData.get("studentId") as string) ?? "";
    const activityIdStr = (formData.get("activityId") as string) ?? "";
    const activityId = Number(activityIdStr);
    const files = formData.getAll("files") as File[];

    // ---- ตรวจสอบ input เบื้องต้น ----
    if (!studentId || !activityIdStr || !Number.isInteger(activityId)) {
      return NextResponse.json(
        { success: false, error: "studentId หรือ activityId ไม่ถูกต้อง" },
        { status: 400 }
      );
    }
    if (!files?.length) {
      return NextResponse.json(
        { success: false, error: "ไม่พบไฟล์ที่อัปโหลด" },
        { status: 400 }
      );
    }

    // ---- ตรวจว่ากิจกรรมนี้เป็นของ studentId จริง ----
    const activity = await prisma.studentActivity.findFirst({
      where: { id: activityId, studentId },
      select: { id: true },
    });
    if (!activity) {
      return NextResponse.json(
        { success: false, error: "ไม่พบกิจกรรมของนักเรียนคนนี้" },
        { status: 404 }
      );
    }

    // ---- เตรียมโฟลเดอร์ปลายทาง ----
    const uploadDir = path.join(process.cwd(), "public", "uploads");
    await mkdir(uploadDir, { recursive: true });

    // ---- เซฟและบันทึกฐานข้อมูล ----
    const uploadedPhotos: {
      id: number;
      url: string;
      activityId: number;
      filename?: string | null;
      createdAt?: Date;
    }[] = [];

    for (const file of files) {
      if (!file || file.size === 0) continue;
      // (แนะนำ) รับเฉพาะรูปภาพ
      if (!file.type?.startsWith("image/")) continue;

      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);

      const ext = path.extname(file.name) || "";
      const safeName = `${uuidv4()}${ext.toLowerCase()}`;
      const filePath = path.join(uploadDir, safeName);

      await writeFile(filePath, buffer);

      const url = `/uploads/${safeName}`;

      // 👉 ถ้า schema มี field filename ให้เก็บด้วย
      //    ถ้าไม่มี ให้ตัด `filename: safeName` ออก
      const photo = await prisma.studentActivityPhoto.create({
        data: {
          activityId,
          url,
          filename: safeName, // <-- ลบออกถ้า schema ไม่มีคอลัมน์นี้
        },
        select: { id: true, url: true, activityId: true, /* filename: true, */ /* createdAt: true */ },
      });

      uploadedPhotos.push(photo as any);
    }

    if (uploadedPhotos.length === 0) {
      return NextResponse.json(
        { success: false, error: "ไม่มีไฟล์ที่ถูกอัปโหลด (ไฟล์ว่างหรือชนิดไม่ถูกต้อง)" },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: true, count: uploadedPhotos.length, photos: uploadedPhotos },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Error uploading file:", error);
    return NextResponse.json(
      { success: false, error: error?.message ?? "Internal Server Error" },
      { status: 500 }
    );
  }
}
