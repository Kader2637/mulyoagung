import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const ticket = searchParams.get("ticket")?.trim().toUpperCase();

  if (!ticket) {
    return NextResponse.json(
      { error: "Nomor tiket wajib diisi" },
      { status: 400 }
    );
  }

  const complaint = await prisma.complaint.findUnique({
    where: { ticketNumber: ticket },
    select: {
      id: true,
      ticketNumber: true,
      title: true,
      description: true,
      locationText: true,
      photoUrl: true,
      status: true,
      createdAt: true,
      updatedAt: true,
      category: { select: { name: true } },
      updates: {
        orderBy: { createdAt: "asc" },
        select: {
          id: true,
          status: true,
          note: true,
          photoUrl: true,
          createdAt: true,
          updatedBy: { select: { name: true } },
        },
      },
    },
  });

  if (!complaint) {
    return NextResponse.json(
      { error: `Tiket dengan nomor "${ticket}" tidak ditemukan.` },
      { status: 404 }
    );
  }

  return NextResponse.json({ complaint });
}
