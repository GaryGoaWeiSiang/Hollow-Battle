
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

    // No blocked tiles in this example.
    blocked: new Set(),

    // Entering the hazardous tile costs 5.
    costs: {
        "2,0": 5
    }
};

// ========================================
// TEST 1: PAPER EXAMPLE
// ========================================

test("A* finds a lowest-cost route to the goal", () => {
    const start = createState(0, 0);
    const goal = createState(3, 2);

    const result = aStarSearch(
        paperMap,
        start,
        goal
    );

    assert.ok(result.path !== null);
    assert.equal(result.totalCost, 5);
    assert.deepEqual(result.path[0], start);
    assert.deepEqual(result.path.at(-1), goal);

    assert.ok(result.visitedNodes > 0);

    console.log("Paper example:", result);
});

// ========================================
// TEST 2: BLOCKED MOVE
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
// TEST 3: OUT-OF-BOUNDS MOVE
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
// TEST 4: VALID STATE TRANSITION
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
// TEST 5: TERMINAL STATE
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
