// app/page.tsx
import Link from "next/link";
import { prisma } from "@/lib/prisma";

export default async function Home() {
  // ดึงรายชื่อนิสิตจากฐานข้อมูล
  const students = await prisma.student.findMany({
    orderBy: { id: "asc" },
    select: { id: true, name: true },
  });

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">รายชื่อนิสิต</h1>

        {/* ปุ่มลิงก์ไปหน้าอัปโหลด */}
        <Link
          href="/student-activities/upload"
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
        >
          ไปหน้าอัปโหลดรูป
        </Link>
      </div>

      {students.length === 0 ? (
        <div className="rounded-lg border p-6 text-gray-600">
          ยังไม่มีข้อมูลนิสิต (ลองรัน seed ก่อน)
        </div>
      ) : (
        <table className="w-full border rounded-lg overflow-hidden shadow-sm">
          <thead className="bg-gray-50 text-left">
            <tr>
              <th className="p-3 border-b">รหัสนิสิต</th>
              <th className="p-3 border-b">ชื่อ-นามสกุล</th>
              <th className="p-3 border-b w-40 text-center">เมนู</th>
            </tr>
          </thead>
          <tbody>
            {students.map((s) => (
              <tr key={s.id} className="odd:bg-white even:bg-gray-50">
                <td className="p-3 border-b font-mono">{s.id}</td>
                <td className="p-3 border-b">{s.name}</td>
                <td className="p-3 border-b text-center">
                  <Link
                    href={`/students/${s.id}/activities`}
                    className="text-blue-600 hover:underline"
                  >
                    ดูกิจกรรม & รูปภาพ
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
