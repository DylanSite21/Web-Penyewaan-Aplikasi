import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// GET - Daftar semua aplikasi
export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }

  const apps = await prisma.application.findMany({
    include: { pricing: { orderBy: { duration: "asc" } } },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ success: true, data: apps });
}

// POST - Tambah aplikasi baru
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }

  const { name, description, category, thumbnail, appLink, isActive, pricing } = await req.json();

  if (!name || !description || !category || !thumbnail || !appLink || !pricing?.length) {
    return NextResponse.json({ success: false, message: "Semua field wajib diisi." }, { status: 400 });
  }

  const app = await prisma.application.create({
    data: {
      name,
      description,
      category,
      thumbnail,
      appLink,
      isActive: isActive ?? true,
      pricing: {
        create: pricing.map((p: { duration: number; price: number }) => ({
          duration: p.duration,
          price: p.price,
        })),
      },
    },
    include: { pricing: true },
  });

  return NextResponse.json({ success: true, data: app }, { status: 201 });
}