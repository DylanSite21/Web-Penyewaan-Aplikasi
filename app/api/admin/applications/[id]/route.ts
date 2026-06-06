import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { saveThumbnail } from "@/lib/upload";
import { unlink } from "fs/promises";
import path from "path";

type Params = {
  params: Promise<{
    id: string;
  }>;
};

// GET - Detail aplikasi
export async function GET(_req: NextRequest, { params }: Params) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const app = await prisma.application.findUnique({
    where: { id: parseInt(id) },
    include: {
      pricing: {
        orderBy: { duration: "asc" },
      },
    },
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
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 }
    );
  }

  const { id } = await params;
  const appId = parseInt(id);

  const existingApp = await prisma.application.findUnique({
    where: {
      id: appId,
    },
  });

  if (!existingApp) {
    return NextResponse.json(
      {
        success: false,
        message: "Aplikasi tidak ditemukan",
      },
      {
        status: 404,
      }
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

  let thumbnail = existingApp.thumbnail;

  if (thumbnailFile && thumbnailFile.size > 0) {
    // hapus thumbnail lama
    if (
      existingApp.thumbnail &&
      existingApp.thumbnail.startsWith("/uploads/applications/")
    ) {
      try {
        await unlink(
          path.join(
            process.cwd(),
            "public",
            existingApp.thumbnail
          )
        );
      } catch {
        console.log("Thumbnail lama tidak ditemukan");
      }
    }

    thumbnail = await saveThumbnail(thumbnailFile);
  }

  await prisma.applicationPricing.deleteMany({
    where: {
      applicationId: appId,
    },
  });

  const app = await prisma.application.update({
    where: {
      id: appId,
    },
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

  return NextResponse.json({
    success: true,
    data: app,
  });
}

// DELETE - Hapus aplikasi
export async function DELETE(_req: NextRequest, { params }: Params) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
await prisma.application.update({
  where: {
    id: parseInt(id),
  },
  data: {
    isActive: false,
  },
});

  return NextResponse.json({
  success: true,
  message: "Aplikasi berhasil dinonaktifkan.",
});
}