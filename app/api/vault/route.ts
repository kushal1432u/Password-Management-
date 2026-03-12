import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { VaultItem } from "@/models/VaultItem";
import { getUserIdFromRequest } from "@/lib/auth";
import { encryptPassword, decryptPassword } from "@/lib/encryption";

export async function GET(req: NextRequest) {
  const userId = getUserIdFromRequest(req);
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    await connectDB();
    const items = await VaultItem.find({ userId }).sort({ updatedAt: -1 });
    const decrypted = items.map((item) => ({
      id: item._id.toString(),
      websiteName: item.websiteName,
      websiteUrl: item.websiteUrl,
      username: item.username,
      password: decryptPassword(item.passwordEncrypted),
      notes: item.notes,
    }));
    return NextResponse.json(decrypted);
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: "Failed to fetch vault" },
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
    const { websiteName, websiteUrl, username, password, notes } = body;
    if (!websiteName || !username || !password) {
      return NextResponse.json(
        { error: "websiteName, username, and password required" },
        { status: 400 }
      );
    }
    const passwordEncrypted = encryptPassword(password);
    const item = await VaultItem.create({
      userId,
      websiteName,
      websiteUrl: websiteUrl || undefined,
      username,
      passwordEncrypted,
      notes: notes || undefined,
    });
    return NextResponse.json({
      id: item._id.toString(),
      websiteName: item.websiteName,
      websiteUrl: item.websiteUrl,
      username: item.username,
      password,
      notes: item.notes,
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: "Failed to create vault item" },
      { status: 500 }
    );
  }
}
