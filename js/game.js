(function () {
"use strict";

const $ = (id) => document.getElementById(id);
const WIDTH = 7, HEIGHT = 6;
const sectors = [
  {
    name:"THE SUNKEN DISTRICT",
    terrain:[
      ["start","plain","plain","wall","plain","loot","plain"],
      ["plain","wall","plain","wall","plain","wall","plain"],
      ["plain","plain","plain","plain","plain","wall","plain"],
      ["wall","hazard","wall","plain","enemy","plain","plain"],
      ["plain","plain","plain","plain","wall","loot","plain"],
      ["plain","wall","plain","plain","plain","plain","exit"]
    ],
    recruits:{"2,2":"engineer","6,0":"thief","5,4":"scavenger"}
  },
  {
    name:"THE ASHEN INDUSTRIAL ZONE",
    terrain:[
      ["start","plain","wall","plain","loot","plain","plain"],
      ["plain","plain","wall","plain","wall","wall","plain"],
      ["wall","plain","plain","plain","plain","enemy","plain"],
      ["plain","hazard","wall","wall","plain","plain","wall"],
      ["plain","plain","plain","loot","plain","wall","plain"],
      ["plain","wall","plain","plain","plain","plain","exit"]
    ],
    recruits:{"3,2":"engineer","0,4":"thief"}
  },
  {
    name:"THE SHATTERED OUTSKIRTS",
    terrain:[
      ["start","plain","plain","plain","wall","loot","plain"],
      ["wall","wall","plain","wall","plain","plain","plain"],
      ["plain","plain","plain","wall","plain","wall","plain"],
      ["plain","enemy","hazard","plain","plain","wall","plain"],
      ["plain","wall","plain","plain","loot","plain","plain"],
      ["plain","plain","plain","wall","plain","plain","exit"]
    ],
    recruits:{"2,2":"thief","5,4":"scavenger"}
  }
];
const directions = {up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
function currentSector(){ return sectors[state.sectorIndex % sectors.length]; }
function currentTerrain() {
    const terrain = currentSector().terrain.map(row =>
        row.map(tile =>
            ["hazard", "enemy", "loot"].includes(tile)
                ? "plain"
                : tile
        )
    );

    Object.entries(state.eventTiles || {}).forEach(([key, type]) => {
        const [x, y] = key.split(",").map(Number);

        if (
            terrain[y] &&
            terrain[y][x] !== "wall" &&
            terrain[y][x] !== "start" &&
            terrain[y][x] !== "exit"
        ) {
            terrain[y][x] = type;
        }
    });

    return terrain;
}
function currentRecruitSites(){ return currentSector().recruits; }
function generateSectorEvents() {
    const base = currentSector().terrain;
    const candidates = [];

    for (let y = 0; y < HEIGHT; y++) {
        for (let x = 0; x < WIDTH; x++) {
            const key = `${x},${y}`;
            const tile = base[y][x];

            if (
                tile !== "wall" &&
                tile !== "start" &&
                tile !== "exit" &&
                !currentRecruitSites()[key]
            ) {
                candidates.push(key);
            }
        }
    }

    // Randomize available locations.
    candidates.sort(() => Math.random() - 0.5);

    const sector = state.sectorIndex;

    const eventCounts = {
        enemy: Math.min(6, 2 + Math.floor(sector / 2)),
        hazard: Math.min(5, 1 + Math.floor(sector / 2)),
        heal: Math.min(2, 1 + Math.floor(sector / 4)),
        loot: 2,
        energy: 1
    };

    state.eventTiles = {};

    let index = 0;

    Object.entries(eventCounts).forEach(([type, count]) => {
        for (let i = 0; i < count && index < candidates.length; i++) {
            state.eventTiles[candidates[index]] = type;
            index++;
        }
    });
}
const survivorDefs = [
  {id:"warrior",name:"Rook",role:"Warrior",icon:"⚔",ability:"Power Strike",desc:"Deal 16 bonus damage on your next attack.",cooldown:2},
  {id:"engineer",name:"Mira",role:"Engineer",icon:"⚙",ability:"Overcharge",desc:"Boost your next attack by 50%.",cooldown:3},
  {id:"medic",name:"Sol",role:"Medic",icon:"✚",ability:"Field Treatment",desc:"Restore 28 health; revive once if downed.",cooldown:3},
  {id:"thief",name:"Nyx",role:"Thief",icon:"♢",ability:"Disrupt",desc:"Reduce enemy damage by 35% for two enemy turns.",cooldown:3},
  {id:"scavenger",name:"Pip",role:"Scavenger",icon:"⌖",ability:"Salvage Sense",desc:"Improve the next victory's scrap reward.",cooldown:4}
];
const enemies = {
  stalker:{name:"Rift Stalker",icon:"👹",type:"Offensive",hp:42,damage:12},
  bulwark:{name:"Hollow Bulwark",icon:"🪨",type:"Defensive",hp:58,damage:8},
  wisp:{name:"Void Wisp",icon:"👾",type:"Support",hp:34,damage:9}
};
let state;

function createGameState(){
  return {
    phase:"explore", 
        player: {
        x: 0,
        y: 0,
        hp: 100,
        maxHp: 100,
        defending: false,

        attackBonus: 0,
        defenceBonus: 0,
        recoveryBonus: 0
    },
    upgrades: {
        hp: 0,
        attack: 0,
        defence: 0,
        recovery: 0
    },
    scrap:0,energy:0,corruption:0,visited:new Set(["0,0"]),collected:new Set(),
    pending:{scrap:0,energy:0},
    roster:survivorDefs.filter(s=>["warrior","medic"].includes(s.id)).map(s=>({...s,
                                                                                hp: 60,
                                                                                maxHp: 60,
                                                                                cd: 0,
                                                                                down: false,
                                                                                usedRevive: false})),
    activeIds:["warrior","medic"], sectorIndex:0, sectorCleared:false, sectorTransition:false, eventTiles: {}, steps:0,
    encounterCount:0,currentEnemies:[],selectedEnemyId:null,buffs:{power:0,overcharge:false,disrupt:0,scavenge:false},
    path:[],combatLog:[],log:[]
  };
}
function saveProgress(){
  try { const copy={...state,visited:[...state.visited],collected:[...state.collected]}; localStorage.setItem("hollowBattleSaveV2",JSON.stringify(copy)); } catch(e) {}
}
function loadProgress() {
    try {
        const raw = localStorage.getItem("hollowBattleSaveV2");
        if (!raw) return null;

        const data = JSON.parse(raw);

        data.visited = new Set(data.visited || []);
        data.collected = new Set(data.collected || []);

        if (!Number.isInteger(data.sectorIndex)) {
            data.sectorIndex = 0;
        }

        // Restore default survivor roster if missing.
        if (!Array.isArray(data.roster)) {
            data.roster = survivorDefs
                .filter(s => ["warrior", "medic"].includes(s.id))
                .map(s => ({
                    ...s,
                    hp: 60,
                    maxHp: 60,
                    cd: 0,
                    down: false,
                    usedRevive: false
                }));
        }

        // Migrate existing survivor data.
        data.roster.forEach(s => {
            if (typeof s.hp !== "number") s.hp = 60;
            if (typeof s.maxHp !== "number") s.maxHp = 60;
            if (typeof s.down !== "boolean") s.down = false;
            if (typeof s.usedRevive !== "boolean") s.usedRevive = false;
        });

        if (!Array.isArray(data.activeIds)) {
            data.activeIds = ["warrior", "medic"];
        }

        data.sectorTransition = !!data.sectorTransition;

        // Restore dynamically generated event locations.
        if (!data.eventTiles || typeof data.eventTiles !== "object") {
            data.eventTiles = {};
        }

        // Restore player upgrade stats.
        data.player ??= {};

        data.player.attackBonus ??= 0;
        data.player.defenceBonus ??= 0;
        data.player.recoveryBonus ??= 0;

        // Restore upgrade levels.
        data.upgrades ??= {
            hp: 0,
            attack: 0,
            defence: 0,
            recovery: 0
        };

        return data;

    } catch (e) {
        console.error("Failed to load Hollow Battle save:", e);
        return null;
    }
}
function getActiveTeam(){return state.roster.filter(s=>state.activeIds.includes(s.id)).slice(0,3);}
function log(message,type=""){state.log.unshift({message,type});state.log=state.log.slice(0,8);renderLog();saveProgress();}
function combatLog(message,type=""){state.combatLog.unshift({message,type});state.combatLog=state.combatLog.slice(0,9);renderCombatLog();}
function renderLog(){ $("log").innerHTML=state.log.map(x=>`<div class="log-entry ${x.type}">${x.message}</div>`).join(""); }
function renderCombatLog(){ $("combatLog").innerHTML=state.combatLog.map(x=>`<div class="log-entry ${x.type}">${x.message}</div>`).join(""); }

function render(){
  $("phasePill").textContent=state.phase==="battle"?"COMBAT":"EXPLORATION";
  $("exploreView").classList.toggle("hidden",state.phase!=="explore");
  $("battleView").classList.toggle("hidden",state.phase!=="battle");
  $("hpText").textContent=`${state.player.hp} / ${state.player.maxHp}`;
  $("hpBar").style.width=`${100*state.player.hp/state.player.maxHp}%`;
  $("scrapText").textContent=state.scrap;
  $("energyText").textContent=state.energy;
  $("corruptionText").textContent=state.corruption+"%";
  $("corruptionBar").style.width=Math.min(100,state.corruption)+"%";
  const sectorLabel=$("sectorLabel");if(sectorLabel)sectorLabel.textContent=`SECTOR ${String(state.sectorIndex+7).padStart(2,"0")} // ${currentSector().name}`;
  renderMap();renderTeam();renderUpgradePanel();
  if(state.phase==="battle")renderBattle();
  saveProgress();
}
function renderMap(){
  const map=$("map");map.innerHTML="";
  for(let y=0;y<HEIGHT;y++)for(let x=0;x<WIDTH;x++){
    const t=currentTerrain()[y][x],key=`${x},${y}`,el=document.createElement("button");
    el.className="tile";el.type="button";el.dataset.x=x;el.dataset.y=y;
    if(t==="wall"){el.classList.add("wall");el.textContent="▧";el.disabled=true;el.setAttribute("aria-label","Blocked terrain");}
    else{
      if (t === "hazard" && !state.collected.has(key)) {
            el.classList.add("hazard");
            el.textContent = "⌁";
        }

        if (t === "loot" && !state.collected.has(key)) {
            el.classList.add("loot");
            el.textContent = "◆";
        }

        if (t === "energy" && !state.collected.has(key)) {
            el.classList.add("loot");
            el.textContent = "☄";
        }

        if (t === "heal" && !state.collected.has(key)) {
            el.classList.add("loot");
            el.textContent = "♥";
        }

        if (t === "enemy" && !state.visited.has("enemy-" + key)) {
            el.classList.add("enemy");
            el.textContent = "!";
        }
      if(currentRecruitSites()[key]&&!state.roster.some(s=>s.id===currentRecruitSites()[key])){el.classList.add("loot");el.textContent="✚";}
      if(t==="exit"){el.classList.add("exit");el.textContent=state.sectorCleared?"✓":"◇";}
      if(state.path.some(p=>p.x===x&&p.y===y))el.classList.add("path");
      if(state.player.x===x&&state.player.y===y){el.classList.add("player");el.textContent="◉";}
      el.addEventListener("click",()=>moveTo(x,y));
      el.setAttribute("aria-label",`Move to ${x}, ${y}`);
    }
    map.appendChild(el);
  }
}
function renderTeam() {
    const active = getActiveTeam();

    $("teamList").innerHTML =
        `<div class="team-limit">
            Active in battle: <b>${active.length}/3</b>
            · Recruited: <b>${state.roster.length}/5</b>
        </div>` +

        state.roster.map(s => {
            const isActive = state.activeIds.includes(s.id);

            const hp = s.hp ?? s.maxHp ?? 60;
            const maxHp = s.maxHp ?? 60;
            const hpPercent = Math.max(0, Math.min(100, (hp / maxHp) * 100));

            const healthColor =
                hpPercent <= 30 ? "#e05252" :
                hpPercent <= 60 ? "#d69b36" :
                "#45b36b";

            return `
                <button
                    class="roster-member ${isActive ? "is-active" : ""}"
                    data-roster="${s.id}"
                    ${!isActive && active.length >= 3 ? "disabled" : ""}
                >
                    <span class="avatar">${s.icon}</span>

                    <span class="roster-copy">
                        <strong>${s.name} · ${s.role}</strong>
                        <small>
                            ${s.down
                                ? "Downed"
                                : isActive
                                    ? "Active squad"
                                    : s.cd > 0
                                        ? `Cooldown: ${s.cd}`
                                        : "Reserve · select to activate"}
                        </small>
                    </span>

                    <span class="roster-status">
                        ${isActive ? "ACTIVE" : "RESERVE"}
                    </span>

                    <div class="survivor-health">
                        <div class="health-label">
                            <span>HP</span>
                            <span>${hp}/${maxHp}</span>
                        </div>

                        <div class="health-bar">
                            <div
                                class="health-fill"
                                style="
                                    width: ${hpPercent}%;
                                    background: ${healthColor};
                                "
                            ></div>
                        </div>
                    </div>
                </button>
            `;
        }).join("");

    $("teamList")
        .querySelectorAll("[data-roster]")
        .forEach(b => b.addEventListener("click", () => {
            toggleActive(b.dataset.roster);
        }));
}
function toggleActive(id){
  const active=state.activeIds.includes(id);
  if(active){if(state.activeIds.length===1){log("Keep at least one survivor in your active squad.","warn");return;}state.activeIds=state.activeIds.filter(x=>x!==id);}
  else if(state.activeIds.length<3)state.activeIds.push(id);
  else {log("Your battle squad is full. Remove one active survivor before adding another.","warn");return;}
  render();log(`${survivorDefs.find(s=>s.id===id).name} ${active?"moved to reserve":"joined the active squad"}.`);
}
function passable(x,y){return x>=0&&x<WIDTH&&y>=0&&y<HEIGHT&&currentTerrain()[y][x]!=="wall";}
function move(dir){
  if(state.phase!=="explore")return;
  const [dx,dy]=directions[dir];moveTo(state.player.x+dx,state.player.y+dy);
}
function moveTo(x,y){
  if(state.phase!=="explore")return;
  const dx=x-state.player.x,dy=y-state.player.y;
  if(Math.abs(dx)+Math.abs(dy)!==1){log("Move one tile at a time.","warn");return;}
  if(!passable(x,y)){log("That route is blocked.","warn");return;}
  state.player.x=x;state.player.y=y;state.path=[];state.visited.add(`${x},${y}`);state.steps++;
  const key=`${x},${y}`,t=currentTerrain()[y][x];
  const modal = $("eventModal");

    if (modal && !modal.classList.contains("hidden")) {
        return;
    }
  // Hazard event
    if (t === "hazard" && !state.collected.has(key)) {
        state.collected.add(key);

        const damage = 8;

        // Damage the player
        state.player.hp = Math.max(
            1,
            state.player.hp - damage
        );

        // Damage all active survivors who are not already down
        const affectedSurvivors = getActiveTeam().filter(s => !s.down);

        affectedSurvivors.forEach(s => {
            s.hp = Math.max(0, s.hp - damage);

            // Mark survivor as down if their HP reaches zero
            if (s.hp <= 0) {
                s.down = true;
            }
        });

        log(
            `Unstable ground caused ${damage} damage to you and ${affectedSurvivors.length} active survivor(s).`,
            "warn"
        );

        showEventModal(
            "Unstable Ground",
            "The ground beneath your team suddenly collapses.",
            `You and all active survivors lost ${damage} HP.`,
            "⚠"
        );
    }

    // Medical supply event
    if (t === "heal" && !state.collected.has(key)) {
        state.collected.add(key);

        const targets = [
            {
                name: "You",
                hp: state.player.hp,
                maxHp: state.player.maxHp,
                heal(amount) {
                    state.player.hp = Math.min(
                        state.player.maxHp,
                        state.player.hp + amount
                    );
                    return state.player.hp;
                },
                currentHP() {
                    return state.player.hp;
                }
            },

            ...getActiveTeam()
                .filter(s => !s.down)
                .map(s => ({
                    name: s.name,
                    hp: s.hp,
                    maxHp: s.maxHp,
                    heal(amount) {
                        s.hp = Math.min(s.maxHp, s.hp + amount);
                    },
                    currentHP() {
                        return s.hp;
                    }
                }))
        ];

        targets.sort((a, b) =>
            (a.hp / a.maxHp) - (b.hp / b.maxHp)
        );

        const target = targets.find(
            t => t.hp < t.maxHp
        );

        if (target) {
            const amount = Math.min(12, target.maxHp - target.hp);

            target.heal(amount);

            log(`Medical supplies restored ${amount} HP to ${target.name}.`, "good");

            showEventModal(
                "Medical Supplies Found",
                "You discovered some usable medical supplies.",
                `+${amount} HP restored to ${target.name}.`,
                "♥"
            );
        } else {
            showEventModal(
                "Medical Supplies Found",
                "You discovered medical supplies, but everyone is already healthy.",
                "No HP was restored.",
                "♥"
            );
        }
    }

    // Ordinary supply cache
    if (t === "loot" && !state.collected.has(key)) {
        state.collected.add(key);

        state.scrap += 12;

        log("Supply cache recovered: +12 scrap.", "good");

        showEventModal(
            "Supply Cache",
            "You discovered abandoned supplies.",
            "+12 Scrap",
            "◆"
        );
    }

    // Hollow Energy cache
    if (t === "energy" && !state.collected.has(key)) {
        state.collected.add(key);

        state.energy += 1;
        state.corruption = Math.min(
            100,
            state.corruption + 10
        );

        log("Recovered Hollow Energy. Corruption increased by 10%.", "warn");

        showEventModal(
            "Hollow Energy Discovered",
            "You discovered a source of unstable Hollow Energy.",
            "+1 Hollow Energy | +10% Corruption",
            "☄"
        );
    }
  if(currentRecruitSites()[key]&&!state.roster.some(s=>s.id===currentRecruitSites()[key])){recruitSurvivor(currentRecruitSites()[key]);}
  if(t==="enemy"&&!state.visited.has("enemy-"+key)){
    state.visited.add("enemy-"+key);render();startEncounter();return;
  }
  if(t==="exit"){
    if(!state.sectorCleared){
      state.sectorCleared=true;
      const previousCorruption = state.corruption;
        state.corruption = Math.max(
            0,
            state.corruption - 10
        );

        const corruptionReduced = previousCorruption - state.corruption;
      state.sectorTransition=true;
      log(`${currentSector().name} cleared. A new region is ready for deployment.`,"good");
      saveProgress();
      showResult("SECTOR CLEARED",`${currentSector().name} secured. Your resources, survivors and expedition progress will carry into the next region.`, `Secured: ${state.scrap} scrap · ${state.energy} energy | Corruption reduced by ${corruptionReduced}%`,"✦");
    } else log("This sector is already secured. Continue to the next region from the sector report.","good");
    return;
  }

  saveProgress();
  render();
}
function recruitSurvivor(id){
  const def=survivorDefs.find(s=>s.id===id);if(!def||state.roster.some(s=>s.id===id))return;
  state.roster.push({
        ...def,
        hp: 60,
        maxHp: 60,
        cd: 0,
        down: false,
        usedRevive: false
    });
  if(state.activeIds.length<3)state.activeIds.push(id);
  showEventModal(
        "New Survivor Recruited",
        `${def.name} has joined your expedition.`,
        `Role: ${def.role} | Active squad: ${state.activeIds.length}/3`,
        def.icon
    );
  log(`${def.name} (${def.role}) has joined your survivors. ${state.activeIds.includes(id)?"They joined the active squad.":"They are in reserve; adjust your active squad before battle."}`,"good");
}
function getTileCost(x, y) {
    const tile = currentTerrain()[y][x];
    const key = `${x},${y}`;

    if (tile === "wall") return Infinity;

    if (state.collected.has(key)) {
        return 1;
    }

    switch (tile) {
        case "hazard":
            return 5;

        case "enemy":
            return 3;

        case "plain":
        case "loot":
        case "energy":
        case "heal":
        case "exit":
        case "recruit":
            return 1;

        default:
            return 1;
    }
}
function heuristic(a,b){return Math.abs(a.x-b.x)+Math.abs(a.y-b.y);}
function findPath(start,goal){
  const open=[{x:start.x,y:start.y,g:0,f:heuristic(start,goal)}],came=new Map(),cost=new Map([[`${start.x},${start.y}`,0]]),closed=new Set();
  while(open.length){
    open.sort((a,b)=>a.f-b.f||heuristic(a,goal)-heuristic(b,goal)||a.y-b.y||a.x-b.x);
    const cur=open.shift(),key=`${cur.x},${cur.y}`;
    if(closed.has(key))continue;closed.add(key);
    if(cur.x===goal.x&&cur.y===goal.y){
      const path=[];let k=key;while(came.has(k)){const [px,py]=k.split(",").map(Number);path.unshift({x:px,y:py});k=came.get(k);}return {path,visited:closed.size,cost:cur.g};
    }
    for(const [dx,dy] of Object.values(directions)){
      const nx=cur.x+dx,ny=cur.y+dy,nk=`${nx},${ny}`;if(!passable(nx,ny)||closed.has(nk))continue;

      const step = getTileCost(nx, ny);
      if (!Number.isFinite(step)) continue;

      const ng = cur.g + step;
      if(ng<(cost.get(nk)??Infinity)){cost.set(nk,ng);came.set(nk,key);open.push({x:nx,y:ny,g:ng,f:ng+heuristic({x:nx,y:ny},goal)});}
    }
  }return {path:[],visited:closed.size,cost:Infinity};
}
function showPath(hint=false){
  const result=findPath(state.player,{x:6,y:5});
  if(!result.path.length){log("No route to extraction found.","bad");return;}
  state.path=result.path;render();
  if(hint){const next=result.path[0];log(`Hint: move ${next.x>state.player.x?"right":next.x<state.player.x?"left":next.y>state.player.y?"down":"up"}.`,"good");}
  else log(`A* route found: cost ${result.cost}, ${result.visited} nodes visited.`);
}

function getDifficultyMultiplier() {

    const sector = state.sectorIndex;

    // Health increases by 12% per sector.
    const healthMultiplier =
        1 + Math.min(sector, 12) * 0.12;

    // Damage increases by 8% per sector.
    const damageMultiplier =
        1 + Math.min(sector, 12) * 0.08;

    return {
        health: healthMultiplier,
        damage: damageMultiplier
    };
}

const upgradeCosts = {
    hp: 30,
    attack: 40,
    defence: 35,
    recovery: 25
};

function getUpgradeCost(type) {
    const levels = state.upgrades?.[type] || 0;

    return upgradeCosts[type] + levels * 20;
}

function purchaseUpgrade(type) {
    const cost = getUpgradeCost(type);

    if (state.scrap < cost) {
        log("Not enough Scrap for this upgrade.", "warn");
        return;
    }

    state.scrap -= cost;

    state.upgrades ??= {
        hp: 0,
        attack: 0,
        defence: 0,
        recovery: 0
    };

    state.upgrades[type]++;

    switch (type) {
        case "hp":
            state.player.maxHp += 10;
            state.player.hp = Math.min(
                state.player.maxHp,
                state.player.hp + 10
            );
            break;

        case "attack":
            state.player.attackBonus += 3;
            break;

        case "defence":
            state.player.defenceBonus += 2;
            break;

        case "recovery":
            state.player.recoveryBonus += 5;
            break;
    }

    log(`Upgrade purchased: ${type.toUpperCase()}!`, "good");

    render();
    renderTeam();
    renderUpgradePanel();
    saveProgress();
}

function renderUpgradePanel() {
    document.querySelectorAll("[data-upgrade]").forEach(button => {
        const type = button.dataset.upgrade;
        const cost = getUpgradeCost(type);
        const level = state.upgrades?.[type] || 0;

        button.textContent = `Upgrade · ${cost} Scrap`;
        button.disabled = state.scrap < cost;

        button.title = `Current upgrade level: ${level}`;
    });
}


function startEncounter() {

    state.phase = "battle";
    state.encounterCount++;

    const sector = state.sectorIndex;

    const encounterSets = [
        ["stalker", "wisp"],
        ["bulwark"],
        ["stalker", "bulwark"]
    ];

    let set = [
        ...encounterSets[(state.encounterCount - 1) % 3]
    ];

    // Later sectors introduce additional enemies.
    if (sector >= 2 && set.length < 3) {
        set.push("wisp");
    }

    // From sector 5 onwards, encounters always have
    // at least three enemies.
    if (sector >= 4 && set.length < 3) {
        set.push("stalker");
    }

    const multiplier = getDifficultyMultiplier();

    state.currentEnemies = set.map((id, i) => {

        const original = enemies[id];

        const hp = Math.round(
            original.hp * multiplier.health
        );

        const damage = Math.round(
            original.damage * multiplier.damage
        );

        // Every third sector introduces an elite.
        const isElite =
            sector >= 3 && sector % 3 === 0 && i === 0;

        const finalHP = isElite
            ? Math.round(hp * 1.5)
            : hp;

        const finalDamage = isElite
            ? Math.round(damage * 1.3)
            : damage;

        return {
            ...original,

            id: `${id}-${state.encounterCount}-${i}`,

            hp: finalHP,
            maxHp: finalHP,

            damage: finalDamage,

            alive: true,
            elite: isElite
        };
    });

    state.selectedEnemyId =
        state.currentEnemies[0]?.id || null;

    state.pending = {
        scrap: 10 + sector * 5 + state.encounterCount * 3,
        energy: 1 + Math.floor(sector / 3)
    };

    state.buffs = {
        power: 0,
        overcharge: false,
        disrupt: 0,
        scavenge: false
    };

    // Reset once-per-encounter revive.
    state.roster.forEach(s => {
        s.usedRevive = false;
    });

    state.combatLog = [];

    combatLog(
        `Hostile contact! Sector ${sector + 1} threat level detected.`,
        "warn"
    );

    const elitePresent =
        state.currentEnemies.some(e => e.elite);

    if (elitePresent) {
        combatLog(
            "WARNING: Elite hostile detected! Expect increased damage and durability.",
            "bad"
        );
    }

    $("battleSubtitle").textContent =
        elitePresent
            ? "An elite hostile has entered the battlefield!"
            : "The breach is unstable. Defeat all hostiles or escape.";

    $("encounterName").textContent =
        state.currentEnemies
            .map(e => e.name + (e.elite ? " ★" : ""))
            .join(" + ");

    $("battleMessage").textContent =
        "Your squad is ready. Choose your actions carefully.";

    saveProgress();
    render();
}
function renderBattle(){
  const alive=state.currentEnemies.filter(e=>e.alive);
  $("enemyCount").textContent=`${alive.length} HOSTILE${alive.length===1?"":"S"}`;
  if(!alive.some(e=>e.id===state.selectedEnemyId))state.selectedEnemyId=alive[0]?.id||null;
  $("enemyList").innerHTML = alive.map(e => `
        <button
            type="button"
            class="enemy-card ${e.id === state.selectedEnemyId ? "is-target" : ""}"
            data-target="${e.id}"
            aria-pressed="${e.id === state.selectedEnemyId}">

            ${e.elite
                ? `<span class="elite-label">★ ELITE HOSTILE</span>`
                : `<span class="target-tag">STANDARD HOSTILE</span>`
            }

            <div class="enemy-art">${e.icon}</div>

            <strong>${e.name}</strong>

            <small>${e.type} unit</small>

            <div class="enemy-hp">
                <i style="width:${100 * e.hp / e.maxHp}%"></i>
            </div>

            <small>${e.hp} / ${e.maxHp} HP</small>

        </button>
    `).join("");
  $("enemyList").querySelectorAll("[data-target]").forEach(b=>b.addEventListener("click",()=>{state.selectedEnemyId=b.dataset.target;renderBattle();}));
  $("battleParty").innerHTML = `
        <div class="party-card">
            <strong>YOU · Scout</strong>

            <small>
                ${state.player.hp} / ${state.player.maxHp} HP
            </small>

            <div class="meter">
                <i style="width:${
                    100 * state.player.hp / state.player.maxHp
                }%"></i>
            </div>
        </div>
    ` + getActiveTeam().map(s => `
        <div class="party-card ${s.down ? "survivor-down" : ""}">
            <strong>${s.icon} ${s.name}</strong>

            <small>
                ${s.down ? "DOWN" : `${s.hp} / ${s.maxHp} HP`}
            </small>

            <div class="meter">
                <i style="width:${
                    s.down ? 0 : 100 * s.hp / s.maxHp
                }%"></i>
            </div>
        </div>
    `).join("");
  $("abilityList").innerHTML=getActiveTeam().map(s=>`<button class="ability-btn" data-ability="${s.id}" ${s.down||s.cd>0?"disabled":""}><span><strong>${s.icon} ${s.ability}</strong><small>${s.desc}</small></span><span class="cooldown">${s.down?"DOWN":s.cd>0?`${s.cd}T`:"READY"}</span></button>`).join("");
  $("abilityList").querySelectorAll("button").forEach(b=>b.addEventListener("click",()=>useAbility(b.dataset.ability)));
  $("attackBtn").disabled=alive.length===0;$("defendBtn").disabled=alive.length===0;$("escapeBtn").disabled=alive.length===0;
  $("energyAttackBtn").disabled=state.energy<1||alive.length===0;
  $("energyAttackBtn").textContent=`☄ Hollow Burst · ${state.energy}/1 Energy`;
}
function useAbility(id){
  if(state.phase!=="battle")return;
  const s=getActiveTeam().find(x=>x.id===id);if(!s||s.down||s.cd>0)return;
  switch(id){
    case "warrior":state.buffs.power+=16;combatLog("Rook prepares a Power Strike: +16 damage to the next attack.","good");break;
    case "engineer":state.buffs.overcharge=true;combatLog("Mira overcharges your weapon: next attack gains 50% damage.","good");break;
    case "medic": {
        const team = getActiveTeam();

        const downed = team.find(
            s => s.down && !s.usedRevive
        );

        // Revive a downed survivor first.
        if (downed) {

            downed.hp = 35;
            downed.down = false;
            downed.usedRevive = true;

            combatLog(
                `Sol revives ${downed.name} with 35 HP!`,
                "good"
            );

        } else {

            // Heal the most injured living character.
            const targets = [
                {
                    name: "You",
                    hp: state.player.hp,
                    maxHp: state.player.maxHp,
                    heal(amount) {
                        state.player.hp = Math.min(
                            state.player.maxHp,
                            state.player.hp + amount
                        );
                    }
                },

                ...team.filter(s => !s.down).map(s => ({
                    name: s.name,
                    hp: s.hp,
                    maxHp: s.maxHp,
                    heal(amount) {
                        s.hp = Math.min(
                            s.maxHp,
                            s.hp + amount
                        );
                    }
                }))
            ];

            targets.sort((a, b) =>
                (a.hp / a.maxHp) - (b.hp / b.maxHp)
            );

            const target = targets[0];

            if (target.hp < target.maxHp) {
                target.heal(28);

                combatLog(
                    `Sol restores 28 HP to ${target.name}.`,
                    "good"
                );
            } else {
                combatLog(
                    "Everyone is already at full health.",
                    "warn"
                );
            }
        }

        break;
    }
    case "thief":state.buffs.disrupt=2;combatLog("Nyx disrupts the enemy force. Their next two attacks are weakened.","good");break;
    case "scavenger":state.buffs.scavenge=true;combatLog("Pip marks valuable salvage. Scrap rewards will increase if you win.","good");break;
  }
  s.cd=s.cooldown;renderBattle();render();
}
function playerAttack() {
    if (state.phase !== "battle") return;

    const target = state.currentEnemies.find(
        e => e.alive && e.id === state.selectedEnemyId
    );

    if (!target) {
        combatLog("Select a living monster to attack.", "warn");
        return;
    }

    // Base damage + permanent upgrade + temporary buffs.
    let damage = 18 +
        (state.player.attackBonus || 0) +
        state.buffs.power;

    if (state.buffs.overcharge) {
        damage = Math.round(damage * 1.5);
    }

    state.buffs.power = 0;
    state.buffs.overcharge = false;

    target.hp = Math.max(0, target.hp - damage);

    combatLog(
        `You strike ${target.name} for ${damage} damage.`
    );

    if (target.hp === 0) {
        target.alive = false;
        combatLog(`${target.name} is defeated.`, "good");
    }

    const next = state.currentEnemies.find(e => e.alive);
    state.selectedEnemyId = next?.id || null;

    afterPlayerAction();
}
function useHollowBurst(){
  if(state.phase!=="battle"||state.energy<1)return;
  const target=state.currentEnemies.find(e=>e.alive&&e.id===state.selectedEnemyId);
  if(!target){combatLog("Select a living monster before using Hollow Burst.","warn");return;}
  state.energy-=1;
  const damage=32;
  target.hp=Math.max(0,target.hp-damage);
  combatLog(`Hollow Burst consumes 1 Hollow Energy and deals ${damage} damage to ${target.name}. Corruption is unchanged.`,"good");
  if(target.hp===0){target.alive=false;combatLog(`${target.name} is defeated.`,"good");}
  const next=state.currentEnemies.find(e=>e.alive);state.selectedEnemyId=next?.id||null;
  render();
  afterPlayerAction();
}
function playerDefend(){
  if(state.phase!=="battle")return;state.player.defending=true;combatLog("You brace for impact. Incoming damage is reduced by 60%.");afterPlayerAction();
}
function playerEscape(){
  if(state.phase!=="battle")return;
  if(Math.random()<0.65){combatLog("Escape successful. Your squad withdraws; pending rewards are forfeited.","warn");state.pending={scrap:0,energy:0};state.phase="explore";log("You escaped the encounter. No pending rewards collected.","warn");render();return;}
  combatLog("Escape failed! The hostiles block your route.","bad");enemyTurn();
}
function afterPlayerAction(){
  if(state.currentEnemies.every(e=>!e.alive)){winEncounter();return;}
  enemyTurn();
}
function chooseEnemyTarget(enemy) {

    const survivors = getActiveTeam().filter(
        s => !s.down && s.hp > 0
    );

    // Support enemies prefer attacking survivors.
    if (enemy.type === "Support" && survivors.length > 0) {
        return survivors[
            Math.floor(Math.random() * survivors.length)
        ];
    }

    // Offensive enemies usually attack the player.
    if (enemy.type === "Offensive") {

        if (Math.random() < 0.65 || survivors.length === 0) {
            return {
                id: "player",
                name: "You",
                isPlayer: true
            };
        }

        return survivors[
            Math.floor(Math.random() * survivors.length)
        ];
    }

    // Defensive enemies target the weakest available character.
    const targets = [
        {
            id: "player",
            name: "You",
            hp: state.player.hp,
            maxHp: state.player.maxHp,
            isPlayer: true
        },
        ...survivors
    ];

    targets.sort((a, b) =>
        (a.hp / a.maxHp) - (b.hp / b.maxHp)
    );

    return targets[0];
}
function enemyTurn() {

    if (state.phase !== "battle") return;

    const alive = state.currentEnemies.filter(e => e.alive);

    alive.forEach(enemy => {

        if (!enemy.alive) return;
        if (state.player.hp <= 0) return;

        if (enemy.type === "Support") {

            const woundedEnemy = state.currentEnemies
                .filter(e =>
                    e.alive &&
                    e.id !== enemy.id &&
                    e.hp < e.maxHp
                )
                .sort((a, b) =>
                    (a.hp / a.maxHp) - (b.hp / b.maxHp)
                )[0];

            if (woundedEnemy && Math.random() < 0.35) {

                const healing = Math.min(
                    12 + state.sectorIndex * 2,
                    woundedEnemy.maxHp - woundedEnemy.hp
                );

                woundedEnemy.hp += healing;

                combatLog(
                    `${enemy.name} restores ${healing} HP to ${woundedEnemy.name}!`,
                    "warn"
                );

                return;
            }
        }

        const target = chooseEnemyTarget(enemy);

        if (!target) return;

        let damage = enemy.damage;

        // Disrupt reduces enemy damage.
        if (state.buffs.disrupt > 0) {
            damage = Math.round(damage * 0.65);
        }

        // Player defending only protects the player.
        if (target.isPlayer && state.player.defending) {
            damage = Math.round(damage * 0.4);
        }

        if (target.isPlayer) {

            const finalDamage = Math.max(
                1,
                damage - (state.player.defenceBonus || 0)
            );

            state.player.hp = Math.max(
                0,
                state.player.hp - finalDamage
            );

            combatLog(
                `${enemy.name} attacks you for ${damage} damage!`,
                "bad"
            );

        } else {

            target.hp = Math.max(
                0,
                target.hp - damage
            );

            combatLog(
                `${enemy.name} attacks ${target.name} for ${damage} damage!`,
                "bad"
            );

            if (target.hp === 0) {

                target.down = true;

                combatLog(
                    `${target.name} has been knocked down!`,
                    "bad"
                );
            }
        }
    });

    state.player.defending = false;

    if (state.buffs.disrupt > 0) {
        state.buffs.disrupt--;
    }

    getActiveTeam().forEach(s => {
        if (s.cd > 0) s.cd--;
    });

    if (state.player.hp <= 0) {
        defeatEncounter();
        return;
    }

    $("battleMessage").textContent =
        "Enemy turn complete. Choose your next action.";

    render();
}
function winEncounter(){
  let scrap=state.pending.scrap+(state.buffs.scavenge?Math.round(state.pending.scrap*.5):0);
  const energy=state.pending.energy;
  state.scrap+=scrap;state.energy+=energy;state.corruption=Math.min(100,state.corruption+energy*10);
  state.pending={scrap:0,energy:0};state.phase="explore";
  log(`Encounter victory: +${scrap} scrap and +${energy} Hollow Energy.`,"good");
  log("You can continue exploring. The hostile zone may be challenged again after leaving and returning.","good");
  render();
}
function defeatEncounter() {

    state.pending = {
        scrap: 0,
        energy: 0
    };

    state.player.hp = 10;

    state.player.x = 0;
    state.player.y = 0;

    state.phase = "explore";

    state.roster.forEach(s => {

        s.down = false;
        s.hp = Math.max(30, s.hp);
        s.cd = 0;
        s.usedRevive = false;

    });

    log(
        "Squad defeated. Pending rewards were lost.",
        "bad"
    );

    log(
        "Your squad returned to the settlement and recovered.",
        "good"
    );

    showEventModal(
        "Expedition Failed",
        "Your squad was overwhelmed by the hostile force.",
        "Pending rewards lost. Previously secured resources and survivors retained.",
        "☠"
    );

    render();
}
function showResult(title,message,rewards,icon){
  $("resultTitle").textContent=title;$("resultText").textContent=message;$("resultRewards").textContent=rewards;$("resultIcon").textContent=icon;$("resultView").classList.remove("hidden");
  $("continueBtn").textContent="Continue expedition";
}
function closeResult(){
  $("resultView").classList.add("hidden");
  if(state.sectorTransition){advanceSector();return;}
  render();
}
function advanceSector() {
    state.sectorIndex++;
    state.sectorTransition = false;
    state.sectorCleared = false;

    state.player.x = 0;
    state.player.y = 0;

    // Restore HP with recovery upgrade bonus.
    const recovery = 20 + (state.player.recoveryBonus || 0);

    state.player.hp = Math.min(
        state.player.maxHp,
        state.player.hp + recovery
    );

    const activeSurvivors = getActiveTeam();

    activeSurvivors.forEach(s => {
        if (s.down || s.hp <= 0) {
            // Revive downed survivors with 30% HP.
            s.hp = Math.max(1, Math.round(s.maxHp * 0.3));
            s.down = false;
        } else {
            // Restore HP to surviving active members.
            s.hp = Math.min(
                s.maxHp,
                s.hp + recovery
            );
        }
    });

    state.player.defending = false;

    state.visited = new Set(["0,0"]);
    state.collected = new Set();
    state.path = [];
    state.currentEnemies = [];
    state.teamCooldownsReset = false;

    // Recover downed survivors.
    state.roster.forEach(s => {
        if (s.down || s.hp <= 0) {
            s.hp = Math.max(1, Math.round(s.maxHp * 0.3));
            s.down = false;
        }
    });

    state.log = [];
    state.eventTiles = {};

    generateSectorEvents();

    log(
        `Deployment started: ${currentSector().name}. Your secured resources and recruited survivors carry forward.`,
        "good"
    );

    saveProgress();
    render();
}
function resetGame(){
  if(!confirm("Start a completely new expedition? This will erase the saved run."))return; state=createGameState();localStorage.removeItem("hollowBattleSaveV2");$("resultView").classList.add("hidden");log("New expedition started.");render();
}
function showEventModal(title, message, detail = "", icon = "✦") {
    $("eventTitle").textContent = title;
    $("eventMessage").textContent = message;
    $("eventDetail").textContent = detail;
    $("eventIcon").textContent = icon;

    $("eventModal").classList.remove("hidden");
}

function closeEventModal() {
    $("eventModal").classList.add("hidden");
}

document.addEventListener("DOMContentLoaded",()=>{
  state=loadProgress()||createGameState();
  // Migration: older saves marked the first sector cleared but had no sector-advance state.
  // Move those saves forward once instead of trapping the player on the completed map.
  if(state.sectorCleared){
    state.sectorIndex=(state.sectorIndex||0)+1;
    state.sectorCleared=false;
    state.sectorTransition=false;
    state.player.x=0;state.player.y=0;
    state.visited=new Set(["0,0"]);
    state.collected=new Set();
    state.path=[];
  }
  if (!Object.keys(state.eventTiles).length) {
        generateSectorEvents();
    }
  document.querySelectorAll("[data-move]").forEach(b=>b.addEventListener("click",()=>move(b.dataset.move)));
  document.querySelectorAll("[data-upgrade]").forEach(button => {
        button.addEventListener("click", () => {
            purchaseUpgrade(button.dataset.upgrade);
        });
    });
  $("findPathBtn").addEventListener("click",()=>showPath(false));
  $("hintBtn").addEventListener("click",()=>showPath(true));
  $("attackBtn").addEventListener("click",playerAttack);
  $("energyAttackBtn").addEventListener("click",useHollowBurst);
  $("defendBtn").addEventListener("click",playerDefend);
  $("escapeBtn").addEventListener("click",playerEscape);
  $("restartBtn").addEventListener("click",resetGame);
  $("continueBtn").addEventListener("click",closeResult);
  $("eventContinueBtn").addEventListener("click", closeEventModal);
  document.addEventListener("keydown",e=>{
    if(state.phase!=="explore"||$("resultView").classList.contains("hidden")===false)return;
    const key=e.key.toLowerCase(),dir=({arrowup:"up",w:"up",arrowdown:"down",s:"down",arrowleft:"left",a:"left",arrowright:"right",d:"right"})[key];
    if(dir){e.preventDefault();move(dir);}
  });
  document.addEventListener("keydown", (e) => {
        const modal = $("eventModal");

        if (
            e.key === "Enter" &&
            modal &&
            !modal.classList.contains("hidden")
        ) {
            e.preventDefault();
            closeEventModal();
        }
    });
  log(state.encounterCount?"Expedition resumed from your saved progress.":"Expedition started. Recruit survivors and reach the extraction point.");render();
});
})(); 
