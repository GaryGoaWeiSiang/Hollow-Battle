
const test = require("node:test");
const assert = require("node:assert/strict");

const {
    createState,
    getLegalMoves,
    transition,
    isTerminal,
    aStarSearch
} = require("./hollow-battle-search");

// ========================================
// TEST MAP
// ========================================

const paperMap = {
    width: 4,
    height: 3,

    blocked: new Set(),

    // Weighted movement costs:
    // Enemy = 3
    // Hazard = 5
    // Other traversable tiles = 1
    costs: {
        "1,0": 3, // Enemy
        "2,0": 5  // Hazard
    }
};

// ========================================
// TEST 1: PAPER EXAMPLE
// ========================================

test("A* finds a lowest-cost route using weighted tile costs", () => {
    const start = createState(0, 0);
    const goal = createState(3, 2);

    const result = aStarSearch(
        paperMap,
        start,
        goal
    );

    assert.ok(result.path !== null);

    // The optimal route avoids the enemy and hazard tiles.
    assert.equal(result.totalCost, 5);

    assert.deepEqual(result.path[0], start);
    assert.deepEqual(result.path.at(-1), goal);

    assert.ok(result.visitedNodes > 0);

    // Confirm the route avoids the costly tiles.
    const pathKeys = result.path.map(position =>
        `${position.x},${position.y}`
    );

    assert.equal(pathKeys.includes("1,0"), false);
    assert.equal(pathKeys.includes("2,0"), false);

    console.log("Paper example:", result);
});

// ========================================
// TEST 2: WEIGHTED TILE COSTS
// ========================================

test("Different tile types return their assigned movement costs", () => {
    const start = createState(0, 0);

    const moves = getLegalMoves(start, paperMap);

    // Moving right enters an enemy tile.
    const enemyMove = moves.find(
        move => move.action === "right"
    );

    assert.equal(enemyMove.cost, 3);

    // Moving down enters normal terrain.
    const normalMove = moves.find(
        move => move.action === "down"
    );

    assert.equal(normalMove.cost, 1);

    // Moving right from the enemy tile enters a hazard.
    const enemyPosition = createState(1, 0);

    const enemyMoves = getLegalMoves(
        enemyPosition,
        paperMap
    );

    const hazardMove = enemyMoves.find(
        move => move.action === "right"
    );

    assert.equal(hazardMove.cost, 5);
});

// ========================================
// TEST 3: BLOCKED MOVE
// ========================================

test("Player cannot move into a blocked tile", () => {
    const map = {
        width: 5,
        height: 5,
        blocked: new Set(["2,1"]),
        costs: {}
    };

    const player = createState(2, 2);

    const moves = getLegalMoves(player, map);

    // Up is blocked.
    assert.equal(
        moves.some(move => move.action === "up"),
        false
    );

    // Down is legal.
    assert.equal(
        moves.some(move => move.action === "down"),
        true
    );
});

// ========================================
// TEST 4: OUT-OF-BOUNDS MOVE
// ========================================

test("Player cannot move outside map boundaries", () => {
    const map = {
        width: 5,
        height: 5,
        blocked: new Set(),
        costs: {}
    };

    const player = createState(0, 2);

    assert.throws(
        () => transition(player, "left", map),
        /Illegal move/
    );
});

// ========================================
// TEST 5: VALID STATE TRANSITION
// ========================================

test("A legal movement updates the player position", () => {
    const map = {
        width: 5,
        height: 5,
        blocked: new Set(),
        costs: {}
    };

    const player = createState(2, 2);

    const nextState = transition(
        player,
        "down",
        map
    );

    assert.deepEqual(nextState, { x: 2, y: 3 });
});

// ========================================
// TEST 6: TERMINAL STATE
// ========================================

test("Search recognizes when the goal is reached", () => {
    const goal = createState(3, 2);

    assert.equal(
        isTerminal(createState(3, 2), goal),
        true
    );

    assert.equal(
        isTerminal(createState(2, 2), goal),
        false
    );
});
