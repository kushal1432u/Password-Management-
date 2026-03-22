import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Card } from "@/models/Card";
import { getUserIdFromRequest } from "@/lib/auth";
import { encryptPassword, decryptPassword } from "@/lib/encryption";

export async function GET(req: NextRequest) {
  const userId = getUserIdFromRequest(req);
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    await connectDB();
    const cards = await Card.find({ userId })
      .sort({ updatedAt: -1 })
      .limit(100)
      .lean()
      .exec();
    
    const decrypted = cards.map((card: any) => ({
      id: card._id.toString(),
      cardHolder: card.cardHolder,
      cardNumber: decryptPassword(card.cardNumberEncrypted),
      expiry: card.expiry,
      cvv: decryptPassword(card.cvvEncrypted),
      createdAt: card.createdAt,
      updatedAt: card.updatedAt,
    }));
    
    return NextResponse.json(decrypted);
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: "Failed to fetch cards" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const userId = getUserIdFromRequest(req);
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    await connectDB();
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
    const card = await Card.create({
      userId,
      cardHolder,
      cardNumberEncrypted,
      expiry,
      cvvEncrypted,
    });
    return NextResponse.json({
      id: card._id.toString(),
      cardHolder: card.cardHolder,
      cardNumber,
      expiry: card.expiry,
      cvv,
      createdAt: card.createdAt,
      updatedAt: card.updatedAt,
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: "Failed to create card" },
      { status: 500 }
    );
  }
}
