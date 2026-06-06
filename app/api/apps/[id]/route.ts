import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

type Params = {
  params: Promise<{
    id: string;
  }>;
};

export async function GET(
  _req: NextRequest,
  { params }: Params
) {
  const { id } = await params;

  const app = await prisma.application.findUnique({
    where: {
      id: parseInt(id),
      isActive: true,
    },
    include: {
      pricing: {
        orderBy: {
          duration: "asc",
        },
      },
    },
  });

  if (!app) {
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

  return NextResponse.json({
    success: true,
    data: app,
  });
}