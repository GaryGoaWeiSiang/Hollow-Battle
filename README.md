# Hollow Battle
## Rules, State Representation and A* Search Engine

## 1. Project Overview

Hollow Battle is a single-player survival RPG set in a futuristic fantasy post-apocalyptic world. Players explore a ruined world, collect resources and Hollow Energy, recruit survivors, fight monsters from another dimension, and reconstruct settlements to help restore civilisation.

This document describes the approved game rules and the implementation of the exploration pathfinding system using the A* Search algorithm.

The search engine is developed independently of the graphical user interface (GUI), allowing its functionality to be tested separately.

---

## 2. Game Rules

### 2.1 Exploration

- Players explore the game world in real time.
- Players can move between accessible locations.
- Players can collect resources and Hollow Energy.
- Players can discover and recruit survivors.
- Players can discover abandoned settlements and reconstruction opportunities.
- Previously discovered safe settlements can be revisited.
- Certain areas may require specific progression or upgrades before they become accessible.

### 2.2 Combat

Combat follows a turn-based system.

Players can perform the following actions:

| Action | Description |
|---|---|
| Attack | Deals damage to an enemy. |
| Defend | Reduces incoming damage. |
| Escape | Attempts to leave the encounter. |
| Survivor Assistance | Activates available survivor abilities. |

**Combat turn order:**

1. The player selects and performs an action.
2. The player may activate available survivor abilities.
3. Multiple survivors can assist during the same turn.
4. Each survivor has an individual cooldown.
5. Monsters perform their actions after the player and survivor assistance.
6. The game checks whether the encounter has ended.
7. If the encounter continues, the next player turn begins.

**Escape rules:**

- Escape success is determined probabilistically using player and monster attributes.
- If escape succeeds, the player and the selected survivor team leave the encounter.
- If escape fails, combat continues and monsters perform their actions.

### 2.3 Survivor System

Players can select up to three survivors before entering combat.

| Survivor | Ability |
|---|---|
| Warrior | Increases damage dealt to enemies. |
| Engineer | Improves player attributes. |
| Medic | Heals the player and provides one revival per encounter. |
| Thief | Weakens enemies through debuffs. |
| Scavenger | Improves the chance of obtaining valuable drops. |

Additional survivor rules:

- Multiple available survivors may assist during the same turn.
- Each survivor has an individual ability cooldown.
- Survivors whose abilities are on cooldown cannot assist.
- Survivor abilities resolve before monsters perform their actions.
- The Medic's revival ability can only be used once per encounter.

### 2.4 Monster Behaviour

Monsters are divided into three categories:

| Category | Behaviour |
|---|---|
| Offensive | Focuses on attacking the player. |
| Defensive | Uses defensive actions to reduce incoming damage. |
| Support | Heals or strengthens other monsters. |

Monsters may also demonstrate limited intelligent behaviour:

- Offensive monsters may use stronger attacks when the player's HP is low.
- Defensive monsters may defend when their own HP is low.
- Support monsters prioritise weakened allies.
- Elite monsters may disrupt survivor assistance.

### 2.5 Victory and Defeat Conditions

**Victory:**
- All monsters in the encounter must be defeated.
- Pending rewards are granted after the entire encounter ends in victory.
- Rewards may include experience points and resources.
- Scavenger bonuses are applied where applicable.
- The player can continue exploring.

**Defeat:**
- The player loses when HP reaches zero without an available Medic revival.
- If the player reaches zero HP again after revival, the encounter ends in defeat.
- The player returns to the last safe settlement.
- Previously collected resources, recruited survivors and completed upgrades are retained.
- All pending rewards from the encounter are forfeited.

**Escape:**
- Successful escape ends the encounter.
- The player and selected survivor team escape together.
- Previously collected resources are retained.
- Pending encounter rewards are forfeited.

### 2.6 Hollow Energy and World Corruption

Hollow Energy is a special resource used for equipment upgrades, technology development and settlement reconstruction.

Collecting Hollow Energy increases the global corruption level.

| Corruption Level | World Condition |
|---|---|
| 0–30% | Low corruption; normal monsters. |
| 31–60% | Moderate corruption; monsters have improved attributes. |
| 61–85% | High corruption; stronger monster variants appear. |
| 86–100% | Critical corruption; elite encounters become more likely. |

Settlement reconstruction reduces global corruption.

- More expensive reconstruction projects generally provide greater corruption reduction.
- Reconstructing settlements can provide safe locations, healing facilities, equipment and technologies.
- Reconstruction remains possible even when corruption reaches 100%.
- Spending Hollow Energy on ordinary equipment or technology upgrades does not automatically reduce corruption.

---

## 3. State Representation

The game uses a state-based representation to describe the current condition of Hollow Battle.

The overall game state contains the following components:

| Component | Description |
|---|---|
| Player | Position, health points, experience and attributes. |
| Inventory | Collected resources and Hollow Energy. |
| Survivors | Recruited survivors, roles, abilities and cooldowns. |
| World Corruption | Current global corruption percentage. |
| Settlements | Discovered settlements, facilities and reconstruction progress. |
| Monsters | Monster positions, health points and categories. |
| Battle | Current encounter, selected survivors and pending rewards. |
| Progression | Discovered locations, unlocked areas and completed objectives. |

### 3.1 A* Search State

For exploration pathfinding, a simplified state representation is used:

`State = (x, y)`

Where:

- `x` represents the horizontal map position.
- `y` represents the vertical map position.

For example, `(0,0)` represents the starting position, while `(3,2)` represents the destination.

This simplified representation allows A* to focus on finding a route between two locations.

If future exploration rules introduce keys or progression-dependent access, additional information such as inventory or unlock status can be included in the search state.

---

## 4. Legal Move Generator

The move generator identifies all possible movements from the player's current position.

Hollow Battle supports four-directional movement:

| Action | Coordinate Change |
|---|---|
| Up | `(x, y - 1)` |
| Down | `(x, y + 1)` |
| Left | `(x - 1, y)` |
| Right | `(x + 1, y)` |

A movement is legal only when:

1. The destination is within the map boundaries.
2. The destination is not blocked.
3. The destination is accessible according to the player's current progression.

Illegal movements are rejected and cannot produce a new state.

---

## 5. State Transition

The transition function updates the player's position after a legal movement.

The transition is represented as:

`S' = T(S, a)`

Where:

- `S` represents the current state.
- `a` represents the selected movement action.
- `T` represents the transition function.
- `S'` represents the resulting state.

**Example:**

| Property | Value |
|---|---|
| Current state | `(1,1)` |
| Action | Move right |
| New state | `(2,1)` |

The transition is valid only when the destination is accessible.

The movement cost is also added to the accumulated path cost during A* search.

---

## 6. Terminal State Detection

The terminal test determines whether the search has reached its objective.

For exploration pathfinding, the goal test is:

`Current Position = Destination Position`

There are two possible outcomes:

- **Success:** The current position matches the destination.
- **Failure:** No valid route can be found because the search's Open List becomes empty.

When the goal is reached, A* reconstructs and returns the path from the starting position to the destination.

---

## 7. Algorithm Selection: A* Search

A* Search is selected for Hollow Battle's exploration pathfinding system.

The algorithm is suitable because the exploration environment contains different locations, blocked areas and potentially hazardous areas with different movement costs.

A* evaluates possible routes using:

`f(n) = g(n) + h(n)`

Where:

- `f(n)` is the estimated total path cost.
- `g(n)` is the actual cost from the starting position to node `n`.
- `h(n)` is the estimated cost from node `n` to the goal.

### 7.1 Heuristic Function

The Manhattan distance heuristic is used because the player can only move up, down, left and right.

`h(n) = |x_goal - x_current| + |y_goal - y_current|`

The heuristic estimates the minimum number of horizontal and vertical movements needed to reach the destination.

To account for movement costs, the implementation multiplies the Manhattan distance by the minimum accessible tile cost.

This ensures that the heuristic does not overestimate the remaining path cost when all tile costs are non-negative.

### 7.2 Deterministic Tie-Breaking

When multiple nodes have the same `f(n)` value, the search uses the following tie-breaking order:

1. Lowest `f(n)`.
2. Lowest `h(n)`.
3. Lowest `y` coordinate.
4. Lowest `x` coordinate.

This ensures that the algorithm produces consistent search decisions when multiple nodes have equal evaluation values.

---

## 8. A* Search Process

The A* algorithm follows these steps:

1. Insert the starting position into the Open List.
2. Select the node with the lowest `f(n)` value.
3. Remove the selected node from the Open List.
4. Count the selected node as visited.
5. Check whether the selected node is the destination.
6. If it is the destination, reconstruct and return the path.
7. Otherwise, generate all legal neighbouring positions.
8. Calculate the movement cost and estimated total cost for each neighbour.
9. Update the Open List when a better route is discovered.
10. Repeat until the destination is reached or no more nodes are available.

### 8.1 Stopping Conditions

A* terminates under two conditions:

| Condition | Outcome |
|---|---|
| Destination is selected from the Open List | Search succeeds and returns the lowest-cost path. |
| Open List becomes empty | Search fails because no accessible route exists. |

The destination is checked when it is selected from the Open List rather than when it is first discovered. This ensures that the lowest-cost route has been established before the algorithm terminates.

### 8.2 Visited-Node Count

The implementation records the number of nodes removed from the Open List and processed by the algorithm.

This count includes the destination node when the search succeeds.

The visited-node count can be used to evaluate the search process and compare different pathfinding approaches.

---

## 9. Worked Example

Consider a small exploration map.

```text
S   1   H   1
1   1   1   1
1   1   1   G
```

**Map information:**

- Starting position: `(0,0)`
- Destination: `(3,2)`
- Hazardous tile: `(2,0)`
- Normal tile cost: 1
- Hazardous tile cost: 5

### 9.1 Search Calculation

The selected path can be represented using the following values:

| Position | g(n) | h(n) | f(n) |
|---|---:|---:|---:|
| `(0,0)` | 0 | 5 | 5 |
| `(0,1)` | 1 | 4 | 5 |
| `(1,1)` | 2 | 3 | 5 |
| `(2,1)` | 3 | 2 | 5 |
| `(3,1)` | 4 | 1 | 5 |
| `(3,2)` | 5 | 0 | 5 |

### 9.2 Resulting Path

```text
(0,0)
  |
(0,1)
  |
(1,1)
  |
(2,1)
  |
(3,1)
  |
(3,2)
```

The total movement cost is:

`1 + 1 + 1 + 1 + 1 = 5`

The algorithm avoids the hazardous tile because entering that tile would increase the movement cost.

Therefore, A* identifies a lower-cost route to the destination.

---

## 10. Testing

The search engine is tested independently of the GUI using Node.js's built-in test runner.

The tests cover the following situations:

| Test Case | Expected Result |
|---|---|
| Paper example | A* finds a route with total cost 5. |
| Blocked movement | Movement into a blocked tile is rejected. |
| Out-of-bounds movement | Movement outside the map is rejected. |
| Valid transition | A legal movement updates the player's position. |
| Terminal detection | The algorithm recognises when the destination is reached. |

### 10.1 Running the Tests

The project contains:

```text
hollow-battle/
├── hollow-battle-search.js
└── hollow-battle-search.test.js
```

Run the automated tests using:

```bash
node --test hollow-battle-search.test.js
```

The tests should pass before the search engine is integrated into the GUI.

### 10.2 Test Results

Record the actual test results after execution:

| Test | Result |
|---|---|
| A* paper example | path: [
    { x: 0, y: 0 },
    { x: 1, y: 0 },
    { x: 1, y: 1 },
    { x: 2, y: 1 },
    { x: 3, y: 1 },
    { x: 3, y: 2 }
  ],
  totalCost: 5,
  visitedNodes: 6 
  ✔ A* finds a lowest-cost route to the goal |
| Blocked movement | ✔ Player cannot move into a blocked tile  |
| Out-of-bounds movement | ✔ Player cannot move outside map boundaries |
| Valid state transition | ✔ A legal movement updates the player position |
| Terminal detection | ✔ Search recognizes when the goal is reached |

---

## 11. Limitations and Future Improvements

The current implementation focuses on basic exploration pathfinding.

Its assumptions and limitations include:

- The map remains unchanged during an individual search.
- Movement is restricted to four directions.
- Each accessible tile has a positive movement cost.
- The current search state only represents the player's position.
- The search engine does not control combat or monster behaviour.

Future improvements may include:

- Dynamic obstacles and changing map conditions.
- Locked areas requiring specific items or upgrades.
- More detailed movement costs based on environmental hazards.
- Integration with the player's exploration interface.
- Recalculating paths when the environment changes.

---

## 12. Conclusion

The Hollow Battle exploration system uses a state-based representation and A* Search to support pathfinding.

The implementation includes a legal move generator, state transition function, terminal-state detection and deterministic search behaviour.

By separating the search engine from the GUI, the team can independently test and verify the movement rules and pathfinding functionality before integrating them into the complete game.

A* is appropriate for this single-player exploration task because it considers both the actual movement cost and the estimated distance to the destination, allowing it to identify a lowest-cost route under the defined movement rules.