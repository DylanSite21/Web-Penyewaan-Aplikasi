import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }

  const paymentId = Number(id);
  if (!paymentId) {
    return NextResponse.json({ success: false, message: "Invalid payment id." }, { status: 400 });
  }

  const payload = await req.json();
  const action = payload.action as string;
  if (action !== "approve" && action !== "reject") {
    return NextResponse.json({ success: false, message: "Invalid action." }, { status: 400 });
  }

  const payment = await prisma.payment.findUnique({
    where: { id: paymentId },
    include: {
      order: {
        include: {
          orderItems: {
            include: {
              applicationPricing: true,
            },
          },
          user: true,
        },
      },
    },
  });

  if (!payment) {
    return NextResponse.json({ success: false, message: "Payment not found." }, { status: 404 });
  }

  if (payment.status !== "PENDING") {
    return NextResponse.json({ success: false, message: "Payment already processed." }, { status: 400 });
  }

  const order = payment.order;
  const now = new Date();

  if (action === "approve") {
    const rentalCreates = order.orderItems.map((item) =>
      prisma.rental.create({
        data: {
          userId: order.userId,
          orderItemId: item.id,
          applicationId: item.applicationPricing.applicationId,
          startDate: now,
          endDate: new Date(now.getTime() + item.duration * 24 * 60 * 60 * 1000),
          status: "ACTIVE",
        },
      }),
    );

    await prisma.$transaction([
      prisma.payment.update({
        where: { id: paymentId },
        data: { status: "SUCCESS" },
      }),
      prisma.payment.updateMany({
        where: { orderId: order.id, status: "PENDING", id: { not: paymentId } },
        data: { status: "REJECTED" },
      }),
      ...rentalCreates,
      prisma.notification.create({
        data: {
          userId: order.userId,
          title: `Pembayaran Order #${order.id} disetujui`,
          message: `Pembayaran order #${order.id} telah disetujui. Akses aplikasi sudah aktif.`,
        },
      }),
    ]);

    return NextResponse.json({ success: true, message: "Payment approved." });
  }

  await prisma.$transaction([
    prisma.payment.update({
      where: { id: paymentId },
      data: { status: "REJECTED" },
    }),
    prisma.notification.create({
      data: {
        userId: order.userId,
        title: `Pembayaran Order #${order.id} ditolak`,
        message: `Pembayaran order #${order.id} ditolak oleh admin. Silakan upload ulang bukti pembayaran.`,
      },
    }),
  ]);

  return NextResponse.json({ success: true, message: "Payment rejected." });
}
