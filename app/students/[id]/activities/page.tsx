// app/students/[id]/activities/page.tsx
import Image from "next/image";
import { headers } from "next/headers";
import Link from "next/link";
import ActivityActions from "./ActivityActions";
export const dynamic = "force-dynamic"; // don't cache SSR
export const revalidate = 0;

// ===== Types =====
type ActivityPhoto = { id: number; url: string; createdAt: string };

type Activity = {
  id: number;
  title: string;
  detail?: string | null;
  date: string; // ISO string from API
  photos: ActivityPhoto[];
};

type Data = {
  student: { id: string; name: string };
  activities: Activity[];
};

// ===== Data Fetcher =====
async function getData(studentId: string): Promise<Data> {
  const host = (await headers()).get("host")!;
  const protocol = process.env.VERCEL ? "https" : "http";
  const base = `${protocol}://${host}`;

  const res = await fetch(`${base}/api/students/${studentId}/activities`, {
    cache: "no-store",
  });
  if (!res.ok) throw new Error("โหลดกิจกรรมไม่สำเร็จ");
  return res.json();
}

// ===== Helpers =====
function formatDateThai(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString("th-TH", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

// ===== Components =====
function PhotoGrid({ photos }: { photos: ActivityPhoto[] }) {
  if (!photos?.length) {
    return (
      <div className="flex items-center justify-center py-4 text-gray-400">
        <div className="text-center">
          <div className="text-2xl mb-1">📷</div>
          <p className="text-xs">ไม่มีรูปภาพ</p>
        </div>
      </div>
    );
  }
  return (
    <div className="flex gap-3 overflow-x-auto pb-2">
      {photos.map((p) => (
        <div
          key={p.id}
          className="group relative overflow-hidden rounded-xl bg-gradient-to-br from-gray-50 to-gray-100 shadow-sm hover:shadow-md transition-all duration-300 flex-shrink-0"
        >
          <div className="w-24 h-18 overflow-hidden">
            <Image
              src={p.url}
              alt={`photo ${p.id}`}
              width={96}
              height={72}
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
              sizes="134px"
            />
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-black/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
        </div>
      ))}
    </div>
  );
}

function ActivityCard({ activity, studentId }: { activity: Activity; studentId: string }) {
  return (
    <article className="group rounded-3xl border border-gray-200 bg-white p-6 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
      <div className="flex items-start justify-between gap-4 mb-4">
        <div className="flex-1">
          <h3 className="text-xl font-bold text-gray-900 group-hover:text-blue-600 transition-colors duration-200 leading-tight mb-2">
            {activity.title}
          </h3>
          <div className="flex items-center gap-2 text-gray-500">
            <span className="text-sm">📅</span>
            <p className="text-sm font-medium">{formatDateThai(activity.date)}</p>
          </div>
        </div>

        {/* ✅ ปุ่มลบกิจกรรม */}
        <ActivityActions activityId={activity.id} studentId={studentId} />
      </div>

      {activity.detail && (
        <div className="mb-6 p-4 bg-gradient-to-r from-gray-50 to-blue-50 rounded-2xl border-l-4 border-blue-300">
          <p className="text-gray-700 whitespace-pre-line leading-relaxed">{activity.detail}</p>
        </div>
      )}

      <div className="mt-6">
        <PhotoGrid photos={activity.photos || []} />
      </div>
    </article>
  );
}

// ===== Page =====
export default async function StudentActivitiesPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params; // ✅ ต้อง await ก่อน
  const data = await getData(id);
  const { student } = data;

  // sort activities by date desc
  const activities = [...data.activities].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      <div className="mx-auto max-w-6xl px-4 py-8">

        <div className="mb-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-white border border-gray-200 text-gray-700 hover:bg-gray-100 shadow-sm transition-colors"
          >
            ← กลับไปหน้าแรก
          </Link>
        </div>

        <header className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-100 rounded-full text-blue-700 text-sm font-medium mb-4">
            <span>🎓</span>
            กิจกรรมนักศึกษา
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent mb-2">
            กิจกรรมของ {student.name}
          </h1>
          <p className="text-gray-600 text-lg">
            รวมทั้งหมด <span className="font-semibold text-blue-600">{activities.length}</span> กิจกรรม
          </p>
        </header>

        {activities.length === 0 ? (
          <div className="text-center py-16">
            <div className="mx-auto w-24 h-24 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center mb-6">
              <span className="text-4xl text-gray-400">📝</span>
            </div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">ยังไม่มีกิจกรรม</h3>
            <p className="text-gray-500">ยังไม่มีกิจกรรมของนักศึกษาคนนี้</p>
          </div>
        ) : (
          <div className="space-y-8">
            {activities.map((act) => (
              <ActivityCard key={act.id} activity={act} studentId={student.id} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ===== Metadata =====
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params; // ✅ ต้อง await ก่อน
  try {
    const data = await getData(id);
    return { title: `กิจกรรมของ ${data.student.name}` };
  } catch {
    return { title: "กิจกรรมของนักศึกษา" };
  }
}
