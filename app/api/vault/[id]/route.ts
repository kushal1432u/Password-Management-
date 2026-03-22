import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { VaultItem } from "@/models/VaultItem";
import { getUserIdFromRequest } from "@/lib/auth";
import { encryptPassword, decryptPassword } from "@/lib/encryption";
import mongoose from "mongoose";

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  console.log("[VAULT PUT] Updating vault item");
  const userId = getUserIdFromRequest(req);
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }
  try {
    await connectDB();
    const body = await req.json();
    const { type, title, username, password, cardNumber, expiry, cvv, content } = body;
    
    const updateData: Record<string, unknown> = {};
    if (title) updateData.title = title;
    
    if (type === "password") {
      if (username) updateData.username = username;
      if (password) updateData.passwordEncrypted = encryptPassword(password);
    } else if (type === "card") {
      if (username) updateData.username = username;
      if (cardNumber) updateData.cardNumberEncrypted = encryptPassword(cardNumber);
      if (expiry) updateData.expiry = expiry;
      if (cvv) updateData.cvvEncrypted = encryptPassword(cvv);
    } else if (type === "note") {
      if (content !== undefined) updateData.note = content;
    }
    
    const item = await VaultItem.findOneAndUpdate(
      { _id: id, userId },
      updateData,
      { new: true }
    );
    
    if (!item) {
      return NextResponse.json({ error: "Vault item not found" }, { status: 404 });
    }
    
    const response: Record<string, unknown> = {
      id: item._id.toString(),
      type: item.type,
      title: item.title,
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
    };
    
    if (type === "password") {
      response.username = item.username;
      response.password = password ? password : (item.passwordEncrypted ? decryptPassword(item.passwordEncrypted) : "");
    } else if (type === "card") {
      response.cardHolder = item.username;
      response.cardNumber = cardNumber ? cardNumber : (item.cardNumberEncrypted ? decryptPassword(item.cardNumberEncrypted) : "");
      response.expiry = item.expiry;
      response.cvv = cvv ? cvv : (item.cvvEncrypted ? decryptPassword(item.cvvEncrypted) : "");
    } else if (type === "note") {
      response.content = item.note;
    }
    
    return NextResponse.json(response);
  } catch (e) {
    console.error("[VAULT PUT] Error:", e);
    return NextResponse.json({ error: "Failed to update vault item" }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  console.log("[VAULT DELETE] Deleting vault item");
  const userId = getUserIdFromRequest(req);
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }
  try {
    await connectDB();
    const result = await VaultItem.deleteOne({ _id: id, userId });
    if (result.deletedCount === 0) {
      return NextResponse.json({ error: "Vault item not found" }, { status: 404 });
    }
    console.log("[VAULT DELETE] Deleted item:", id);
    return NextResponse.json({ success: true });
  } catch (e) {
    console.error("[VAULT DELETE] Error:", e);
    return NextResponse.json({ error: "Failed to delete vault item" }, { status: 500 });
  }
}
