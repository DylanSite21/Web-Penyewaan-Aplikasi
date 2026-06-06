import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// GET - Isi keranjang user
export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }

  const userId = parseInt(session.user.id);

  const cart = await prisma.cart.findMany({
    where: { userId },
    include: {
      applicationPricing: {
        include: {
          application: {
            select: { id: true, name: true, category: true, thumbnail: true, isActive: true },
          },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ success: true, data: cart });
}

// POST - Tambah ke keranjang
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }

  const userId = parseInt(session.user.id);
  const { applicationPricingId } = await req.json();

  if (!applicationPricingId) {
    return NextResponse.json({ success: false, message: "applicationPricingId wajib diisi." }, { status: 400 });
  }

  // Cek apakah sudah ada di keranjang
  const existing = await prisma.cart.findUnique({
    where: { userId_applicationPricingId: { userId, applicationPricingId } },
  });

  if (existing) {
    return NextResponse.json({ success: false, message: "Aplikasi sudah ada di keranjang." }, { status: 409 });
  }

  const cart = await prisma.cart.create({
    data: { userId, applicationPricingId },
  });

  return NextResponse.json({ success: true, data: cart }, { status: 201 });
}

// DELETE - Hapus item dari keranjang
export async function DELETE(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }

  const { cartId } = await req.json();

  await prisma.cart.delete({ where: { id: cartId } });

  return NextResponse.json({ success: true, message: "Item dihapus dari keranjang." });
}