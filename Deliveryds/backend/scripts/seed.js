import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { connectDb } from "../src/config/db.js";
import { Agent } from "../src/models/Agent.js";
import { Constraint } from "../src/models/Constraint.js";
import { EnvironmentEdge } from "../src/models/EnvironmentEdge.js";
import { Order } from "../src/models/Order.js";
import { readCsv } from "../src/utils/csv.js";
import mongoose from "mongoose";

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rawDir = path.resolve(__dirname, "../data/raw");

await connectDb(process.env.MONGODB_URI ?? "mongodb://127.0.0.1:27017/deliveryds");

const [agentRows, orderRows, edgeRows, constraintRows] = await Promise.all([
  readCsv(path.join(rawDir, "agents.csv")),
  readCsv(path.join(rawDir, "orders.csv")),
  readCsv(path.join(rawDir, "environment_edges.csv")),
  readCsv(path.join(rawDir, "constraints.csv"))
]);

await Promise.all([
  Agent.deleteMany({}),
  Order.deleteMany({}),
  EnvironmentEdge.deleteMany({}),
  Constraint.deleteMany({})
]);

await Agent.insertMany(
  agentRows.map((row) => ({
    agentId: row.agent_id,
    currentLocation: { x: Number(row.current_x), y: Number(row.current_y) },
    rating: Number(row.rating),
    activeOrders: [],
    cumulativeAssignments: 0
  }))
);

await Order.insertMany(
  orderRows.map((row) => ({
    orderId: row.order_id,
    timestamp: new Date(row.timestamp),
    location: { x: Number(row.location_x), y: Number(row.location_y) },
    prepTimeMinutes: Number(row.prep_time_minutes),
    priority: row.priority,
    slaMinutes: Number(row.sla_minutes),
    state: "PENDING"
  }))
);

await EnvironmentEdge.insertMany(
  edgeRows.map((row) => ({
    from: { x: Number(row.from_x), y: Number(row.from_y) },
    to: { x: Number(row.to_x), y: Number(row.to_y) },
    distanceMinutes: Number(row.distance_minutes),
    delayMultiplier: Number(row.delay_multiplier)
  }))
);

await Constraint.insertMany(
  constraintRows.map((row) => ({
    key: row.constraint,
    value: Number(row.value)
  }))
);

console.log(`Seeded ${agentRows.length} agents, ${orderRows.length} orders, ${edgeRows.length} edges.`);
await mongoose.disconnect();

