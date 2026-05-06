import express from "express";
import { Agent } from "../models/Agent.js";
import { Assignment } from "../models/Assignment.js";
import { Constraint } from "../models/Constraint.js";
import { EnvironmentEdge } from "../models/EnvironmentEdge.js";
import { Order } from "../models/Order.js";
import { runDispatchSimulation } from "../services/dispatch.js";

export const apiRouter = express.Router();

apiRouter.get("/health", (req, res) => {
  res.json({ ok: true, service: "deliveryds-backend" });
});

apiRouter.get("/summary", async (req, res, next) => {
  try {
    const [orders, agents, assignments, environmentEdges, constraints] = await Promise.all([
      Order.countDocuments(),
      Agent.countDocuments(),
      Assignment.countDocuments(),
      EnvironmentEdge.countDocuments(),
      Constraint.countDocuments()
    ]);

    res.json({ orders, agents, assignments, environmentEdges, constraints });
  } catch (error) {
    next(error);
  }
});

apiRouter.get("/database", async (req, res, next) => {
  try {
    const [orders, agents, assignments, environmentEdges, constraints] = await Promise.all([
      Order.find().sort({ timestamp: 1 }).limit(6).lean(),
      Agent.find().sort({ agentId: 1 }).limit(6).lean(),
      Assignment.find().sort({ assignedAt: 1 }).limit(6).lean(),
      EnvironmentEdge.find().limit(6).lean(),
      Constraint.find().sort({ key: 1 }).lean()
    ]);

    res.json({
      database: "deliveryds",
      collections: [
        { name: "orders", count: await Order.countDocuments(), sample: orders },
        { name: "agents", count: await Agent.countDocuments(), sample: agents },
        { name: "assignments", count: await Assignment.countDocuments(), sample: assignments },
        { name: "environmentedges", count: await EnvironmentEdge.countDocuments(), sample: environmentEdges },
        { name: "constraints", count: await Constraint.countDocuments(), sample: constraints }
      ]
    });
  } catch (error) {
    next(error);
  }
});

apiRouter.get("/orders", async (req, res, next) => {
  try {
    res.json(await Order.find().sort({ timestamp: 1 }).limit(150));
  } catch (error) {
    next(error);
  }
});

apiRouter.get("/agents", async (req, res, next) => {
  try {
    res.json(await Agent.find().sort({ agentId: 1 }));
  } catch (error) {
    next(error);
  }
});

apiRouter.get("/assignments", async (req, res, next) => {
  try {
    res.json(await Assignment.find().sort({ assignedAt: 1 }));
  } catch (error) {
    next(error);
  }
});

apiRouter.post("/simulate", async (req, res, next) => {
  try {
    const metrics = await runDispatchSimulation();
    res.json(metrics);
  } catch (error) {
    next(error);
  }
});
