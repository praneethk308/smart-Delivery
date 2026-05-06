import mongoose from "mongoose";

const environmentEdgeSchema = new mongoose.Schema(
  {
    from: {
      x: { type: Number, required: true },
      y: { type: Number, required: true }
    },
    to: {
      x: { type: Number, required: true },
      y: { type: Number, required: true }
    },
    distanceMinutes: { type: Number, required: true },
    delayMultiplier: { type: Number, required: true }
  },
  { timestamps: true }
);

export const EnvironmentEdge = mongoose.model("EnvironmentEdge", environmentEdgeSchema);

