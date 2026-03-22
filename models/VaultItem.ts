import mongoose from "mongoose";

export type VaultType = "password" | "card" | "note";

export interface IVaultItem {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  type: VaultType;
  title: string;
  username?: string;
  passwordEncrypted?: string;
  cardNumberEncrypted?: string;
  expiry?: string;
  cvvEncrypted?: string;
  note?: string;
  createdAt: Date;
  updatedAt: Date;
}

const VaultItemSchema = new mongoose.Schema<IVaultItem>(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    type: { 
      type: String, 
      required: true, 
      enum: ["password", "card", "note"] 
    },
    title: { type: String, required: true },
    username: { type: String },
    passwordEncrypted: { type: String },
    cardNumberEncrypted: { type: String },
    expiry: { type: String },
    cvvEncrypted: { type: String },
    note: { type: String },
  },
  { timestamps: true }
);

VaultItemSchema.index({ userId: 1 });
VaultItemSchema.index({ userId: 1, type: 1 });

export const VaultItem =
  mongoose.models?.VaultItem || mongoose.model<IVaultItem>("VaultItem", VaultItemSchema);
