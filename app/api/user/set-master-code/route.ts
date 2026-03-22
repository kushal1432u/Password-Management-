import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { getUserIdFromRequest } from "@/lib/auth";

export async function POST(req: NextRequest) {
  console.log("[SET MASTER CODE] Setting master code");
  const userId = getUserIdFromRequest(req);
  console.log("[SET MASTER CODE] UserId:", userId);

  if (!userId) {
    console.log("[SET MASTER CODE] Unauthorized - no userId");
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await connectDB();
    const body = await req.json();
    const { masterCode } = body;

    console.log("[SET MASTER CODE] Received code:", masterCode, "Type:", typeof masterCode);

    if (!masterCode) {
      return NextResponse.json({ error: "Master code is required" }, { status: 400 });
    }

    // Validate master code format (6 digits)
    if (!/^\d{6}$/.test(String(masterCode))) {
      return NextResponse.json({ error: "Master code must be 6 digits" }, { status: 400 });
    }

    // Convert to string to ensure consistency
    const normalizedCode = String(masterCode).trim();

    // Use findByIdAndUpdate with explicit run validators
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { $set: { masterCode: normalizedCode } },
      { new: true, runValidators: false }
    );

    if (!updatedUser) {
      console.log("[SET MASTER CODE] User not found:", userId);
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Verify the code was actually saved
    const verifyUser = await User.findById(userId);
    console.log("[SET MASTER CODE] Master code saved. Verification - Stored code:", verifyUser?.masterCode, "Type:", typeof verifyUser?.masterCode);
    
    if (!verifyUser?.masterCode) {
      console.warn("[SET MASTER CODE] WARNING: Code was not persisted after update!");
      return NextResponse.json({ error: "Failed to persist master code" }, { status: 500 });
    }

    console.log("[SET MASTER CODE] ✅ Master code updated successfully");
    return NextResponse.json({ success: true, message: "Master code set successfully" }, { status: 200 });
  } catch (e) {
    console.error("[SET MASTER CODE] Error:", e);
    return NextResponse.json({ error: "Failed to set master code" }, { status: 500 });
  }
}

