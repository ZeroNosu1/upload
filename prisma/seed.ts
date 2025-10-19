const { PrismaClient } = require("@prisma/client");


const prisma = new PrismaClient();

async function main() {
  // ลบข้อมูลเก่าออก (ถ้าไม่ต้องการ reset ลบส่วนนี้ทิ้งได้)
  await prisma.studentActivityPhoto.deleteMany();
  await prisma.studentActivity.deleteMany();
  await prisma.student.deleteMany();

  // สร้างข้อมูล Student
  await prisma.student.createMany({
    data: [
      { id: "652021001", name: "สมชาย ใจดี" },
      { id: "652021002", name: "สมศรี ขยัน" },
      { id: "652021003", name: "อนันต์ เก่งมาก" },
      { id: "652021004", name: "ปรียา ตั้งใจ" },
      { id: "652021005", name: "ชัยวัฒน์ เด่นดี" },
    ],
  });
}

main()
  .then(async () => {
    console.log("🌱 Seeding completed!");
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error("❌ Error while seeding:", e);
    await prisma.$disconnect();
    process.exit(1);
  });
