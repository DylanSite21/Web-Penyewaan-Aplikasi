import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { syncExpiredRentals } from "@/lib/helpers";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }

  await syncExpiredRentals();
  const userId = parseInt(session.user.id);

  const [activeRentals, expiredRentals, totalOrders, notifications] = await Promise.all([
    prisma.rental.findMany({
      where: { userId, status: "ACTIVE" },
      include: {
        application: { select: { id: true, name: true, category: true, thumbnail: true, appLink: true } },
      },
      orderBy: { endDate: "asc" },
    }),
    prisma.rental.count({ where: { userId, status: "EXPIRED" } }),
    prisma.order.count({ where: { userId } }),
    prisma.notification.findMany({
      where: { userId, isRead: false },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
  ]);

  return NextResponse.json({
    success: true,
    data: { activeRentals, expiredRentals, totalOrders, notifications },
  });
}