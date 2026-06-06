import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { saveThumbnail } from "@/lib/upload";

// GET - Daftar semua aplikasi
export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 }
    );
  }

  const apps = await prisma.application.findMany({
    include: {
      pricing: {
        orderBy: {
          duration: "asc",
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return NextResponse.json({
    success: true,
    data: apps,
  });
}

// POST - Tambah aplikasi baru
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 }
    );
  }

  const formData = await req.formData();

  const name = formData.get("name") as string;
  const description = formData.get("description") as string;
  const category = formData.get("category") as string;
  const appLink = formData.get("appLink") as string;

  const isActive = formData.get("isActive") === "true";

  const pricing = JSON.parse(
    (formData.get("pricing") as string) || "[]"
  );

  const thumbnailFile = formData.get("thumbnail") as File | null;

if (!thumbnailFile || thumbnailFile.size === 0) {
  return NextResponse.json(
    {
      success: false,
      message: "Thumbnail wajib diupload",
    },
    {
      status: 400,
    }
  );
}

const thumbnail = await saveThumbnail(
  thumbnailFile
);

  if (
    !name ||
    !description ||
    !category ||
    !appLink ||
    pricing.length === 0
  ) {
    return NextResponse.json(
      {
        success: false,
        message: "Semua field wajib diisi.",
      },
      {
        status: 400,
      }
    );
  }

  const app = await prisma.application.create({
    data: {
      name,
      description,
      category,
      thumbnail,
      appLink,
      isActive,

      pricing: {
        create: pricing.map(
          (p: {
            duration: number;
            price: number;
          }) => ({
            duration: p.duration,
            price: p.price,
          })
        ),
      },
    },
    include: {
      pricing: true,
    },
  });

  return NextResponse.json(
    {
      success: true,
      data: app,
    },
    {
      status: 201,
    }
  );
}