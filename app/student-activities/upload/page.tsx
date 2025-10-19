"use client";

import { useEffect, useMemo, useState } from "react";
import { useDropzone } from "react-dropzone";
import Link from "next/link";
type ActivityOpt = { id: number; title: string };

export default function UploadPage() {
  // ===== หลัก ๆ =====
  const [uploaderId, setUploaderId] = useState("");    // รหัสนิสิต
  const [files, setFiles] = useState<File[]>([]);
  const [uploadedUrls, setUploadedUrls] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  // ===== กิจกรรม =====
  const [activities, setActivities] = useState<ActivityOpt[]>([]);
  const [activityId, setActivityId] = useState<string>("");

  // ฟอร์มสร้างกิจกรรมใหม่
  const [newTitle, setNewTitle] = useState("");
  const [newDetail, setNewDetail] = useState("");
  const [newDate, setNewDate] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [creating, setCreating] = useState(false);

  // ENDPOINTS
  const UPLOAD_ENDPOINT = "/api/student-activities/upload";
  const activitiesUrl = (sid: string) =>
    `/api/students/${encodeURIComponent(sid)}/activities`;

  // ===== Dropzone =====
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: { "image/*": [] },
    multiple: true,
    maxFiles: 5,
    onDrop: (acceptedFiles) => {
      // กันไฟล์ซ้ำตาม name+size
      const exist = new Set(files.map((f) => `${f.name}-${f.size}`));
      const merged = [...files];
      for (const f of acceptedFiles) {
        const k = `${f.name}-${f.size}`;
        if (!exist.has(k)) merged.push(f);
      }
      setFiles(merged);
    },
  });

  const fileCount = useMemo(() => files.length, [files]);

  // ===== โหลดกิจกรรมเมื่อกรอก studentId =====
  useEffect(() => {
    const id = uploaderId.trim();
    setActivities([]);
    setActivityId("");
    if (!id) return;

    (async () => {
      try {
        const res = await fetch(activitiesUrl(id), { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json();
        setActivities(
          (data?.activities ?? []).map((a: any) => ({ id: a.id, title: a.title }))
        );
      } catch {
        // ignore
      }
    })();
  }, [uploaderId]);

  // ===== สร้างกิจกรรมใหม่ =====
  async function handleCreateActivity() {
    const sid = uploaderId.trim();
    if (!sid) return alert("กรุณากรอกรหัสนิสิตก่อน");
    if (!newTitle.trim()) return alert("กรอกชื่อกิจกรรม");

    setCreating(true);
    try {
      const res = await fetch(activitiesUrl(sid), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newTitle.trim(),
          detail: newDetail.trim(),
          date: newDate, // YYYY-MM-DD
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success)
        throw new Error(data?.error ?? "สร้างกิจกรรมไม่สำเร็จ");

      const created = data.activity as { id: number; title: string };
      setActivities((prev) => [{ id: created.id, title: created.title }, ...prev]);
      setActivityId(String(created.id));
      alert("เพิ่มกิจกรรมสำเร็จ");
    } catch (e: any) {
      alert(e?.message ?? "เกิดข้อผิดพลาด");
    } finally {
      setCreating(false);
    }
  }

  // ===== อัปโหลดไฟล์ =====
  const handleUpload = async () => {
    const sid = uploaderId.trim();
    if (!sid) return alert("กรุณากรอกรหัสนิสิต (studentId)");
    if (!activityId.trim()) return alert("กรุณาเลือกกิจกรรม (activityId)");
    if (files.length === 0) return;

    setLoading(true);
    setUploadedUrls([]);

    const formData = new FormData();
    formData.append("studentId", sid);
    formData.append("activityId", activityId.trim());
    files.forEach((file) => formData.append("files", file));

    try {
      const res = await fetch(UPLOAD_ENDPOINT, { method: "POST", body: formData });
      const data = await res.json();

      if (res.ok && data?.success) {
        const urls: string[] =
          data.urls ??
          (Array.isArray(data.photos) ? data.photos.map((p: any) => p.url) : []);
        setUploadedUrls(urls);
        setFiles([]);
      } else {
        alert(data?.error ?? "อัปโหลดไม่สำเร็จ");
      }
    } catch {
      alert("เกิดข้อผิดพลาดระหว่างอัปโหลด");
    } finally {
      setLoading(false);
    }
  };

  return (
    
    <div className="max-w-lg mx-auto mt-8 p-5 border rounded-xl shadow-sm bg-white">
       <div className="mb-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-white border border-gray-200 text-gray-700 hover:bg-gray-100 shadow-sm transition-colors"
          >
            ← กลับไปหน้าแรก
          </Link>
        </div>
      <h1 className="text-lg font-semibold mb-4">อัปโหลดรูปภาพกิจกรรม</h1>

      {/* รหัสนิสิต */}
      <div className="mb-4">
        <label className="flex flex-col gap-1">
          <span className="text-xs text-gray-600">รหัสนิสิต (studentId)</span>
          <input
            value={uploaderId}
            onChange={(e) => setUploaderId(e.target.value)}
            placeholder="เช่น 652021001"
            className="border rounded-lg px-3 py-2 text-sm"
          />
        </label>
        <p className="text-[11px] text-gray-500 mt-1">
          ระบบจะโหลดรายการกิจกรรมของนิสิตอัตโนมัติเมื่อกรอกแล้ว
        </p>
      </div>

      {/* สร้างกิจกรรมใหม่ (ย่อ) */}
      <section className="space-y-2 mb-4">
  <h2 className="font-medium text-sm">สร้างกิจกรรมใหม่</h2>

  {/* ฟิลด์ */}
  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
    <input
      value={newTitle}
      onChange={(e) => setNewTitle(e.target.value)}
      placeholder="ชื่อกิจกรรม *"
      className="border rounded-lg px-3 py-2 text-sm"
      disabled={!uploaderId.trim()}
    />
    <input
      type="date"
      value={newDate}
      onChange={(e) => setNewDate(e.target.value)}
      className="border rounded-lg px-3 py-2 text-sm"
      disabled={!uploaderId.trim()}
    />
    <textarea
      value={newDetail}
      onChange={(e) => setNewDetail(e.target.value)}
      rows={2}
      placeholder="รายละเอียด (ไม่บังคับ)"
      className="md:col-span-2 border rounded-lg px-3 py-2 text-sm"
      disabled={!uploaderId.trim()}
    />
  </div>

  {/* ปุ่ม: บังคับให้มองเห็นชัด ๆ */}
  <div className="mt-1 flex">
    <button
  type="button"
  onClick={handleCreateActivity}
  disabled={creating || !uploaderId.trim() || !newTitle.trim()}
  className="px-3 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-60"  // 👈 เปลี่ยนจาก 60 เป็น 100
>
      {creating ? "กำลังเพิ่ม..." : "เพิ่มกิจกรรม"}
    </button>
  </div>
</section>

      {/* เลือกกิจกรรมที่จะอัปโหลดเข้า */}
      <section className="space-y-2 mb-4">
        <h2 className="font-medium text-sm">เลือกกิจกรรม</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
          <select
            value={activityId}
            onChange={(e) => setActivityId(e.target.value)}
            className="border rounded-lg px-3 py-2 text-sm md:col-span-2"
            disabled={!uploaderId.trim()}
          >
            <option value="">— เลือกกิจกรรม —</option>
            {activities.map((a) => (
              <option key={a.id} value={String(a.id)}>
                #{a.id} — {a.title}
              </option>
            ))}
          </select>
          <input
            type="number"
            placeholder="หรือกรอก id"
            className="border rounded-lg px-3 py-2 text-sm"
            value={activityId}
            onChange={(e) => setActivityId(e.target.value)}
            disabled={!uploaderId.trim()}
          />
        </div>
      </section>

      {/* พื้นที่ Drag & Drop */}
      <div
        {...getRootProps()}
        className={`h-24 border-2 border-dashed rounded-xl p-3 text-center cursor-pointer transition
          ${isDragActive ? "bg-blue-50 border-blue-400" : "border-gray-300"}
          ${fileCount >= 5 ? "opacity-50 cursor-not-allowed" : ""}`}
      >
        <input {...getInputProps()} />
        <p className="text-xs text-gray-500">
          ลากแล้ววางไฟล์ที่นี่ หรือคลิกเพื่อเลือก (สูงสุด 5 ไฟล์)
        </p>
        {fileCount > 0 && (
          <p className="mt-1 text-[11px] text-gray-500">เลือกแล้ว {fileCount} ไฟล์</p>
        )}
      </div>

      {/* รายการไฟล์ที่เลือก */}
      {files.length > 0 && (
        <ul className="mt-3 space-y-1 text-xs text-gray-600">
          {files.map((file) => (
            <li key={`${file.name}-${file.size}`}>{file.name}</li>
          ))}
        </ul>
      )}

      {/* ปุ่มอัปโหลด / เคลียร์ */}
      <div className="mt-4 flex gap-2">
        <button
          onClick={handleUpload}
          disabled={loading || files.length === 0 || !uploaderId.trim() || !activityId.trim()}
          className="px-3 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-60"
        >
          {loading ? "กำลังอัปโหลด..." : "อัปโหลด"}
        </button>
        <button
          onClick={() => {
            setFiles([]);
            setUploadedUrls([]);
          }}
          disabled={loading}
          className="px-3 py-2 text-sm rounded-lg border disabled:opacity-60"
        >
          เคลียร์
        </button>
      </div>

      {/* ผลลัพธ์ */}
      {uploadedUrls.length > 0 && (
        <div className="mt-5">
          <h2 className="font-medium text-sm mb-1">ไฟล์ที่อัปโหลดสำเร็จ</h2>
          <ul className="list-disc list-inside text-xs text-green-700">
            {uploadedUrls.map((url) => (
              <li key={url}>
                <a
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline break-all"
                >
                  {url}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
