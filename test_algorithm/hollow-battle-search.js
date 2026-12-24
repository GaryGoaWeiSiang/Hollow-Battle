
/*
 * HOLLOW BATTLE
 * Exploration State and A* Search Engine
 *
 * This module handles exploration pathfinding only.
 * It is independent of the game GUI.
 */

// ========================================
// 1. STATE REPRESENTATION
// ========================================

function createState(x, y) {
    return { x, y };
}

function positionKey(position) {
    return `${position.x},${position.y}`;
}

// ========================================
// 2. MAP AND MOVEMENT RULES
// ========================================

const DIRECTIONS = [
    { action: "up", dx: 0, dy: -1 },
    { action: "down", dx: 0, dy: 1 },
    { action: "left", dx: -1, dy: 0 },
    { action: "right", dx: 1, dy: 0 }
];

function isInsideMap(position, map) {
    return (
        position.x >= 0 &&
        position.x < map.width &&
        position.y >= 0 &&
        position.y < map.height
    );
}

function isWalkable(position, map) {
    return (
        isInsideMap(position, map) &&
        !map.blocked.has(positionKey(position))
    );
}

function getTileCost(position, map) {
    return map.costs[positionKey(position)] ?? 1;
}

// ========================================
// 3. LEGAL MOVE GENERATOR
// ========================================

function getLegalMoves(state, map) {
    const moves = [];

    for (const direction of DIRECTIONS) {
        const destination = {
            x: state.x + direction.dx,
            y: state.y + direction.dy
        };

        if (isWalkable(destination, map)) {
            moves.push({
                action: direction.action,
                to: destination,
                cost: getTileCost(destination, map)
            });
        }
    }

    return moves;
}

// ========================================
// 4. STATE TRANSITION
// ========================================

function transition(state, action, map) {
    const legalMove = getLegalMoves(state, map)
        .find(move => move.action === action);

    if (!legalMove) {
        throw new Error(`Illegal move: ${action}`);
    }

    return createState(
        legalMove.to.x,
        legalMove.to.y
    );
}

// ========================================
// 5. TERMINAL STATE DETECTION
// ========================================

function isTerminal(state, goal) {
    return (
        state.x === goal.x &&
        state.y === goal.y
    );
}

// ========================================
// 6. A* HEURISTIC
// ========================================

function manhattanDistance(position, goal) {
    return (
        Math.abs(goal.x - position.x) +
        Math.abs(goal.y - position.y)
    );
}

function getMinimumTileCost(map) {
    const costs = [];

    for (let y = 0; y < map.height; y++) {
        for (let x = 0; x < map.width; x++) {
            const position = createState(x, y);

            if (isWalkable(position, map)) {
                costs.push(getTileCost(position, map));
            }
        }
    }

    return costs.length > 0 ? Math.min(...costs) : 0;
}

// ========================================
// 7. A* SEARCH ALGORITHM
// ========================================

function aStarSearch(map, start, goal) {
    if (!isWalkable(start, map) || !isWalkable(goal, map)) {
        throw new Error("Start or goal is not accessible.");
    }

    const minimumCost = getMinimumTileCost(map);

    function heuristic(position) {
        return manhattanDistance(position, goal) * minimumCost;
    }

    const openList = [{
        position: start,
        g: 0,
        h: heuristic(start),
        f: heuristic(start)
    }];

    const bestG = new Map();
    const cameFrom = new Map();
    const closed = new Set();

    bestG.set(positionKey(start), 0);

    let visitedNodes = 0;

    while (openList.length > 0) {

        // Deterministic tie-breaking:
        // 1. Lowest f
        // 2. Lowest h
        // 3. Lowest y
        // 4. Lowest x

        openList.sort((a, b) =>
            a.f - b.f ||
            a.h - b.h ||
            a.position.y - b.position.y ||
            a.position.x - b.position.x
        );

        const current = openList.shift();
        const currentKey = positionKey(current.position);

        // Ignore outdated search entries.
        if (current.g !== bestG.get(currentKey)) {
            continue;
        }

        if (closed.has(currentKey)) {
            continue;
        }

        visitedNodes++;

        // Stop when the goal is removed from the open list.
        if (isTerminal(current.position, goal)) {
            const path = [];
            let key = currentKey;

            while (key !== undefined) {
                const [x, y] = key.split(",").map(Number);
                path.unshift(createState(x, y));
                key = cameFrom.get(key);
            }

            return {
                path,
                totalCost: current.g,
                visitedNodes
            };
        }

        closed.add(currentKey);

        const legalMoves = getLegalMoves(current.position, map);

        for (const move of legalMoves) {
            const next = move.to;
            const nextKey = positionKey(next);

            if (closed.has(nextKey)) {
                continue;
            }

            const newG = current.g + move.cost;

            if (
                !bestG.has(nextKey) ||
                newG < bestG.get(nextKey)
            ) {
                bestG.set(nextKey, newG);
                cameFrom.set(nextKey, currentKey);

                const h = heuristic(next);

                openList.push({
                    position: next,
                    g: newG,
                    h,
                    f: newG + h
                });
            }
        }
    }

    // No route exists.
    return {
        path: null,
        totalCost: Infinity,
        visitedNodes
    };
}

// ========================================
// 8. EXPORT FUNCTIONS
// ========================================

module.exports = {
    createState,
    getLegalMoves,
    transition,
    isTerminal,
    aStarSearch
};
