import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { syncExpiredRentals } from "@/lib/helpers";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }

  await syncExpiredRentals();

  const userId = parseInt(session.user.id);

  const rentals = await prisma.rental.findMany({
    where: { userId },
    include: {
      application: {
        select: {
          id: true,
          name: true,
          category: true,
          thumbnail: true,
          appLink: true,
          pricing: { orderBy: { duration: "asc" } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ success: true, data: rentals });
}