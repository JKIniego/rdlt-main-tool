import { findSiblings } from "../../well-handledness/src/Siblings.js";
import { findCycles } from "../../well-handledness/src/Cycles.js";
import { utils } from "./rdlt-utils.mjs";
import { generateTotalContractionPath } from "./total-contraction-path.mjs";

export function findLoopingArcs(graph) {
    if (!graph?.edges || graph.edges.length === 0) {
        return new Set();
    }

    const getVertexId = vertex => vertex?.id ?? vertex?.name ?? vertex;
    const verticesById = new Map();

    const getCycleVertex = vertex => {
        const id = String(getVertexId(vertex));
        if (!verticesById.has(id)) {
            verticesById.set(id, { id, name: id, _name: id });
        }
        return verticesById.get(id);
    };

    const cycleArcs = graph.edges.map(edge => ({
        start: getCycleVertex(edge.from),
        end: getCycleVertex(edge.to)
    }));

    const detectedCycles = findCycles(cycleArcs);
    console.log("Cycles:", detectedCycles);

    // Looping arcs: for each cycle, the last arc in the cycle is the
    // one that closes the loop back to an earlier vertex, so it is
    // treated as the looping arc. These keys ("from->to") are used to
    // exclude such arcs from Esplit, per Definition 18 ("OR- and
    // AND-splits that do not have a looping arc").
    const loopingArcs = new Set();

    for (const cycle of detectedCycles) {
        if (!Array.isArray(cycle) || cycle.length === 0) continue;

        const first = String(getVertexId(cycle[0]));
        const last = String(getVertexId(cycle[cycle.length - 1]));
        loopingArcs.add(`${last}->${first}`);
    }

    return loopingArcs;
}

export function determineKmax(graph, model) {
    let source = null;
    try {
        ({ source } = utils.getSourceAndSinkVertices(graph));
    } catch (error) {
        console.warn("Unable to determine source vertex for kmax check.", error);
        return 0;
    }

    const originalArcs = model?.arcs || [];
    const originalComponents = model?.components || [];

    if (!source || originalComponents.length === 0) {
        return 0;
    }

    const { P_Total } = generateTotalContractionPath({
        vertices: originalComponents,
        arcs: originalArcs,
        source
    });

    console.log("P_Total:", P_Total);

    const reachedVertices = new Set(P_Total.map(String));
    return originalArcs.filter(arc =>
        String(arc.fromVertexUID) === String(source.id) &&
        reachedVertices.has(String(arc.toVertexUID))
    ).length;
}

export function buildSplitJoinPairs(graph) {
    if (!graph || !graph.vertices || !graph.edges) {
        return {
            siblingPaths: new Map(),
            allDisjointPaths: []
        };
    }

    const getVertexId = vertex => vertex?.id ?? vertex?.name ?? vertex;

    const adjacency = new Map();

    for (const vertex of graph.vertices) {
        adjacency.set(vertex, new Map());
    }

    for (const edge of graph.edges) {
        const fromVertex = [...graph.vertices].find(v => getVertexId(v) === getVertexId(edge.from));
        const toVertex = [...graph.vertices].find(v => getVertexId(v) === getVertexId(edge.to));

        if (!fromVertex || !toVertex) continue;

        const neighbors = adjacency.get(fromVertex) ?? new Map();
        neighbors.set(toVertex, (neighbors.get(toVertex) ?? 0) + 1);
        adjacency.set(fromVertex, neighbors);
    }

    const splitPoints = [...graph.vertices].filter(vertex => {
        const outgoingArcs = graph.edges.filter(edge => getVertexId(edge.from) === getVertexId(vertex));
        return outgoingArcs.length > 1;
    });

    const joinPoints = [...graph.vertices].filter(vertex => {
        const incomingArcs = graph.edges.filter(edge => getVertexId(edge.to) === getVertexId(vertex));
        return incomingArcs.length > 1;
    });

    return findSiblings(adjacency, new Set(splitPoints), new Set(joinPoints));
}

export function getKmaxJoinTypes(graph) {
    const incomingEdges = new Map();
    for (const edge of graph.edges) {
        const vertexId = String(edge.to.id);
        const edges = incomingEdges.get(vertexId) ?? [];
        edges.push(edge);
        incomingEdges.set(vertexId, edges);
    }

    const joinTypes = new Map();
    const invalidJoinIds = [];
    for (const [vertexId, edges] of incomingEdges) {
        if (edges.length < 2) continue;

        const constraints = new Set(edges.map(edge => {
            const constraint = edge.constraint ?? "";
            return ["", "ϵ", "ε"].includes(constraint)
                ? ""
                : String(constraint);
        }));

        if (constraints.size === edges.length && !constraints.has("")) {
            joinTypes.set(vertexId, "AND");
        } else if (constraints.size === 1) {
            joinTypes.set(vertexId, "OR");
        } else if (constraints.size === 2) {
            joinTypes.set(vertexId, constraints.has("") ? "MIX" : "AND");
        } else {
            invalidJoinIds.push(vertexId);
        }
    }

    return { joinTypes, invalidJoinIds };
}