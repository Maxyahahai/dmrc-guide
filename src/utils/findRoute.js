import { lines } from "../data/stations";

// Changing lines "costs" as much as 5 stops, so we prefer fewer interchanges
const CHANGE_PENALTY = 5;

function buildGraph() {
  const graph = {}; // "Station|line" -> [{ key, cost }]
  const byStation = {}; // "Station" -> ["Station|line", ...]

  const connect = (a, b, cost) => graph[a].push({ key: b, cost });

  for (const [lineId, line] of Object.entries(lines)) {
    line.stations.forEach((name, i) => {
      const key = `${name}|${lineId}`;
      graph[key] = graph[key] || [];
      (byStation[name] = byStation[name] || []).push(key);

      if (i > 0) {
        const prev = `${line.stations[i - 1]}|${lineId}`;
        connect(key, prev, 1);
        connect(prev, key, 1);
      }
    });
  }

  // Stations that exist on 2+ lines are interchanges
  for (const keys of Object.values(byStation)) {
    for (const a of keys) {
      for (const b of keys) {
        if (a !== b) connect(a, b, CHANGE_PENALTY);
      }
    }
  }

  return { graph, byStation };
}

const { graph, byStation } = buildGraph();

export function findRoute(from, to) {
  if (!byStation[from] || !byStation[to] || from === to) return null;

  // Dijkstra (plain version, fine for ~250 stations)
  const dist = {};
  const prev = {};
  const done = new Set();
  byStation[from].forEach((k) => (dist[k] = 0));

  let endKey = null;
  while (true) {
    let current = null;
    for (const k in dist) {
      if (!done.has(k) && (current === null || dist[k] < dist[current])) current = k;
    }
    if (current === null) return null; // no route
    if (current.split("|")[0] === to) {
      endKey = current;
      break;
    }
    done.add(current);
    for (const { key, cost } of graph[current]) {
      const d = dist[current] + cost;
      if (dist[key] === undefined || d < dist[key]) {
        dist[key] = d;
        prev[key] = current;
      }
    }
  }

  // Rebuild the path
  const path = [];
  for (let k = endKey; k; k = prev[k]) path.unshift(k);

  // Turn the path into legs: one leg = one ride on one line
  const legs = [];
  for (const key of path) {
    const [station, lineId] = key.split("|");
    const last = legs[legs.length - 1];
    if (last && last.lineId === lineId) {
      last.to = station;
    } else {
      legs.push({ lineId, from: station, to: station });
    }
  }

  // Add direction + stop count to each leg
  return legs.map((leg) => {
    const line = lines[leg.lineId];
    const i = line.stations.indexOf(leg.from);
    const j = line.stations.indexOf(leg.to);
    return {
      ...leg,
      lineName: line.name,
      color: line.color,
      direction: j > i ? line.directions.forward : line.directions.backward,
      stops: Math.abs(j - i),
    };
  });
}