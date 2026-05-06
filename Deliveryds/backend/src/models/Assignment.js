import mongoose from "mongoose";

const assignmentSchema = new mongoose.Schema(
  {
    orderId: { type: String, required: true },
    agentId: { type: String, required: true },
    priority: { type: String, required: true },
    assignedAt: { type: Date, required: true },
    deliveredAt: { type: Date, required: true },
    travelMinutes: { type: Number, required: true },
    deliveryMinutes: { type: Number, required: true },
    slaMinutes: { type: Number, required: true },
    slaBreached: { type: Boolean, required: true },
    score: { type: Number, required: true },
    reason: { type: String, required: true }
  },
  { timestamps: true }
);

export const Assignment = mongoose.model("Assignment", assignmentSchema);

