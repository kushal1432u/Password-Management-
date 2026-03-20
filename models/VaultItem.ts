import mongoose from "mongoose";

export interface IVaultItem {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  title: string;
  username: string;
  passwordEncrypted: string;
  createdAt: Date;
  updatedAt: Date;
}

const VaultItemSchema = new mongoose.Schema<IVaultItem>(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true },
    username: { type: String, required: true },
    passwordEncrypted: { type: String, required: true },
  },
  { timestamps: true }
);

VaultItemSchema.index({ userId: 1 });

export const VaultItem =
  mongoose.models?.VaultItem || mongoose.model<IVaultItem>("VaultItem", VaultItemSchema);
