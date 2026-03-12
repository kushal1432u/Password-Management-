import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { VaultItem } from "@/models/VaultItem";
import { getUserIdFromRequest } from "@/lib/auth";
import { encryptPassword, decryptPassword } from "@/lib/encryption";
import mongoose from "mongoose";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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
    const item = await VaultItem.findOne({ _id: id, userId });
    if (!item) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    return NextResponse.json({
      id: item._id.toString(),
      websiteName: item.websiteName,
      websiteUrl: item.websiteUrl,
      username: item.username,
      password: decryptPassword(item.passwordEncrypted),
      notes: item.notes,
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: "Failed to fetch item" },
      { status: 500 }
    );
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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
    const item = await VaultItem.findOne({ _id: id, userId });
    if (!item) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    if (body.websiteName != null) item.websiteName = body.websiteName;
    if (body.websiteUrl != null) item.websiteUrl = body.websiteUrl;
    if (body.username != null) item.username = body.username;
    if (body.password != null) item.passwordEncrypted = encryptPassword(body.password);
    if (body.notes != null) item.notes = body.notes;
    await item.save();
    return NextResponse.json({
      id: item._id.toString(),
      websiteName: item.websiteName,
      websiteUrl: item.websiteUrl,
      username: item.username,
      password: body.password != null ? body.password : decryptPassword(item.passwordEncrypted),
      notes: item.notes,
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: "Failed to update item" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: "Failed to delete item" },
      { status: 500 }
    );
  }
}
