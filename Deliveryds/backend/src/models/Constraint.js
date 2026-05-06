import mongoose from "mongoose";

const constraintSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true },
    value: { type: Number, required: true }
  },
  { timestamps: true }
);

export const Constraint = mongoose.model("Constraint", constraintSchema);

