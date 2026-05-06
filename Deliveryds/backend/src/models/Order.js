import mongoose from "mongoose";

const orderSchema = new mongoose.Schema(
  {
    orderId: { type: String, required: true, unique: true },
    timestamp: { type: Date, required: true },
    location: {
      x: { type: Number, required: true },
      y: { type: Number, required: true }
    },
    prepTimeMinutes: { type: Number, required: true },
    priority: { type: String, enum: ["high", "normal", "low"], required: true },
    slaMinutes: { type: Number, required: true },
    state: {
      type: String,
      enum: ["PENDING", "ASSIGNED", "DELIVERED"],
      default: "PENDING"
    }
  },
  { timestamps: true }
);

export const Order = mongoose.model("Order", orderSchema);

