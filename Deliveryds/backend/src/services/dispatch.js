import { Agent } from "../models/Agent.js";
import { Assignment } from "../models/Assignment.js";
import { Constraint } from "../models/Constraint.js";
import { EnvironmentEdge } from "../models/EnvironmentEdge.js";
import { Order } from "../models/Order.js";
import { buildGraph, shortestPathMinutes } from "./graph.js";

const priorityBonus = {
  high: 12,
  normal: 5,
  low: 0
};

function variance(values) {
  if (values.length === 0) return 0;
  const mean = values.reduce((sum, value) => sum + value, 0) / values.length;
  return values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / values.length;
}

function scoreAgent({ agent, order, travelMinutes, maxActiveOrders }) {
  const deliveryMinutes = travelMinutes + order.prepTimeMinutes;
  const slaRiskPenalty = Math.max(0, deliveryMinutes - order.slaMinutes) * 3;
  const workloadPenalty = agent.cumulativeAssignments * 1.8 + agent.activeOrders.length * 8;
  const capacityPenalty = agent.activeOrders.length >= maxActiveOrders ? Number.POSITIVE_INFINITY : 0;
  const ratingBonus = agent.rating * 1.5;

  const score =
    deliveryMinutes +
    slaRiskPenalty +
    workloadPenalty +
    capacityPenalty -
    priorityBonus[order.priority] -
    ratingBonus;

  return {
    score,
    deliveryMinutes,
    reason: `travel ${travelMinutes.toFixed(1)} + prep ${order.prepTimeMinutes}, priority ${order.priority}, rating ${agent.rating}`
  };
}

export async function runDispatchSimulation() {
  await Assignment.deleteMany({});

  await Agent.updateMany({}, { $set: { activeOrders: [], cumulativeAssignments: 0 } });
  await Order.updateMany({}, { $set: { state: "PENDING" } });

  const [agents, orders, edges, constraints] = await Promise.all([
    Agent.find().lean(),
    Order.find().sort({ timestamp: 1 }).lean(),
    EnvironmentEdge.find().lean(),
    Constraint.find().lean()
  ]);

  const constraintMap = Object.fromEntries(constraints.map((item) => [item.key, item.value]));
  const maxActiveOrders = constraintMap.max_active_orders_per_agent ?? 2;
  const graph = buildGraph(edges);
  const mutableAgents = agents.map((agent) => ({ ...agent, activeOrders: [], cumulativeAssignments: 0 }));
  const assignments = [];

  const sortedOrders = [...orders].sort((a, b) => {
    const priorityRank = { high: 0, normal: 1, low: 2 };
    return priorityRank[a.priority] - priorityRank[b.priority] || a.timestamp - b.timestamp;
  });

  for (const order of sortedOrders) {
    const candidates = mutableAgents
      .map((agent) => {
        const travelMinutes = shortestPathMinutes(graph, agent.currentLocation, order.location);
        if (!Number.isFinite(travelMinutes) || agent.activeOrders.length >= maxActiveOrders) return null;
        return {
          agent,
          travelMinutes,
          ...scoreAgent({ agent, order, travelMinutes, maxActiveOrders })
        };
      })
      .filter(Boolean)
      .sort((a, b) => a.score - b.score || b.agent.rating - a.agent.rating);

    if (candidates.length === 0) continue;

    const best = candidates[0];
    const deliveryMinutes = Math.ceil(best.deliveryMinutes);
    const deliveredAt = new Date(order.timestamp.getTime() + deliveryMinutes * 60_000);

    best.agent.currentLocation = order.location;
    best.agent.cumulativeAssignments += 1;

    assignments.push({
      orderId: order.orderId,
      agentId: best.agent.agentId,
      priority: order.priority,
      assignedAt: order.timestamp,
      deliveredAt,
      travelMinutes: Number(best.travelMinutes.toFixed(2)),
      deliveryMinutes,
      slaMinutes: order.slaMinutes,
      slaBreached: deliveryMinutes > order.slaMinutes,
      score: Number(best.score.toFixed(2)),
      reason: best.reason
    });
  }

  if (assignments.length > 0) {
    await Assignment.insertMany(assignments);
  }

  for (const agent of mutableAgents) {
    await Agent.updateOne(
      { agentId: agent.agentId },
      {
        $set: {
          currentLocation: agent.currentLocation,
          activeOrders: [],
          cumulativeAssignments: agent.cumulativeAssignments
        }
      }
    );
  }

  await Order.updateMany(
    { orderId: { $in: assignments.map((assignment) => assignment.orderId) } },
    { $set: { state: "DELIVERED" } }
  );

  const deliveryTimes = assignments.map((assignment) => assignment.deliveryMinutes);
  const breaches = assignments.filter((assignment) => assignment.slaBreached);
  const highPriority = assignments.filter((assignment) => assignment.priority === "high");
  const loads = mutableAgents.map((agent) => agent.cumulativeAssignments);

  return {
    totalOrders: orders.length,
    assignedOrders: assignments.length,
    averageDeliveryMinutes:
      deliveryTimes.length === 0 ? 0 : Number((deliveryTimes.reduce((sum, value) => sum + value, 0) / deliveryTimes.length).toFixed(2)),
    slaBreachRate: assignments.length === 0 ? 0 : Number((breaches.length / assignments.length).toFixed(3)),
    highPriorityBreachRate:
      highPriority.length === 0 ? 0 : Number((highPriority.filter((item) => item.slaBreached).length / highPriority.length).toFixed(3)),
    loadVariance: Number(variance(loads).toFixed(3)),
    maxAgentLoad: Math.max(...loads),
    minAgentLoad: Math.min(...loads)
  };
}

