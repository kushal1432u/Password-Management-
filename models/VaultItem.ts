import mongoose from "mongoose";

export interface IVaultItem {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  websiteName: string;
  websiteUrl?: string;
  username: string;
  passwordEncrypted: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const VaultItemSchema = new mongoose.Schema<IVaultItem>(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    websiteName: { type: String, required: true },
    websiteUrl: { type: String },
    username: { type: String, required: true },
    passwordEncrypted: { type: String, required: true },
    notes: { type: String },
  },
  { timestamps: true }
);

VaultItemSchema.index({ userId: 1 });

export const VaultItem =
  mongoose.models?.VaultItem || mongoose.model<IVaultItem>("VaultItem", VaultItemSchema);
