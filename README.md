# Hollow Battle

**A Single-Player Survival RPG with A* Pathfinding**

## 1. Project Overview

Hollow Battle is a single-player survival RPG set in a futuristic fantasy post-apocalyptic world. Players explore dangerous environments, collect resources, recruit survivors, fight monsters and strengthen their characters to survive across multiple sectors.

The game combines grid-based exploration with turn-based combat and resource management. Players must make strategic decisions about exploration, combat actions, survivor abilities and permanent upgrades to progress through increasingly dangerous environments.

The project implements the **A* Search algorithm** to support exploration pathfinding. The algorithm calculates a route towards a destination while considering movement costs and hazardous terrain.

The game is developed using HTML, CSS and JavaScript without external libraries or frameworks.

## 2. Game Features

### 2.1 Exploration
- Grid-based exploration with keyboard and on-screen movement controls.
- Multiple sectors with different environments.
- Dynamically generated exploration events, including enemies, hazards, loot, healing supplies and Hollow Energy.
- Survivor recruitment during exploration.
- A* pathfinding to help identify routes towards destinations.

### 2.2 Turn-Based Combat
- Combat encounters against different types of monsters.
- Attack, Defend and Escape actions.
- Selectable enemy targets.
- Hollow Burst attack using Hollow Energy.
- Monster behaviour based on different enemy categories.

### 2.3 Survivor System
- Five recruitable survivor roles: Warrior, Engineer, Medic, Thief and Scavenger.
- Maximum of three active survivors during combat.
- Individual survivor abilities and cooldowns.
- Survivor health management and revival mechanics.

### 2.4 Player Progression
- Scrap and Hollow Energy collection.
- Permanent character upgrades purchased using Scrap.
- Improvements to maximum HP, attack, defence and recovery.
- Progression across multiple sectors.
- Persistent resources and recruited survivors.

### 2.5 Game Interface
- Responsive browser-based interface.
- Exploration and combat interfaces.
- Event notification modals.
- Combat result notifications.
- Saved game progress using browser local storage.

## 3. Game Rules

### 3.1 Exploration

1. The player explores the world using a grid-based map.
2. Movement is allowed in four directions: up, down, left and right.
3. The player cannot move outside of the map boundaries or through blocked tiles.
4. Different locations may contain enemies, hazards, loot, healing supplies or Hollow Energy.
5. Collecting Scrap increases the player's available resources.
6. Collecting Hollow Energy increases both the player's energy and global corruption.
7. Survivors can be discovered and recruited during exploration.
8. Reaching the sector exit allows the player to progress to the next sector.

### 3.2 Combat

Combat follows a turn-based system.

| Player Action | Description |
|---|---|
| Attack | Deals damage to the selected enemy. |
| Defend | Reduces incoming enemy damage. |
| Escape | Attempts to escape from the encounter. |
| Hollow Burst | Consumes Hollow Energy to deal additional damage. |
| Survivor Abilities | Allows available survivors to activate their special abilities. |

**Combat Turn Order**

1. The player selects a combat action.
2. The selected action is executed.
3. Available survivor abilities can be activated.
4. Survivor abilities resolve according to their individual cooldowns.
5. Remaining monsters perform their actions.
6. The game checks for victory or defeat.
7. If combat continues, the next player turn begins.

**Escape Rules**

- Escape success is determined by the game's escape calculation.
- A successful escape ends the encounter and allows the player and active survivor team to leave.
- A failed escape allows combat to continue.

### 3.3 Survivor System

Players can recruit and manage up to five survivor roles.

| Survivor | Specialisation |
|---|---|
| Warrior | Increases damage dealt to enemies. |
| Engineer | Improves player attributes through support abilities. |
| Medic | Restores health and can revive an incapacitated survivor. |
| Thief | Weakens enemies through debuffs. |
| Scavenger | Improves the chance of obtaining valuable rewards. |

Additional rules:

- A maximum of three survivors can participate in combat.
- Other recruited survivors remain in reserve.
- Each survivor has an individual ability cooldown.
- Survivors have their own HP and can become incapacitated.
- Revival restores an incapacitated survivor according to the game's revival rules.

### 3.4 Monster Behaviour

Monsters are divided into three categories.

| Monster Category | Behaviour |
|---|---|
| Offensive | Prioritises attacking the player. |
| Defensive | Uses defensive behaviour to reduce incoming damage. |
| Support | Provides assistance to other monsters. |

Monster decisions are determined by rule-based behaviour rather than random player input.

### 3.5 Resources and Upgrades

The game uses two main resources:

| Resource | Purpose |
|---|---|
| Scrap | Used to purchase permanent player upgrades. |
| Hollow Energy | Used for special combat abilities and increases global corruption when collected. |

Players can purchase permanent upgrades using Scrap:

- Maximum HP
- Attack damage
- Defence
- Recovery between sectors

Upgrade prices increase with each additional level of the corresponding upgrade.

### 3.6 Victory, Defeat and Escape

**Victory**
- All monsters in an encounter must be defeated.
- Pending encounter rewards are secured.
- The player can continue exploring.

**Defeat**
- The encounter ends when the player is defeated and no applicable revival remains.
- Pending rewards from the encounter are lost.
- The player returns to the last safe settlement or the game's designated recovery point.
- Previously secured resources, upgrades and recruited survivors are retained.

**Escape**
- A successful escape ends the encounter.
- Pending rewards from that encounter are forfeited.

### 3.7 Sector Progression and Corruption

- Players progress through different sectors.
- Previously secured resources and recruited survivors carry forward.
- Hollow Energy collection increases global corruption.
- Spending Hollow Energy does not reduce corruption.
- Settlement reconstruction can reduce corruption.

## 4. Installation and How to Run

### 4.1 System Requirements

- A modern web browser such as Google Chrome, Microsoft Edge or Firefox.
- Windows, macOS or Linux.
- No additional libraries, frameworks or package managers are required.

### 4.2 Running the Game Offline

Hollow Battle can be played offline because it is developed using HTML, CSS and JavaScript without external dependencies.

Follow these steps:

1. Download the project ZIP file from the GitHub repository.
2. Extract the ZIP file into a folder.
3. Open the extracted `Hollow-Battle` folder.
4. Double-click `index.html` to launch the game in a web browser.
5. The game can now be played without an internet connection.

**Alternative: Run Using a Local Server**

If the browser has restrictions when opening local files, a local server can be used instead.

1. Open a terminal inside the project folder.
2. Run the following command:

```bash
python -m http.server 8000
```

3. Open the following address in a browser:

`http://localhost:8000`

4. To stop the server, return to the terminal and press `Ctrl + C`.

### 4.3 Saved Progress

Game progress is stored using browser Local Storage.

- Progress is saved in the browser used to play the game.
- Clearing browser site data may erase saved progress.
- Saved progress is not automatically transferred between different computers or browsers.

## 5. Controls and User Interface

### 5.1 Exploration Controls

| Input | Action |
|---|---|
| Arrow Up / W | Move up |
| Arrow Down / S | Move down |
| Arrow Left / A | Move left |
| Arrow Right / D | Move right |
| On-screen direction controls | Move in the selected direction |

### 5.2 Combat Controls

| Control | Action |
|---|---|
| Attack | Attack the selected monster. |
| Defend | Reduce incoming damage. |
| Escape | Attempt to leave combat. |
| Hollow Burst | Use Hollow Energy for a powerful attack. |
| Survivor ability | Activate an available survivor ability. |
| Enemy selection | Select the monster to target. |

### 5.3 Other Interface Controls

| Control | Action |
|---|---|
| Upgrade buttons | Purchase permanent player upgrades using Scrap. |
| Event Continue | Close an exploration event notification. |
| Enter key | Close the active event notification, if supported. |
| Restart | Restart the game according to the implemented restart rules. |

## 6. Project Structure
    Hollow-Battle/
    │
    ├── index.html
    │
    ├── css/
    │   └── style.css
    │
    ├── js/
    │   └── game.js
    │ 
    ├── test_algorithm/
    │    └── hollow-battle-search.js
    │    └── hollow-battle-search.test.js
    │ 
    └── README.md

| File | Responsibility |
|---|---|
| index.html | Main game structure and interface elements. |
| css/style.css | Game styling and responsive design. |
| js/game.js | Main game logic which include Game state, exploration, combat, survivor system and progression. |
| test_algorithm/hollow-battle-search.js | Independent A* search implementation. | 
|test_algorithm/hollow-battle-search.test.js | Automated paper tests for A* search implementation. |
| README.md | Project documentation and installation instructions. |

## 7. State Representation

The A* pathfinding system represents each search state using the player's current coordinates on the exploration map.

A state is represented as:

`State = (x, y)`

Where:

- `x` represents the horizontal map coordinate.
- `y` represents the vertical map coordinate.

### 7.1 Initial State

The initial state represents the player's current position when pathfinding begins.

Example:

`Initial State = (0, 0)`

### 7.2 Available Actions

The player can move in four directions:

- Up: `(x, y - 1)`
- Down: `(x, y + 1)`
- Left: `(x - 1, y)`
- Right: `(x + 1, y)`

### 7.3 State Transition

A transition occurs when the player moves from the current coordinate to an adjacent legal coordinate.

A movement is rejected if the destination is outside the map boundaries or is a blocked tile.

### 7.4 Goal State

The goal state represents the destination selected for pathfinding.

The search terminates successfully when the goal coordinate is reached.

### 7.5 Path Cost

Movement costs are assigned according to the destination tile.

| Terrain | Movement Cost |
|---|---:|
| Normal Terrain | 1 |
| Hazard | 5 |
| Enemy | 3 |
| Loot | 1 |
| Hollow Energy | 1 |
| Medical Supplies | 1 |
| Starting Position | 1 |
| Exit | 1 |
| Wall | Impassable |

The accumulated path cost is represented by `g(n)`.

## 8. A* Search Algorithm

### 8.1 Algorithm Selection

A* Search is selected because Hollow Battle includes single-player grid-based exploration with different movement costs.

Unlike Breadth-First Search, which treats all movements as having equal cost, A* considers both the actual cost of reaching a state and the estimated cost of reaching the goal.

This allows the algorithm to identify a lowest-cost route when the heuristic is admissible and the movement costs are correctly defined.

### 8.2 Evaluation Function

A* calculates the estimated total cost using:

`f(n) = g(n) + h(n)`

Where:

- `f(n)` = estimated total cost from the initial state through node `n` to the goal.
- `g(n)` = actual accumulated cost from the initial state to node `n`.
- `h(n)` = estimated remaining cost from node `n` to the goal.

### 8.3 Heuristic Function

The Manhattan distance is used because the player can only move horizontally or vertically.

`h(n) = (|x_goal - x| + |y_goal - y|) × minimum movement cost`

The minimum movement cost is used to ensure that the heuristic does not overestimate the remaining cost.

### 8.4 Node Selection

The algorithm selects the node with the lowest estimated total cost from the Open List.

When multiple nodes have the same evaluation value, deterministic tie-breaking is applied to ensure consistent search results.

The selection priority is:

1. Lowest `f(n)` value.
2. Lowest `h(n)` value.
3. Lowest vertical coordinate (`y`).
4. Lowest horizontal coordinate (`x`).

This ensures that the algorithm consistently selects the same node when multiple nodes have equal evaluation values.

### 8.5 Stopping Condition

The search terminates successfully when the goal node is selected from the Open List.

At this point, the algorithm reconstructs the path by tracing the parent nodes stored in the `cameFrom` map.

If the Open List becomes empty before the goal is reached, no valid route exists.

### 8.6 Search Feedback

The GUI displays search feedback such as:

- Calculated route.
- Total route cost.
- Number of path steps.
- Number of visited nodes.

The search engine is kept separate from the GUI where possible, allowing the algorithm to be tested independently.

### 8.7 Terrain Movement Costs

Hollow Battle assigns different movement costs according to the type of destination tile. This allows A* to consider both the distance to the goal and the risks associated with certain locations.

| Terrain | Movement Cost | Description |
|---|---:|---|
| Normal Terrain | 1 | Standard movement cost. |
| Hazard | 5 | Higher movement cost to discourage hazardous routes. |
| Enemy | 3 | Higher movement cost discourage routes with enemy. |
| Loot | 1 | Does not add additional movement cost. |
| Hollow Energy | 1 | Does not add additional movement cost. |
| Medical Supplies | 1 | Does not add additional movement cost. |
| Starting Position | 1 | Normal traversable position. |
| Exit | 1 | Destination tile. |
| Wall | Impassable | Cannot be entered by the player. |

The movement cost is calculated based on the destination tile. Entering a hazardous tile increases the accumulated path cost by 5, whereas entering other traversable tiles increases it by 1.

The movement cost is separate from the actual gameplay effects of an event. For example, hazardous terrain causes health damage, while loot and Hollow Energy provide resources.

### 8.8 Pathfinding Example

Consider a simplified map containing normal terrain, hazardous terrain and blocked locations.

The player must find a route from the starting position to the goal while minimizing the accumulated movement cost.

For example:

- A route passing through one hazard tile and four normal tiles has a total cost of `5 + 4 = 9`.

- A route passing through one enemy tile and four normal tiles has a total cost of `3 + 4 = 7`.

- A route containing five normal tiles has a total cost of `5`.

Therefore, A* prefers the all-normal route because it has the lowest accumulated movement cost. If no safer route is available, the algorithm can still select a route through a hazard or enemy tile when that route has the lowest total cost among the available options.

This demonstrates how A* considers both movement distance and the additional penalties assigned to hazardous or hostile tiles.

## 9. Worked A* Search Trace

To demonstrate the A* search algorithm, a small map is used to trace the optimal path from the starting position to the goal. The map includes different terrain types with different movement costs to demonstrate how A* considers the cost of entering each tile.

The demonstration map is as follows:

```text
       x=0  x=1  x=2  x=3
y=0     S    E    H    .
y=1     .    .    .    .
y=2     .    .    .    G
```

Where:

- S = Starting position (cost 1)
- E = Enemy tile (cost 3)
- H = Hazard tile (cost 5)
- . = Normal terrain (cost 1)
- G = Goal (cost 1)

The A* algorithm calculates three values for each node:

- **g(n):** Actual accumulated movement cost from the starting position.
- **h(n):** Estimated remaining cost to reach the goal using Manhattan distance.
- **f(n):** Estimated total cost, calculated using `f(n) = g(n) + h(n)`.

The search begins at the starting position `(0,0)`, with `g(n) = 0`, `h(n) = 5` and `f(n) = 5`.

### 9.1 Search Process

During the search, A* selects the node with the lowest f-value from the Open List. If multiple nodes have the same f-value, the algorithm applies the following tie-breaking rules:

1. Lowest f-value.
2. Lowest h-value.
3. Lowest y-coordinate.
4. Lowest x-coordinate.

For example, from the starting position `(0,0)`, A* considers two legal neighbouring nodes:

| Node | g(n) | h(n) | f(n) |
|---|---:|---:|---:|
| Enemy `(1,0)` | 3 | 4 | 7 |
| Normal `(0,1)` | 1 | 4 | 5 |

A* selects `(0,1)` because it has a lower f-value. This demonstrates how the algorithm considers movement costs rather than simply selecting the closest node.

### 9.2 Final Search Path

By repeatedly expanding the selected nodes and evaluating their neighbouring positions, A* eventually reaches the goal.

The resulting search path is:

| Step | Selected Node | g(n) | h(n) | f(n) |
|---|---|---:|---:|---:|
| 0 | Start `(0,0)` | 0 | 5 | 5 |
| 1 | `(0,1)` | 1 | 4 | 5 |
| 2 | `(1,1)` | 2 | 3 | 5 |
| 3 | `(2,1)` | 3 | 2 | 5 |
| 4 | `(3,1)` | 4 | 1 | 5 |
| 5 | Goal `(3,2)` | 5 | 0 | 5 |

The final path is:

`(0,0) → (0,1) → (1,1) → (2,1) → (3,1) → (3,2)`

The total path cost is:

`1 + 1 + 1 + 1 + 1 = 5`

### 9.3 Search Termination

The algorithm terminates when the goal node is selected from the Open List, rather than immediately when it is discovered. This ensures that the algorithm has selected the lowest-cost available path to the goal.

The resulting path has a total cost of 5, which is the minimum possible cost for this map. Therefore, A* successfully finds an optimal path while avoiding the higher-cost enemy and hazard tiles.

## 10. Testing and Test Result

### 10.1 Automated Algorithm Testing

The A* search implementation is tested independently using Node.js built-in testing tools.

The automated tests cover the following scenarios:

| Test | Description | Expected Result |
|---|---|---|
| Test 1 | A* finds a lowest-cost route using weighted tile costs. | Returns an optimal path with the correct total cost. |
| Test 2 | Different tile types return their assigned movement costs. | Enemy = 3, Hazard = 5, Normal = 1. |
| Test 3 | Player attempts to enter a blocked tile. | Blocked movement is rejected. |
| Test 4 | Player attempts to move outside map boundaries. | Illegal movement throws an error. |
| Test 5 | Player performs a valid movement. | Player coordinates are updated correctly. |
| Test 6 | Search checks whether the goal has been reached. | Correctly identifies terminal and non-terminal states. |

To execute the tests, run:

```bash
node --test ./test_algorithm/hollow-battle-search.test.js
```

### 10.2 Manual Game Testing

The game interface is also tested manually to verify that its main features work correctly.

| Test Scenario | Expected Result | Actual Result | Status |
|---|---|---|---|
| Start the game | Game loads successfully. | The Game loads and shows up successfully | [Pass] |
| Move using keyboard | Player moves in the selected direction. | Player able to move up, left, right and down using arrow key on keyboard. | [Pass] |
| Move into blocked tile | Player cannot enter blocked terrain. | Player is not allowed to pass through or enter the blocked terrain. | [Pass] |
| Collect resources | Resources are updated correctly. | The collected scrap and hollow energy is updated accordingly. | [Pass] |
| Trigger combat | Combat interface appears. | The combat menu is shown with the enemy and action allowed to be taken. | [Pass] |
| Purchase upgrade | Player attributes are increased. | Player able to purchase upgrade with scrap. | [Pass] |
| Use A* pathfinding | A valid lowest-cost route is displayed. | The lowest-cost path is shown when pressing find path button.  | [Pass] |
| Resize browser | Interface remains usable on a narrow screen. | The game interface is interactable even in mobile view. | [Pass] |

## 11. GitHub Pages Deployment

Hollow Battle is published using GitHub Pages, allowing users to access and play the game through a web browser.

**Repository URL:** [[Hollow-Battle Repository](https://github.com/GaryGoaWeiSiang/Hollow-Battle)]

**Live Game URL:** [[Hollow Battle](https://garygoaweisiang.github.io/Hollow-Battle/)]

**Download Source Code:** [[Hollow-Battle GitHub Zip Download](https://github.com/GaryGoaWeiSiang/Hollow-Battle/blob/e3902c5ef59c9f1938e59f89422142ac36648b5b/Hollow-Battle-main.zip)]

The source code can also be downloaded and extracted to run the game offline using the installation instructions in Section 4.

The deployed version should be tested to ensure that all game features and resources load correctly.

## 12. Team Contributions

The project was developed collaboratively, with each team member contributing to the design, implementation, testing and documentation of Hollow Battle.

| Team Member | Role | Responsibilities |
|---|---|---|
| GOA WEI SIANG | Rules Designer | Game mechanics and exploration implementation |
| TAN JUN QUAN | Search Engineer | A* search implementation and algorithm testing |
| MOK JUN YANG | GUI Designer | Design UI and UX for the game |
| TIEN WEI SHENG | Game Tester  | User interface and game testing |
| YONG KAI BIN | Release Lead | Documentation and Game Release Handling | 

Each team member contributed to the development and verification of the final game.
