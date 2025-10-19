// app/students/page.tsx
import {prisma} from "@/lib/prisma";

export default async function StudentsPage() {
  const students = await prisma.student.findMany({
    orderBy: { id: "asc" }, // id ของคุณเป็น string (S001, S002)
  });

  return (
    <main style={{ padding: 20 }}>
      <h1>รายชื่อนักเรียน</h1>
      <ul>
        {students.map(s => (
          <li key={s.id}>
            <b>{s.id}</b> — {s.name}
          </li>
        ))}
      </ul>
    </main>
  );
}
