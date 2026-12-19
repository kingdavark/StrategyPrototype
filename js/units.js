// units.js - Mobile entities: Expedition, Pop (specialized workers), and Settlement

const settlement = {
    x: GameConfig.settlementX,
    y: GameConfig.settlementY,
    foodStock: GameConfig.startingFoodStock,
    unassignedPopulation: GameConfig.startingUnassignedPopulation,
    pops: [],
    expeditions: [],
    localGatherers: 0,   // total workers assigned to local gathering (sum of cell.assignedWorkers)
    foodGatheredToday: 0,      // food collected locally today
    foodConsumedToday: 0,       // food consumed by population last day
    gatheredDaily: 0,     // aggiunto
    consumedDaily: 0,     // food eaten from the ration by the people at the settlement, last day
    cell: null,           // grid cell occupied by the settlement ({ cx, cy }), set in main.js create(); informational only

    // Starvation and growth (daily cycle in main.js, expedition starvation in Expedition)
    starvationAccumulator: 0,  // fractional deaths at the settlement carried to the next day
    growthAccumulator: 0,      // fractional births carried to the next day
    unfedToday: 0,             // people left without a ration at the last daily check (for the "Famine" status)
    starvedToday: 0,           // deaths by starvation during the current day (settlement and expeditions)
    starvedDaily: 0,           // deaths by starvation in the last completed day
    bornDaily: 0               // births in the last completed day
};

// Total settlement population: unassigned individuals + all pop workers (local and expeditions).
function getSettlementPopulation() {
    let total = settlement.unassignedPopulation;
    for (const pop of settlement.pops) total += pop.totalWorkers;
    return total;
}

// People who eat from the settlement ration: unassigned, available gatherers, local workers
// and members of the expeditions resting at the settlement (also those waiting for provisions).
// Expeditions away eat their own reserves.
function getSettlementPresentPopulation() {
    let total = settlement.unassignedPopulation;
    for (const pop of settlement.pops) total += pop.availableWorkers + pop.localWorkers;
    for (const exp of settlement.expeditions) {
        if (exp.state === 'resting') total += exp.workerCount;
    }
    return total;
}

// Days of reserve: food stock divided by the daily need of the total population (null with no population).
function getReserveDays() {
    const dailyNeed = getSettlementPopulation() * GameConfig.foodConsumptionPerPersonPerDay;
    if (dailyNeed <= 0) return null;
    return settlement.foodStock / dailyNeed;
}

// Message for the player: temporary on-screen message (main.js) plus console.
function notifyPlayer(text) {
    console.warn(text);
    if (typeof showTempMessage === 'function') showTempMessage(text);
}

// Effective local gathering radius in km: hoursWalkingRadius of walking starting from the settlement border.
function getEffectiveLocalGatherRadiusKm() {
    return getSettlementRadiusKm(getSettlementPopulation()) + getLocalGatherRadiusKm();
}

// True if the world point (pixels) lies inside the effective local gathering radius (circular test in km).
function isInsideLocalRadius(x, y) {
    const distKm = getDistanceKm(Phaser.Math.Distance.Between(settlement.x, settlement.y, x, y));
    return distKm <= getEffectiveLocalGatherRadiusKm();
}

class Pop {
    constructor(type) {
        this.type = type;
        this.totalWorkers = 0;
        this.availableWorkers = 0;
        this.assignedWorkers = 0;
        this.localWorkers = 0;      // workers assigned to local cells
    }

    addWorkers(count) {
        this.totalWorkers += count;
        this.availableWorkers += count;
    }

    takeWorkers(count) {
        const taken = Math.min(count, this.availableWorkers);
        this.availableWorkers -= taken;
        this.assignedWorkers += taken;
        return taken;
    }

    returnWorkers(count) {
        this.assignedWorkers -= count;
        this.availableWorkers += count;
    }
}

class Expedition {
    constructor(id, popType, workerCount, startX, startY, areaX, areaY, settlementRef) {
        this.id = id;
        this.popType = popType;
        this.workerCount = workerCount;
        this.x = startX;
        this.y = startY;
        this.targetX = areaX;
        this.targetY = areaY;
        this.speed = getExpeditionSpeed();
        this.state = 'travellingToArea';
        this.maxCapacity = workerCount * GameConfig.maxCapacityPerWorker;
        this.inventory = { provisions: 0, food: 0 };
        this.areaCenter = { x: areaX, y: areaY };
        this.settlementRef = settlementRef;
        this.cooldownRemaining = 0;
        this.lastCellEvaluation = 0;
        this.isForced = false;
        this.useAssignedArea = true;
        this.toBeDisbanded = false;
        this.tripStartGameTime = null;
        this.starvationAccumulator = 0;    // fractional deaths while away with no reserves
        this.waitingForProvisions = false; // resting sub-state: no valid cell covered by the available provisions
        this.pendingTarget = null;         // destination chosen with a right-click while resting ({ x, y }), or null
    }

    // True while the expedition is away from the settlement (it eats its own reserves, not the ration)
    isAway() {
        return this.state !== 'resting';
    }

    // Consume reserves: provisions first, then the carried food
    consumeReserves(amount) {
        const fromProvisions = Math.min(amount, this.inventory.provisions);
        this.inventory.provisions -= fromProvisions;
        const rest = amount - fromProvisions;
        if (rest > 0) this.inventory.food = Math.max(0, this.inventory.food - rest);
    }

    // Cost of the trip back to the settlement from the current position (pure cost, no safety margin)
    getReturnCost() {
        const distToSettlement = Phaser.Math.Distance.Between(this.x, this.y, this.settlementRef.x, this.settlementRef.y);
        return this.workerCount * getTravelConsumptionPerSec() * (distToSettlement / getExpeditionSpeed());
    }

    // Remove up to n members (starvation). Updates the Pop counters and the capacity; what exceeds the
    // new capacity is lost (food first, then provisions). At 0 members the expedition is removed with
    // its content. Returns the number of members removed.
    removeMembers(n) {
        const removed = Math.min(n, this.workerCount);
        if (removed <= 0) return 0;
        this.workerCount -= removed;
        const pop = this.settlementRef.pops.find(p => p.type === this.popType);
        if (pop) {
            pop.totalWorkers -= removed;
            pop.assignedWorkers -= removed;
        }
        this.maxCapacity = this.workerCount * GameConfig.maxCapacityPerWorker;
        let excess = this.inventory.food + this.inventory.provisions - this.maxCapacity;
        if (excess > 0) {
            const lostFood = Math.min(excess, this.inventory.food);
            this.inventory.food -= lostFood;
            excess -= lostFood;
            if (excess > 0) this.inventory.provisions = Math.max(0, this.inventory.provisions - excess);
        }
        if (this.workerCount <= 0) {
            this.inventory.food = 0;
            this.inventory.provisions = 0;
            const index = this.settlementRef.expeditions.indexOf(this);
            if (index > -1) this.settlementRef.expeditions.splice(index, 1);
        }
        return removed;
    }

    // Starvation away from the settlement: with provisions and food at zero, members die at
    // starvationDeathRate per day, spread over game time, with fractional deaths accumulated.
    // Returns true if the expedition perished.
    applyStarvation(delta) {
        if (!GameConfig.starvationEnabled || !this.isAway() || this.inventory.provisions > 0 || this.inventory.food > 0) {
            this.starvationAccumulator = 0;
            return false;
        }
        this.starvationAccumulator += this.workerCount * GameConfig.starvationDeathRate * delta / GameConfig.dayLengthSeconds;
        const deaths = Math.floor(this.starvationAccumulator + 1e-9);
        if (deaths <= 0) return false;
        this.starvationAccumulator -= deaths;
        const removed = this.removeMembers(deaths);
        this.settlementRef.starvedToday += removed;
        if (this.workerCount <= 0) {
            notifyPlayer(`Expedition ${this.id} perished`);
            return true;
        }
        notifyPlayer(`Expedition ${this.id} lost ${removed} worker${removed > 1 ? 's' : ''} to starvation`);
        return false;
    }

    // True if the expedition is away with no provisions and no food left
    isStarving() {
        return this.isAway() && this.inventory.provisions <= 0 && this.inventory.food <= 0;
    }

    // Net food per worker per game day gathering at the given density (gathering consumption included)
    getNetYieldPerDay(density) {
        return GameConfig.baseGatherRate * density * GameConfig.dayLengthSeconds -
            GameConfig.gatheringConsumptionMultiplier * GameConfig.foodConsumptionPerPersonPerDay;
    }

    // Cell score: expected net food per worker per day over the horizon H (game days) if the expedition
    // moves from (fromX, fromY) to the cell. Walking time yields nothing and costs travel food; a cell
    // farther from the settlement also lengthens the final trip home (a closer one shortens it).
    // score = [net * (H - walk) - travelCost * walk - travelCost * extraReturn] / H
    scoreCell(cx, cy, fromX, fromY) {
        const cell = getCell(cx, cy);
        const center = cellToWorld(cx, cy);
        const kmPerDay = GameConfig.walkingSpeedKmh * 24;
        const walkDays = getDistanceKm(Phaser.Math.Distance.Between(fromX, fromY, center.x, center.y)) / kmPerDay;
        const homeFromCellKm = getDistanceKm(Phaser.Math.Distance.Between(center.x, center.y, this.settlementRef.x, this.settlementRef.y));
        const homeFromHereKm = getDistanceKm(Phaser.Math.Distance.Between(fromX, fromY, this.settlementRef.x, this.settlementRef.y));
        const extraReturnDays = (homeFromCellKm - homeFromHereKm) / kmPerDay;
        const travelCostPerDay = GameConfig.travelConsumptionMultiplier * GameConfig.foodConsumptionPerPersonPerDay;
        const h = getCellScoreHorizonDays();
        const net = this.getNetYieldPerDay(cell.forageDensity);
        return (net * (h - walkDays) - travelCostPerDay * walkDays - travelCostPerDay * extraReturnDays) / h;
    }

    // Expedition area radius in km (follows walking speed and areaRadiusHours live)
    getAreaRadiusKm() {
        return getExpeditionAreaRadiusKm();
    }

    // Circle (world pixels for the center, km for the radius) inside which the expedition looks for cells:
    // - assigned area: fixed circle around areaCenter
    // - automatic, gathering: circle around the expedition, moving with it
    // - automatic, departing from the settlement (resting): circle around the settlement,
    //   enlarged by the effective local radius
    getSearchCircle() {
        const radiusKm = this.getAreaRadiusKm();
        if (this.useAssignedArea) {
            return { x: this.areaCenter.x, y: this.areaCenter.y, radiusKm };
        }
        if (this.state === 'resting') {
            return { x: this.settlementRef.x, y: this.settlementRef.y, radiusKm: getEffectiveLocalGatherRadiusKm() + radiusKm };
        }
        return { x: this.x, y: this.y, radiusKm };
    }

    // Best candidate cell inside the circle (centerX, centerY, radiusKm), scored from (fromX, fromY).
    // Candidate: center inside the circle (circular test in km), outside the effective local radius,
    // not fully urbanized, density above the expedition break-even and score > 0.
    // With maxProvisions, also: the minimum departure provisions for the cell (round trip from the
    // settlement, no safety margin) must be lower than maxProvisions.
    // The loop runs on a bounding box only as an optimization.
    findBestCell(centerX, centerY, radiusKm, fromX, fromY, maxProvisions = Infinity) {
        const centerCell = worldToCell(centerX, centerY);
        const radiusPx = radiusKm * GameConfig.pixelsPerKm;
        const cellRadius = Math.ceil(radiusPx / HEX_VERTICAL_SPACING_PX) + 1;
        const breakEven = getExpeditionBreakEvenDensity();
        let bestScore = 0;   // only positive scores are valid
        let bestCx = -1, bestCy = -1;

        for (let dy = -cellRadius; dy <= cellRadius; dy++) {
            for (let dx = -cellRadius; dx <= cellRadius; dx++) {
                const cx = centerCell.cx + dx;
                const cy = centerCell.cy + dy;
                if (cx < 0 || cx >= GRID_COLS || cy < 0 || cy >= GRID_ROWS) continue;
                const cell = getCell(cx, cy);
                if (cell.forageDensity <= breakEven) continue;
                if (cell.urbanizedFraction >= 1) continue;
                const center = cellToWorld(cx, cy);
                const distFromCenterKm = getDistanceKm(Phaser.Math.Distance.Between(centerX, centerY, center.x, center.y));
                if (distFromCenterKm > radiusKm) continue;
                if (isInsideLocalRadius(center.x, center.y)) continue;
                if (maxProvisions !== Infinity) {
                    const homeKm = getDistanceKm(Phaser.Math.Distance.Between(this.settlementRef.x, this.settlementRef.y, center.x, center.y));
                    if (getMinDepartureProvisions(this.workerCount, homeKm) >= maxProvisions) continue;
                }
                const score = this.scoreCell(cx, cy, fromX, fromY);
                if (score > bestScore) {
                    bestScore = score;
                    bestCx = cx;
                    bestCy = cy;
                }
            }
        }
        return { cx: bestCx, cy: bestCy, score: bestScore };
    }

    // Best cell for the current mode, scored from the expedition's own position
    // (optionally only among the cells covered by maxProvisions).
    findTargetCell(maxProvisions = Infinity) {
        const circle = this.getSearchCircle();
        return this.findBestCell(circle.x, circle.y, circle.radiusKm, this.x, this.y, maxProvisions);
    }

    // Wait at the settlement for provisions (resting sub-state). Message only when entering the wait.
    enterWaitingForProvisions() {
        if (!this.waitingForProvisions) {
            this.waitingForProvisions = true;
            notifyPlayer(`Expedition ${this.id} waiting: not enough provisions`);
        }
        this.cooldownRemaining = GameConfig.dayLengthSeconds * GameConfig.restMultiplier;
    }

    // End of rest: choose the destination and take provisions from the settlement stock.
    // - destination chosen with a right-click while resting (pendingTarget), or the best cell of the
    //   search circle; without enough provisions the search falls back to a closer covered cell;
    // - a non-forced expedition departs only if the provisions taken exceed the pure round-trip cost,
    //   otherwise it waits for provisions; forced expeditions always depart;
    // - with no valid cell at all it retries later, without a message.
    tryDepart() {
        const available = Math.min(this.settlementRef.foodStock, this.maxCapacity);
        let target;
        if (this.pendingTarget) {
            target = this.pendingTarget;
        } else {
            const best = this.findTargetCell();
            if (best.cx < 0) {
                this.waitingForProvisions = false;
                this.cooldownRemaining = GameConfig.dayLengthSeconds * GameConfig.restMultiplier;
                return;
            }
            let chosen = best;
            if (!this.isForced) {
                const covered = this.findTargetCell(available);
                if (covered.cx < 0) {
                    this.enterWaitingForProvisions();
                    return;
                }
                if (covered.cx !== best.cx || covered.cy !== best.cy) {
                    console.log(`Expedition ${this.id}: not enough provisions for cell (${best.cx},${best.cy}), falling back to (${covered.cx},${covered.cy}).`);
                }
                chosen = covered;
            }
            target = cellToWorld(chosen.cx, chosen.cy);
        }

        const distKm = getDistanceKm(Phaser.Math.Distance.Between(this.settlementRef.x, this.settlementRef.y, target.x, target.y));
        const taken = Math.min(getProvisionsNeeded(this.workerCount, distKm), this.settlementRef.foodStock, this.maxCapacity);
        if (!this.isForced && !(taken > getMinDepartureProvisions(this.workerCount, distKm))) {
            this.enterWaitingForProvisions();
            return;
        }
        this.inventory.provisions = taken;
        this.settlementRef.foodStock -= taken;
        this.targetX = target.x;
        this.targetY = target.y;
        this.tripStartGameTime = gameTimeSec;
        this.waitingForProvisions = false;
        this.pendingTarget = null;
        this.state = 'travellingToArea';
    }

    // Leave the current cell (exhausted, under the break-even, urbanized or now local):
    // move to the best valid cell if there is one, otherwise go back to the settlement.
    moveToBestCellOrReturn() {
        const best = this.findTargetCell();
        if (best.cx >= 0) {
            const target = cellToWorld(best.cx, best.cy);
            this.targetX = target.x;
            this.targetY = target.y;
            this.state = 'movingToCell';
        } else {
            this.targetX = this.settlementRef.x;
            this.targetY = this.settlementRef.y;
            this.state = 'returningToSettlement';
        }
    }

    update(delta) {
        // dynamic capacity and speed
        this.maxCapacity = this.workerCount * GameConfig.maxCapacityPerWorker;
        this.speed = getExpeditionSpeed();

        // --- RESTING ---
        if (this.state === 'resting') {
            this.cooldownRemaining -= delta;
            if (this.cooldownRemaining <= 0) {
                this.cooldownRemaining = 0;
                // The expedition is at the settlement while resting, so the search starts from there
                this.tryDepart();
            }
            return;
        }

        // --- TRAVELLING / MOVING / RETURNING ---
        if (this.state === 'travellingToArea' || this.state === 'movingToCell' || this.state === 'returningToSettlement') {
            // Travel consumption (also on the way back): provisions first, then the carried food
            this.consumeReserves(this.workerCount * getTravelConsumptionPerSec() * delta);
            if (this.applyStarvation(delta)) return;

            // Go back if the reserves only cover the trip back (same rule as return condition 2),
            // unless forced or already returning
            if (this.state !== 'returningToSettlement' && !this.isForced &&
                this.inventory.provisions + this.inventory.food <= this.getReturnCost()) {
                this.targetX = this.settlementRef.x;
                this.targetY = this.settlementRef.y;
                this.state = 'returningToSettlement';
                return;
            }

            const dx = this.targetX - this.x;
            const dy = this.targetY - this.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            const step = this.speed * delta;

            // Arrived when the remaining distance fits in this frame's step
            if (dist <= step) {
                this.x = this.targetX;
                this.y = this.targetY;
                if (this.state === 'travellingToArea' || this.state === 'movingToCell') {
                    this.state = 'gathering';
                } else if (this.state === 'returningToSettlement') {
                    if (this.toBeDisbanded) {
                        this.settlementRef.foodStock += this.inventory.food;
                        this.inventory.food = 0;
                        this.inventory.provisions = 0;
                        const pop = this.settlementRef.pops.find(p => p.type === this.popType);
                        if (pop) pop.returnWorkers(this.workerCount);
                        const index = this.settlementRef.expeditions.indexOf(this);
                        if (index > -1) this.settlementRef.expeditions.splice(index, 1);
                        return;
                    }
                    this.settlementRef.foodStock += this.inventory.food;
                    this.inventory.food = 0;
                    this.inventory.provisions = 0;
                    const tripDuration = gameTimeSec - this.tripStartGameTime;
                    this.cooldownRemaining = getRestDuration(tripDuration);
                    this.waitingForProvisions = false;
                    this.state = 'resting';
                }
                return;
            }
            const ratio = step / dist;
            this.x += dx * ratio;
            this.y += dy * ratio;
            return;
        }

        // --- GATHERING ---
        if (this.state === 'gathering') {
            // Gathering consumption: provisions first, then food when provisions run out
            this.consumeReserves(this.workerCount * getGatheringConsumptionPerSec() * delta);
            if (this.applyStarvation(delta)) return;

            // Current cell (used for return conditions and gathering)
            const cell = worldToCell(this.x, this.y);
            const cellData = getCell(cell.cx, cell.cy);
            // A cell inside the local radius is off-limits: for the expedition it counts as exhausted
            const cellCenter = cellToWorld(cell.cx, cell.cy);
            const isLocalCell = isInsideLocalRadius(cellCenter.x, cellCenter.y);
            const density = (cellData && !isLocalCell) ? cellData.forageDensity : 0;
            const urbanized = cellData ? (cellData.urbanizedFraction || 0) : 0;

            // Return conditions (any is sufficient)
            // a. Inventory full
            if (this.inventory.food + this.inventory.provisions >= this.maxCapacity) {
                this.targetX = this.settlementRef.x;
                this.targetY = this.settlementRef.y;
                this.state = 'returningToSettlement';
                return;
            }
            // b. Insufficient reserves for the return trip (no safety margin)
            if (!this.isForced) {
                if (this.inventory.food + this.inventory.provisions <= this.getReturnCost()) {
                    this.targetX = this.settlementRef.x;
                    this.targetY = this.settlementRef.y;
                    this.state = 'returningToSettlement';
                    return;
                }
            }
            // c. Current cell no longer worth gathering (re-evaluated every tick because density changes):
            // exhausted, at or under the expedition break-even, fully urbanized or now inside the local
            // radius. First look for another valid cell; go back only if there is none.
            if (density <= getExpeditionBreakEvenDensity() || urbanized >= 1) {
                this.moveToBestCellOrReturn();
                return;
            }

            // Periodic evaluation: switch if the best candidate scores more than the current cell's
            // net yield (its score: no walking, no extra return) times cellSwitchScoreThreshold
            this.lastCellEvaluation += delta;
            if (this.lastCellEvaluation >= GameConfig.cellEvaluationInterval) {
                this.lastCellEvaluation = 0;
                const currentScore = this.getNetYieldPerDay(density);
                const best = this.findTargetCell();
                if (best.cx >= 0 && (best.cx !== cell.cx || best.cy !== cell.cy) &&
                    best.score > currentScore * GameConfig.cellSwitchScoreThreshold) {
                    const target = cellToWorld(best.cx, best.cy);
                    this.targetX = target.x;
                    this.targetY = target.y;
                    this.state = 'movingToCell';
                    return;
                }
            }

            // Gather from the exact current cell (density reduction scaled to the free area)
            const gatherRate = GameConfig.baseGatherRate * density * delta * this.workerCount;
            this.inventory.food += gatherRate;
            const densityReduction = gatherRate * GameConfig.densityReductionPerFood / (1 - urbanized);
            reduceCellDensity(cellData, densityReduction);
        }
    }
}

const expeditions = settlement.expeditions;