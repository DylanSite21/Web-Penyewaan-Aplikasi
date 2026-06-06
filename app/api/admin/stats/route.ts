import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { syncExpiredRentals } from "@/lib/helpers";

export async function GET() {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }

  await syncExpiredRentals();

  const [
    totalUsers,
    totalApps,
    totalOrders,
    activeRentals,
    expiredRentals,
    revenue,
  ] = await Promise.all([
    prisma.user.count({ where: { role: "USER" } }),
    prisma.application.count(),
    prisma.order.count(),
    prisma.rental.count({ where: { status: "ACTIVE" } }),
    prisma.rental.count({ where: { status: "EXPIRED" } }),
    prisma.payment.aggregate({
      where: { status: "SUCCESS" },
      _sum: { amount: true },
    }),
  ]);

  return NextResponse.json({
    success: true,
    data: {
      totalUsers,
      totalApps,
      totalOrders,
      activeRentals,
      expiredRentals,
      totalRevenue: revenue._sum.amount ?? 0,
    },
  });
}