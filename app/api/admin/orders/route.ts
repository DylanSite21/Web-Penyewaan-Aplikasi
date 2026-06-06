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

  const orders = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      user: { select: { id: true, name: true, email: true } },
      orderItems: {
        include: {
          applicationPricing: {
            include: { application: true },
          },
        },
      },
      payments: {
        orderBy: { createdAt: "desc" },
      },
    },
  });

  return NextResponse.json({ success: true, data: orders });
}
