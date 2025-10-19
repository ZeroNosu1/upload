"use client";
import { useTransition } from "react";
import { useRouter } from "next/navigation";

export default function ActivityActions({ activityId, studentId }: { activityId: number; studentId: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  async function handleDelete() {
    console.log("Deleting activityId =", activityId, "studentId =", studentId); // ✅ ต้องเห็นตัวเลข

    const ok = window.confirm("ต้องการลบกิจกรรมนี้หรือไม่?");
    if (!ok) return;

    console.log("Deleting activityId =", activityId, "studentId =", studentId);

const res = await fetch(
  `/api/student-activities/${String(activityId)}?studentId=${encodeURIComponent(studentId)}`,
  { method: "DELETE" } // ไม่ต้องส่ง body แล้ว
);
const data = await res.json();
    if (!res.ok || !data?.success) {
      alert(data?.error || "ลบไม่สำเร็จ");
      return;
    }
    startTransition(() => router.refresh());
  }

  return (
    <button onClick={handleDelete} className="inline-flex items-center ...">
      🗑️ ลบกิจกรรม
    </button>
  );
}
