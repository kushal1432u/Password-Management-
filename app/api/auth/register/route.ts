import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { User, hashPassword } from "@/models/User";
import { signToken } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const body = await req.json();
    const { email, password } = body;
    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password required" },
        { status: 400 }
      );
    }
    const existing = await User.findOne({ email });
    if (existing) {
      return NextResponse.json(
        { error: "User already exists with this email" },
        { status: 409 }
      );
    }
    const passwordHash = await hashPassword(password);
    const user = await User.create({ email, passwordHash });
    const token = signToken({
      userId: user._id.toString(),
      email: user.email,
    });
    return NextResponse.json({
      token,
      user: { id: user._id, email: user.email },
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: "Registration failed" },
      { status: 500 }
    );
  }
}
