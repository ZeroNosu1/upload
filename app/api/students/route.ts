// app/api/students/route.ts
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const students = await prisma.student.findMany({
    orderBy: { id: "asc" },
    select: { id: true, name: true },
  });
  return NextResponse.json(students);
}

export async function POST(req: Request) {
  const { id, name } = await req.json();
  if (!id || !name) {
    return NextResponse.json({ error: "ต้องกรอก id และ name" }, { status: 400 });
  }
  const student = await prisma.student.upsert({
    where: { id },
    update: { name },
    create: { id, name },
    select: { id: true, name: true },
  });
  return NextResponse.json(student, { status: 201 });
}
