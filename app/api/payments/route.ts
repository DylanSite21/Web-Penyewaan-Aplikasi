import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { savePaymentProof } from "@/lib/helpers";

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }

  const userId = Number(session.user.id);
  const formData = await req.formData();
  const file = formData.get("file") as File | null;
  const orderId = Number(formData.get("orderId"));
  const amountValue = formData.get("amount");
  const amount = Number(amountValue ?? 0);

  if (!file || !(file instanceof File)) {
    return NextResponse.json({ success: false, message: "File bukti pembayaran wajib diunggah." }, { status: 400 });
  }

  if (!orderId) {
    return NextResponse.json({ success: false, message: "Order id tidak valid." }, { status: 400 });
  }

  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order || order.userId !== userId) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }

  const hasSuccessPayment = await prisma.payment.findFirst({
    where: { orderId, status: "SUCCESS" },
  });

  if (hasSuccessPayment) {
    return NextResponse.json({ success: false, message: "Order sudah dibayar." }, { status: 400 });
  }

  const paymentProof = await savePaymentProof(file);

  const payment = await prisma.payment.create({
    data: {
      orderId,
      amount: amount > 0 ? amount : Number(order.totalAmount),
      paymentProof,
      status: "PENDING",
    },
  });

  await prisma.notification.create({
    data: {
      userId,
      title: `Bukti pembayaran terkirim untuk Order #${order.id}`,
      message: `Bukti pembayaran order #${order.id} sudah dikirim. Tunggu verifikasi admin.`,
    },
  });

  return NextResponse.json({ success: true, data: payment }, { status: 201 });
}
