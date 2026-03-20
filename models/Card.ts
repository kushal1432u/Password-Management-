import mongoose from "mongoose";

export interface ICard {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  cardHolder: string;
  cardNumberEncrypted: string;
  expiry: string;
  cvvEncrypted: string;
  createdAt: Date;
  updatedAt: Date;
}

const CardSchema = new mongoose.Schema<ICard>(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    cardHolder: { type: String, required: true },
    cardNumberEncrypted: { type: String, required: true },
    expiry: { type: String, required: true },
    cvvEncrypted: { type: String, required: true },
  },
  { timestamps: true }
);

CardSchema.index({ userId: 1 });

export const Card =
  mongoose.models?.Card || mongoose.model<ICard>("Card", CardSchema);
