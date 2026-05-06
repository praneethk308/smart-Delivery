const keyOf = (location) => `${location.x},${location.y}`;

export function buildGraph(edges) {
  const graph = new Map();

  for (const edge of edges) {
    const fromKey = keyOf(edge.from);
    const toKey = keyOf(edge.to);
    const cost = edge.distanceMinutes * edge.delayMultiplier;

    if (!graph.has(fromKey)) graph.set(fromKey, []);
    if (!graph.has(toKey)) graph.set(toKey, []);

    graph.get(fromKey).push({ node: toKey, cost });
    graph.get(toKey).push({ node: fromKey, cost });
  }

  return graph;
}

export function shortestPathMinutes(graph, start, end) {
  const startKey = keyOf(start);
  const endKey = keyOf(end);

  if (startKey === endKey) return 0;
  if (!graph.has(startKey) || !graph.has(endKey)) return Number.POSITIVE_INFINITY;

  const distances = new Map([[startKey, 0]]);
  const visited = new Set();

  while (visited.size < graph.size) {
    let current = null;
    let currentDistance = Number.POSITIVE_INFINITY;

    for (const [node, distance] of distances.entries()) {
      if (!visited.has(node) && distance < currentDistance) {
        current = node;
        currentDistance = distance;
      }
    }

    if (current === null) break;
    if (current === endKey) return currentDistance;

    visited.add(current);

    for (const neighbor of graph.get(current) ?? []) {
      const nextDistance = currentDistance + neighbor.cost;
      if (nextDistance < (distances.get(neighbor.node) ?? Number.POSITIVE_INFINITY)) {
        distances.set(neighbor.node, nextDistance);
      }
    }
  }

  return Number.POSITIVE_INFINITY;
}

