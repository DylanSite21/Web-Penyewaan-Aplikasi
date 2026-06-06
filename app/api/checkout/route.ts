import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST() {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }

  const userId = parseInt(session.user.id);

  // Ambil semua item di keranjang
  const cartItems = await prisma.cart.findMany({
    where: { userId },
    include: {
      applicationPricing: true,
    },
  });

  if (cartItems.length === 0) {
    return NextResponse.json({ success: false, message: "Keranjang kosong." }, { status: 400 });
  }

  // Hitung total
  const totalAmount = cartItems.reduce((sum, item) => {
    return sum + Number(item.applicationPricing.price);
  }, 0);

  // Buat order + order items sekaligus
  const order = await prisma.order.create({
    data: {
      userId,
      totalAmount,
      orderItems: {
        create: cartItems.map((item) => ({
          applicationPricingId: item.applicationPricingId,
          price: item.applicationPricing.price,
          duration: item.applicationPricing.duration,
        })),
      },
    },
    include: { orderItems: true },
  });

  // Kosongkan keranjang setelah checkout
  await prisma.cart.deleteMany({ where: { userId } });

  return NextResponse.json({ success: true, data: order }, { status: 201 });
}