import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

type Params = { params: { id: string } };

// GET - Detail aplikasi
export async function GET(_req: NextRequest, { params }: Params) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }

  const app = await prisma.application.findUnique({
    where: { id: parseInt(params.id) },
    include: { pricing: { orderBy: { duration: "asc" } } },
  });

  if (!app) {
    return NextResponse.json({ success: false, message: "Aplikasi tidak ditemukan." }, { status: 404 });
  }

  return NextResponse.json({ success: true, data: app });
}

// PUT - Update aplikasi
export async function PUT(req: NextRequest, { params }: Params) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }

  const { name, description, category, thumbnail, appLink, isActive, pricing } = await req.json();
  const id = parseInt(params.id);

  // Hapus pricing lama lalu buat ulang
  await prisma.applicationPricing.deleteMany({ where: { applicationId: id } });

  const app = await prisma.application.update({
    where: { id },
    data: {
      name,
      description,
      category,
      thumbnail,
      appLink,
      isActive,
      pricing: {
        create: pricing.map((p: { duration: number; price: number }) => ({
          duration: p.duration,
          price: p.price,
        })),
      },
    },
    include: { pricing: true },
  });

  return NextResponse.json({ success: true, data: app });
}

// DELETE - Hapus aplikasi
export async function DELETE(_req: NextRequest, { params }: Params) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }

  await prisma.application.delete({ where: { id: parseInt(params.id) } });

  return NextResponse.json({ success: true, message: "Aplikasi berhasil dihapus." });
}