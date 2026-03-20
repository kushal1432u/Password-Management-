import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Card } from "@/models/Card";
import { getUserIdFromRequest } from "@/lib/auth";
import { encryptPassword, decryptPassword } from "@/lib/encryption";

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const userId = getUserIdFromRequest(req);
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    await connectDB();
    const { id } = await params;
    const body = await req.json();
    const { cardHolder, cardNumber, expiry, cvv } = body;
    if (!cardHolder || !cardNumber || !expiry || !cvv) {
      return NextResponse.json(
        { error: "cardHolder, cardNumber, expiry, and cvv are required" },
        { status: 400 }
      );
    }
    const cardNumberEncrypted = encryptPassword(cardNumber);
    const cvvEncrypted = encryptPassword(cvv);
    const card = await Card.findOneAndUpdate(
      { _id: id, userId },
      { cardHolder, cardNumberEncrypted, expiry, cvvEncrypted },
      { new: true }
    );
    if (!card) {
      return NextResponse.json({ error: "Card not found" }, { status: 404 });
    }
    return NextResponse.json({
      id: card._id.toString(),
      cardHolder: card.cardHolder,
      cardNumber: decryptPassword(card.cardNumberEncrypted),
      expiry: card.expiry,
      cvv: decryptPassword(card.cvvEncrypted),
      createdAt: card.createdAt,
      updatedAt: card.updatedAt,
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to update card" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const userId = getUserIdFromRequest(req);
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    await connectDB();
    const { id } = await params;
    const card = await Card.findOneAndDelete({ _id: id, userId });
    if (!card) {
      return NextResponse.json({ error: "Card not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to delete card" }, { status: 500 });
  }
}
