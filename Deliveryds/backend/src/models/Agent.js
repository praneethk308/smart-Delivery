import mongoose from "mongoose";

const agentSchema = new mongoose.Schema(
  {
    agentId: { type: String, required: true, unique: true },
    currentLocation: {
      x: { type: Number, required: true },
      y: { type: Number, required: true }
    },
    rating: { type: Number, required: true },
    activeOrders: [{ type: String }],
    cumulativeAssignments: { type: Number, default: 0 }
  },
  { timestamps: true }
);

export const Agent = mongoose.model("Agent", agentSchema);

