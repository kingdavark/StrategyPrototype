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
    consumedDaily: 0,     // aggiunto
    cell: null            // grid cell occupied by the settlement ({ cx, cy }), set in main.js create(); informational only
};

// Total settlement population: unassigned individuals + all pop workers (local and expeditions).
function getSettlementPopulation() {
    let total = settlement.unassignedPopulation;
    for (const pop of settlement.pops) total += pop.totalWorkers;
    return total;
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
    }

    cellScore(cx, cy) {
        const cell = getCell(cx, cy);
        if (!cell) return -Infinity;
        if (cell.urbanizedFraction >= 1) return -Infinity;
        const density = cell.forageDensity;
        if (density <= 0) return -Infinity;
        const center = cellToWorld(cx, cy);
        if (isInsideLocalRadius(center.x, center.y)) return -Infinity;
        const distPx = Phaser.Math.Distance.Between(this.x, this.y, center.x, center.y);
        const distKm = getDistanceKm(distPx);
        return density * GameConfig.cellScoreDensityWeight - distKm * GameConfig.cellScoreDistanceWeight;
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
    // density > 0 and not fully urbanized. The loop runs on a bounding box only as an optimization.
    findBestCell(centerX, centerY, radiusKm, fromX, fromY) {
        const centerCell = worldToCell(centerX, centerY);
        const radiusPx = radiusKm * GameConfig.pixelsPerKm;
        const cellRadius = Math.ceil(radiusPx / HEX_VERTICAL_SPACING_PX) + 1;
        let bestScore = -Infinity;
        let bestCx = -1, bestCy = -1;

        for (let dy = -cellRadius; dy <= cellRadius; dy++) {
            for (let dx = -cellRadius; dx <= cellRadius; dx++) {
                const cx = centerCell.cx + dx;
                const cy = centerCell.cy + dy;
                if (cx < 0 || cx >= GRID_COLS || cy < 0 || cy >= GRID_ROWS) continue;
                const cell = getCell(cx, cy);
                const density = cell.forageDensity;
                if (density <= 0) continue;
                if (cell.urbanizedFraction >= 1) continue;
                const center = cellToWorld(cx, cy);
                const distFromCenterKm = getDistanceKm(Phaser.Math.Distance.Between(centerX, centerY, center.x, center.y));
                if (distFromCenterKm > radiusKm) continue;
                if (isInsideLocalRadius(center.x, center.y)) continue;
                const distKm = getDistanceKm(Phaser.Math.Distance.Between(fromX, fromY, center.x, center.y));
                const score = density * GameConfig.cellScoreDensityWeight - distKm * GameConfig.cellScoreDistanceWeight;
                if (score > bestScore) {
                    bestScore = score;
                    bestCx = cx;
                    bestCy = cy;
                }
            }
        }
        return { cx: bestCx, cy: bestCy, score: bestScore };
    }

    // Best cell for the current mode, scored from the expedition's own position.
    findTargetCell() {
        const circle = this.getSearchCircle();
        return this.findBestCell(circle.x, circle.y, circle.radiusKm, this.x, this.y);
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
                let targetDist = 0;
                let targetFound = false;

                // The expedition is at the settlement while resting, so the search starts from there
                const best = this.findTargetCell();
                if (best.cx >= 0) {
                    const target = cellToWorld(best.cx, best.cy);
                    targetDist = Phaser.Math.Distance.Between(this.settlementRef.x, this.settlementRef.y, target.x, target.y);
                    targetFound = true;
                    this.targetX = target.x;
                    this.targetY = target.y;
                }

                if (targetFound) {
                    const needed = getProvisionsNeeded(this.workerCount, getDistanceKm(targetDist));
                    const taken = Math.min(needed, this.settlementRef.foodStock, this.maxCapacity);
                    this.inventory.provisions = taken;
                    this.settlementRef.foodStock -= taken;
                    this.tripStartGameTime = gameTimeSec;
                    this.state = 'travellingToArea';
                } else {
                    this.cooldownRemaining = GameConfig.dayLengthSeconds * GameConfig.restMultiplier;
                }
            }
            return;
        }

        // --- TRAVELLING / MOVING / RETURNING ---
        if (this.state === 'travellingToArea' || this.state === 'movingToCell' || this.state === 'returningToSettlement') {
            const consumed = this.workerCount * getTravelConsumptionPerSec() * delta;
            this.inventory.provisions -= consumed;
            if (this.inventory.provisions < 0) this.inventory.provisions = 0;

            // Return early if provisions exhausted and not forced (but only if not already returning)
            if (this.state !== 'returningToSettlement' && !this.isForced && this.inventory.provisions <= 0) {
                this.inventory.provisions = 0;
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
            const consumed = this.workerCount * getGatheringConsumptionPerSec() * delta;
            if (this.inventory.provisions > 0) {
                this.inventory.provisions -= consumed;
                if (this.inventory.provisions < 0) {
                    this.inventory.food += this.inventory.provisions; // overflow into food
                    this.inventory.provisions = 0;
                }
            } else {
                this.inventory.food -= consumed;
            }
            if (this.inventory.food < 0) this.inventory.food = 0;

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
                const distToSettlement = Phaser.Math.Distance.Between(this.x, this.y, this.settlementRef.x, this.settlementRef.y);
                const returnThreshold = this.workerCount * getTravelConsumptionPerSec() * (distToSettlement / getExpeditionSpeed());
                if (this.inventory.food + this.inventory.provisions <= returnThreshold) {
                    this.targetX = this.settlementRef.x;
                    this.targetY = this.settlementRef.y;
                    this.state = 'returningToSettlement';
                    return;
                }
            }
            // c. Net gather rate not convenient (re-evaluated every tick because density changes)
            if (density > 0 && GameConfig.baseGatherRate * density <= getGatheringConsumptionPerSec()) {
                this.targetX = this.settlementRef.x;
                this.targetY = this.settlementRef.y;
                this.state = 'returningToSettlement';
                return;
            }

            this.lastCellEvaluation += delta;
            if (this.lastCellEvaluation >= GameConfig.cellEvaluationInterval) {
                this.lastCellEvaluation = 0;
                const current = worldToCell(this.x, this.y);
                const currentScore = this.cellScore(current.cx, current.cy);

                const best = this.findTargetCell();

                if (best.cx >= 0 && best.score > currentScore * GameConfig.cellSwitchScoreThreshold && getCell(best.cx, best.cy).forageDensity >= GameConfig.cellAbandonThreshold) {
                    const target = cellToWorld(best.cx, best.cy);
                    this.targetX = target.x;
                    this.targetY = target.y;
                    this.state = 'movingToCell';
                    return;
                }
            }

            if (density > 0 && urbanized < 1) {
                const gatherRate = GameConfig.baseGatherRate * density * delta * this.workerCount;
                this.inventory.food += gatherRate;
                const densityReduction = gatherRate * GameConfig.densityReductionPerFood / (1 - urbanized);
                reduceCellDensity(cellData, densityReduction);
            } else {
                const best = this.findTargetCell();
                if (best.cx >= 0 && getCell(best.cx, best.cy).forageDensity > 0) {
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
        }
    }
}

const expeditions = settlement.expeditions;