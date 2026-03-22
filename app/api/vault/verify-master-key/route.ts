import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { getUserIdFromRequest } from "@/lib/auth";

export async function POST(req: NextRequest) {
  console.log("[VERIFY MASTER CODE] Verifying master code");
  const userId = getUserIdFromRequest(req);
  console.log("[VERIFY MASTER CODE] UserId:", userId);

  if (!userId) {
    console.log("[VERIFY MASTER CODE] Unauthorized - no userId");
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await connectDB();
    const body = await req.json();
    const { masterKey } = body;

    console.log("[VERIFY MASTER CODE] Input code length:", masterKey?.length, "Value:", masterKey);

    if (!masterKey) {
      return NextResponse.json({ error: "Master code is required" }, { status: 400 });
    }

    const user = await User.findById(userId);
    console.log("[VERIFY MASTER CODE] User found:", !!user);
    console.log("[VERIFY MASTER CODE] User email:", user?.email);
    console.log("[VERIFY MASTER CODE] Stored masterCode raw:", user?.masterCode);
    console.log("[VERIFY MASTER CODE] User masterCode exists:", !!user?.masterCode);
    console.log("[VERIFY MASTER CODE] Stored code length:", user?.masterCode?.length);

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // IMPORTANT: Check if masterCode is set
    if (!user.masterCode || user.masterCode === undefined || user.masterCode === null) {
      console.error("[VERIFY MASTER CODE] ❌ Master code not set for user. This means it was never saved in settings.");
      return NextResponse.json({ 
        error: "Master code not set. Please set it in settings.",
        debug: "masterCode field is empty in database"
      }, { status: 403 });
    }

    // Normalize both values - trim and convert to string, remove spaces
    const storedCode = String(user.masterCode).trim().replace(/\s/g, '');
    const inputCode = String(masterKey).trim().replace(/\s/g, '');

    console.log("[VERIFY MASTER CODE] Stored (normalized):", storedCode, "Length:", storedCode.length);
    console.log("[VERIFY MASTER CODE] Input (normalized):", inputCode, "Length:", inputCode.length);
    console.log("[VERIFY MASTER CODE] Match:", storedCode === inputCode);

    // Compare master code directly (simple string comparison)
    if (inputCode === storedCode) {
      console.log("[VERIFY MASTER CODE] ✅ Master code verified successfully");
      return NextResponse.json({ success: true }, { status: 200 });
    } else {
      console.log("[VERIFY MASTER CODE] ❌ Invalid master code - codes don't match");
      console.log(`DEBUG: Stored "${storedCode}" vs Input "${inputCode}"`);
      return NextResponse.json({ 
        error: "Invalid master code",
        debug: `Stored length: ${storedCode.length}, Input length: ${inputCode.length}`
      }, { status: 401 });
    }
  } catch (e) {
    console.error("[VERIFY MASTER CODE] Error:", e);
    return NextResponse.json({ 
      error: "Failed to verify master code",
      debug: String(e) 
    }, { status: 500 });
  }
}
