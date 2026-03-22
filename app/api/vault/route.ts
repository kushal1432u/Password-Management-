import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { VaultItem } from "@/models/VaultItem";
import { getUserIdFromRequest } from "@/lib/auth";
import { encryptPassword, decryptPassword } from "@/lib/encryption";

export async function GET(req: NextRequest) {
  console.log("[VAULT GET] Fetching vault items for user");
  const userId = getUserIdFromRequest(req);
  if (!userId) {
    console.log("[VAULT GET] Unauthorized - no userId");
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    await connectDB();
    console.log("[VAULT GET] Connected to MongoDB, fetching items for userId:", userId);
    
    // Fetch with lean() for better performance + limit to most recent 100 items
    const items = await VaultItem.find({ userId })
      .sort({ createdAt: -1 })
      .limit(100)
      .lean()
      .exec();
    
    console.log("[VAULT GET] Found", items.length, "vault items");
    
    const decrypted = items.map((item: any) => {
      const response: Record<string, unknown> = {
        id: item._id.toString(),
        type: item.type,
        title: item.title,
        createdAt: item.createdAt,
        updatedAt: item.updatedAt,
      };
      
      if (item.type === "password") {
        response.username = item.username;
        response.password = item.passwordEncrypted ? decryptPassword(item.passwordEncrypted) : "";
      } else if (item.type === "card") {
        response.cardHolder = item.username || "";
        response.cardNumber = item.cardNumberEncrypted ? decryptPassword(item.cardNumberEncrypted) : "";
        response.expiry = item.expiry || "";
        response.cvv = item.cvvEncrypted ? decryptPassword(item.cvvEncrypted) : "";
      } else if (item.type === "note") {
        response.content = item.note || "";
      }
      
      return response;
    });
    
    console.log("[VAULT GET] Returning decrypted items");
    
    // Add caching headers for slight caching benefit
    return NextResponse.json(decrypted, {
      headers: {
        "Cache-Control": "private, no-cache, max-age=0",
      },
    });
  } catch (e) {
    console.error("[VAULT GET] Error:", e);
    return NextResponse.json({ error: "Failed to fetch vault" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  console.log("[VAULT POST] Creating new vault item");
  const userId = getUserIdFromRequest(req);
  if (!userId) {
    console.log("[VAULT POST] Unauthorized - no userId");
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    await connectDB();
    const body = await req.json();
    const { type, title, username, password, cardNumber, expiry, cvv, content } = body;
    
    console.log("[VAULT POST] Received data:", { type, title, username: username || "", content: content || "" });
    
    if (!type || !title) {
      return NextResponse.json({ error: "type and title are required" }, { status: 400 });
    }
    
    const vaultData: Record<string, unknown> = {
      userId,
      type,
      title,
    };
    
    if (type === "password") {
      if (!username || !password) {
        return NextResponse.json({ error: "username and password required for password type" }, { status: 400 });
      }
      vaultData.username = username;
      vaultData.passwordEncrypted = encryptPassword(password);
    } else if (type === "card") {
      if (!username || !cardNumber || !expiry || !cvv) {
        return NextResponse.json({ error: "cardHolder, cardNumber, expiry, and cvv required for card type" }, { status: 400 });
      }
      vaultData.username = username;
      vaultData.cardNumberEncrypted = encryptPassword(cardNumber);
      vaultData.expiry = expiry;
      vaultData.cvvEncrypted = encryptPassword(cvv);
    } else if (type === "note") {
      if (!content) {
        return NextResponse.json({ error: "content required for note type" }, { status: 400 });
      }
      vaultData.note = content;
    } else {
      return NextResponse.json({ error: "Invalid type. Must be 'password', 'card', or 'note'" }, { status: 400 });
    }
    
    console.log("[VAULT POST] Saving to MongoDB...");
    const item = await VaultItem.create(vaultData);
    console.log("[VAULT POST] Saved successfully, id:", item._id.toString());
    
    const response: Record<string, unknown> = {
      id: item._id.toString(),
      type: item.type,
      title: item.title,
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
    };
    
    if (type === "password") {
      response.username = username;
      response.password = password;
    } else if (type === "card") {
      response.cardHolder = username;
      response.cardNumber = cardNumber;
      response.expiry = expiry;
      response.cvv = cvv;
    } else if (type === "note") {
      response.content = content;
    }
    
    return NextResponse.json(response, { status: 201 });
  } catch (e) {
    console.error("[VAULT POST] Error:", e);
    return NextResponse.json({ error: "Failed to create vault item" }, { status: 500 });
  }
}
