import fs from "fs/promises";
import path from "path";
import { prisma } from "@/lib/prisma";

const PAYMENT_UPLOAD_DIR = path.join(process.cwd(), "public", "uploads", "payments");

export async function savePaymentProof(file: File) {
  await fs.mkdir(PAYMENT_UPLOAD_DIR, { recursive: true });
  const ext = path.extname(file.name) || ".jpg";
  const fileName = `payment-${Date.now()}-${Math.random().toString(36).slice(2, 8)}${ext}`;
  const destination = path.join(PAYMENT_UPLOAD_DIR, fileName);
  const buffer = Buffer.from(await file.arrayBuffer());
  await fs.writeFile(destination, buffer);
  return `/uploads/payments/${fileName}`;
}

function addDays(date: Date, days: number) {
  const clone = new Date(date);
  clone.setDate(clone.getDate() + days);
  return clone;
}

export async function syncExpiredRentals() {
  const now = new Date();

  const expiredRentals = await prisma.rental.findMany({
    where: {
      status: "ACTIVE",
      endDate: { lt: now },
    },
    include: {
      application: { select: { name: true } },
    },
  });

  if (expiredRentals.length > 0) {
    const updates = expiredRentals.map((rental) =>
      prisma.rental.update({
        where: { id: rental.id },
        data: { status: "EXPIRED" },
      }),
    );

    const notifications = expiredRentals.map((rental) =>
      prisma.notification.create({
        data: {
          userId: rental.userId,
          title: `Sewa ${rental.application.name} berakhir`,
          message: `Sewa aplikasi ${rental.application.name} berakhir pada ${rental.endDate.toLocaleDateString("id-ID")}.`,
        },
      }),
    );

    await prisma.$transaction([...updates, ...notifications]);
  }

  const soonDeadline = addDays(now, 3);
  const soonExpiringRentals = await prisma.rental.findMany({
    where: {
      status: "ACTIVE",
      endDate: { gte: now, lt: soonDeadline },
    },
    include: {
      application: { select: { name: true } },
    },
  });

  for (const rental of soonExpiringRentals) {
    const title = `Sewa ${rental.application.name} hampir berakhir`;
    const existing = await prisma.notification.findFirst({
      where: {
        userId: rental.userId,
        title,
      },
    });

    if (!existing) {
      await prisma.notification.create({
        data: {
          userId: rental.userId,
          title,
          message: `Sewa aplikasi ${rental.application.name} akan berakhir pada ${rental.endDate.toLocaleDateString("id-ID")}. Segera perpanjang jika ingin terus menggunakan akses.`,
        },
      });
    }
  }
}
