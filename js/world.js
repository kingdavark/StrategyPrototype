// world.js - Spatial grid and density layers for natural resources
// Uses a point-top hexagonal grid (via the rexBoard plugin) to store density values.

// ---- Hexagon geometry (derived from GameConfig) ----
// hexCenterDistanceKm defines the world size of a cell (km between adjacent centers).
// pixelsPerKm defines the visual size (pixels per km).
const HEX_RADIUS_PX = getHexRadiusPx();                                          // vertex-to-center, ~11.55 px
const HEX_WIDTH_PX = GameConfig.hexCenterDistanceKm * GameConfig.pixelsPerKm;    // side-to-side (= 1 km)
const HEX_HEIGHT_PX = 2 * HEX_RADIUS_PX;                                         // vertex-to-vertex (= 2/sqrt(3) km)
const HEX_VERTICAL_SPACING_PX = HEX_HEIGHT_PX * 0.75;                            // row spacing for point-top (= 1.5 * R)

// Grid size in hex tiles, sized to cover the world window.
const GRID_COLS = Math.ceil(GameConfig.worldWidth / HEX_WIDTH_PX) + 1;
const GRID_ROWS = Math.ceil(GameConfig.worldHeight / HEX_VERTICAL_SPACING_PX) + 1;

// ---- rexBoard references (created by initHexBoard) ----
let hexGrid = null;
let hexBoard = null;

// ---- Grid data structure ----
// A 2D array of cell objects, indexed by tile coordinates [cy][cx],
// where cx = q (column) and cy = r (row) in axial hex coordinates.
const grid = [];

// ---- Functions ----

// Create the rexBoard hexagon grid and board. Must be called once, in create().
function initHexBoard(scene) {
    hexGrid = scene.rexBoard.add.hexagonGrid({
        x: 0,
        y: 0,
        size: HEX_RADIUS_PX,   // vertex-to-center distance; rexBoard derives cellWidth/cellHeight
        staggeraxis: 'x',      // pointy-top orientation
        staggerindex: 'odd'
    });
    hexBoard = scene.rexBoard.add.board({
        grid: hexGrid,
        width: GRID_COLS,
        height: GRID_ROWS
    });
}

// Convert world pixel coordinates to hex tile coordinates (q, r).
function worldToCell(worldX, worldY) {
    const tile = hexBoard.worldXYToTileXY(worldX, worldY);
    return { cx: tile.x, cy: tile.y };
}

// Convert hex tile coordinates (q, r) to the world pixel center of the cell.
function cellToWorld(cx, cy) {
    const world = hexBoard.tileXYToWorldXY(cx, cy);
    return { x: world.x, y: world.y };
}

// Get the cell at given grid coordinates. Creates it if it doesn't exist.
function getCell(cx, cy) {
    if (!grid[cy]) {
        grid[cy] = [];
    }
    if (!grid[cy][cx]) {
        grid[cy][cx] = {
            cx: cx,
            cy: cy,
            entities: [],
            forageDensity: 0.0,
            forageDensityMax: 0.0,  // cap T of forageDensity (regrowth target); set together with the initial density
            assignedWorkers: 0,
            foodGatheredToday: 0,   // food gathered by local workers today
            gatheredDaily: 0,
            alertLevel: 0,          // 0 none, 1 yellow, 2 orange, 3 red, 4 black (set by updateCellAlerts in main.js)
            warningShown: false,    // whether the console alert was already logged for the current alert state
            urbanizedFraction: 0    // fraction of the cell covered by a settlement (0..1)
        };
    }
    return grid[cy][cx];
}

// Initialize the hex grid and populate all cells within the visible area.
function createGrid(scene) {
    initHexBoard(scene);
    for (let cy = 0; cy < GRID_ROWS; cy++) {
        for (let cx = 0; cx < GRID_COLS; cx++) {
            getCell(cx, cy); // ensures the cell exists
        }
    }
}

// Set initial forage density values to create visible "food zones".
// This is a simple procedural generation: a few patches of high density.
function initializeForageDensity() {
    // Helper to set density for a circular patch (distance measured in pixels between hex centers)
    function setPatch(centerCX, centerCY, radiusCells, peakDensity) {
        const center = cellToWorld(centerCX, centerCY);
        const radiusPx = radiusCells * HEX_WIDTH_PX;
        for (let cy = 0; cy < GRID_ROWS; cy++) {
            for (let cx = 0; cx < GRID_COLS; cx++) {
                const cellWorld = cellToWorld(cx, cy);
                const dist = Math.sqrt((cellWorld.x - center.x) ** 2 + (cellWorld.y - center.y) ** 2);
                if (dist <= radiusPx) {
                    const cell = getCell(cx, cy);
                    // Linear falloff from peak at center to 0 at edge
                    const density = peakDensity * (1 - dist / radiusPx);
                    cell.forageDensity = Math.max(cell.forageDensity, density);
                }
            }
        }
    }

    // Define some food patches (centerX, centerY, radius, peakDensity)
    setPatch(5, 3, 4, 0.9);    // Large rich patch
    setPatch(14, 7, 3, 0.7);   // Medium patch
    setPatch(3, 9, 2, 0.5);    // Small patch
    setPatch(10, 2, 2, 0.4);   // Sparse patch
    setPatch(17, 4, 3, 0.8);   // Another rich patch

    // The cap of each cell equals its initial density (a cell with cap 0 stays at 0).
    // Whoever sets a cell's density (future map tools, M2) must also set its cap.
    for (let cy = 0; cy < GRID_ROWS; cy++) {
        for (let cx = 0; cx < GRID_COLS; cx++) {
            const cell = getCell(cx, cy);
            cell.forageDensityMax = cell.forageDensity;
        }
    }
}

// ---- Forage regrowth and sustainability (per-cell formulas, independent from the UI) ----
// Time is always in game days: deltaSec / dayLengthSeconds. Densities are 0..1.

// Regrowth speed r of a cell (fraction of its cap per day). Read cell by cell: in the future
// terrain and climate will modify it.
function getCellRegenRate(cell) {
    return GameConfig.forageRegenRate;
}

// Logistic regrowth towards the cell cap, applied to every cell on every update
// (also while workers or expeditions are gathering). No cooldown, no minimum threshold.
function updateForageRegeneration(deltaSec) {
    if (deltaSec <= 0) return;
    const days = deltaSec / GameConfig.dayLengthSeconds;
    for (let cy = 0; cy < GRID_ROWS; cy++) {
        for (let cx = 0; cx < GRID_COLS; cx++) {
            const cell = getCell(cx, cy);
            const cap = cell.forageDensityMax;
            const d = cell.forageDensity;
            if (cap > 0 && d > 0 && cell.urbanizedFraction < 1) {
                const r = getCellRegenRate(cell);
                cell.forageDensity = Math.min(cap, d + r * d * (1 - d / cap) * days);
            }
        }
    }
}

// A cell can be harvested and regrows only if it is not fully urbanized and has a cap above zero.
function isCellProductive(cell) {
    return cell.forageDensityMax > 0 && cell.urbanizedFraction < 1;
}

// e: relative density reduction per day for each worker (urbanization-scaled). Null if the cell is not productive.
function getCellGatherReductionPerDay(cell) {
    if (!isCellProductive(cell)) return null;
    return GameConfig.baseGatherRate * GameConfig.dayLengthSeconds * GameConfig.densityReductionPerFood / (1 - cell.urbanizedFraction);
}

// a = r - e*w: net growth speed (per day) with w workers. Null if the cell is not productive.
function getCellNetRate(cell, workers) {
    const e = getCellGatherReductionPerDay(cell);
    if (e === null) return null;
    return getCellRegenRate(cell) - e * workers;
}

// Equilibrium density D* with w workers: T*a/r if a > 0, otherwise 0 (the cell tends to zero).
function getCellEquilibrium(cell, workers) {
    const a = getCellNetRate(cell, workers);
    if (a === null) return null;
    const r = getCellRegenRate(cell);
    return (a > 0 && r > 0) ? cell.forageDensityMax * a / r : 0;
}

// Exploitation limit r/e, in workers: beyond it the cell is depleted. Null if not productive.
function getCellExploitLimit(cell) {
    const e = getCellGatherReductionPerDay(cell);
    if (e === null || e <= 0) return null;
    return getCellRegenRate(cell) / e;
}

// Daily food yield at the equilibrium density with w workers.
function getCellEquilibriumYield(cell, workers) {
    const eq = getCellEquilibrium(cell, workers);
    if (eq === null) return null;
    return GameConfig.baseGatherRate * GameConfig.dayLengthSeconds * workers * eq;
}

// Net density change per day (density units) with w workers: a*D - b*D^2, with b = r/T.
function getCellDailyTrend(cell, workers) {
    const a = getCellNetRate(cell, workers);
    if (a === null) return 0;
    const d = cell.forageDensity;
    const b = getCellRegenRate(cell) / cell.forageDensityMax;
    return a * d - b * d * d;
}

// Extra food per day gained by adding one worker (at the current density).
function getCellExtraWorkerYield(cell) {
    if (!isCellProductive(cell)) return 0;
    return GameConfig.baseGatherRate * GameConfig.dayLengthSeconds * cell.forageDensity;
}

// Forecast of the time to fall to density level L with w workers.
// Returns { type, days, equilibrium }, type being:
//   'none'       no forecast (no workers, not productive, invalid level)
//   'below'      the density is already at or below L
//   'stabilizes' the equilibrium stays at or above L: L is never reached (equilibrium = D*)
//   'days'       days to reach L
const NET_RATE_EPSILON = 1e-9;   // |a| below this: use the a = 0 formula (the general one is 0/0)
function getCellDaysToDensity(cell, workers, level) {
    const none = { type: 'none', days: null, equilibrium: null };
    if (workers <= 0 || level <= 0 || !isCellProductive(cell)) return none;
    const d = cell.forageDensity;
    if (d <= level) return { type: 'below', days: 0, equilibrium: getCellEquilibrium(cell, workers) };

    const a = getCellNetRate(cell, workers);
    const eq = getCellEquilibrium(cell, workers);
    if (eq >= level) return { type: 'stabilizes', days: null, equilibrium: eq };

    const b = getCellRegenRate(cell) / cell.forageDensityMax;
    let days;
    if (Math.abs(a) < NET_RATE_EPSILON) {
        days = (1 / b) * (1 / level - 1 / d);
    } else {
        const arg = level * (a - b * d) / (d * (a - b * level));
        if (!(arg > 0) || !isFinite(arg)) return none;
        days = Math.log(arg) / a;
    }
    if (!isFinite(days) || days < 0) return none;
    return { type: 'days', days: days, equilibrium: eq };
}

// Maximum sustainable daily yield of a cell (reached with r/(2e) workers): T*r*(1-u)/(4*densityReductionPerFood).
// Cells are summed in main.js to get the sustainable capacity of the local area.
function getCellMaxSustainableYield(cell) {
    if (!isCellProductive(cell) || GameConfig.densityReductionPerFood <= 0) return 0;
    return cell.forageDensityMax * getCellRegenRate(cell) * (1 - cell.urbanizedFraction) / (4 * GameConfig.densityReductionPerFood);
}

// Alert level of a cell for local workers: 0 none, 1 yellow, 2 orange, 3 red, 4 black.
// The alert exists only if the cell has at least one worker and is productive.
function getCellAlertLevel(cell) {
    if (cell.assignedWorkers <= 0 || !isCellProductive(cell)) return 0;
    const lv = getAlertLevelDensities();
    const d = cell.forageDensity;
    if (d < lv.black) return 4;
    if (d < lv.red) return 3;
    if (d < lv.orange) return 2;
    if (d < lv.yellow) return 1;
    return 0;
}

// Query entities within a radius of a world position.
// For now, just returns an empty array (no entities yet).
function getEntitiesInRadius(worldX, worldY, radius) {
    // Future implementation: query grid cells and filter by distance.
    return [];
}

// TO USE FOR AREA EFFECTS
/*function modifyDensity(worldX, worldY, layer, amount, impactRadius) {
    const center = worldToCell(worldX, worldY);
    const cellRadius = Math.ceil(impactRadius / HEX_WIDTH_PX);

    for (let dy = -cellRadius; dy <= cellRadius; dy++) {
        for (let dx = -cellRadius; dx <= cellRadius; dx++) {
            const cx = center.cx + dx;
            const cy = center.cy + dy;
            if (cx >= 0 && cx < GRID_COLS && cy >= 0 && cy < GRID_ROWS) {
                const cell = getCell(cx, cy);
                const dist = Math.sqrt(dx * dx + dy * dy) * HEX_WIDTH_PX;
                if (dist <= impactRadius) {
                    // Linear falloff
                    const factor = 1 - dist / impactRadius;
                    cell[layer] = Math.max(0, Math.min(1, cell[layer] + amount * factor));
                }
            }
        }
    }
}*/

// Reduce density of a single cell (no radial falloff). Used for resource gathering.
// cell: cell object from getCell()
// amount: positive value to subtract from cell's forageDensity
function reduceCellDensity(cell, amount) {
    if (!cell) return;
    cell.forageDensity = Math.max(0, Math.min(1, cell.forageDensity - amount));
}

// Area of overlap between two circles with radii r1, r2 and center distance d.
function circleCircleOverlapArea(r1, r2, d) {
    if (d >= r1 + r2) return 0;
    if (d <= Math.abs(r1 - r2)) return Math.PI * Math.min(r1, r2) * Math.min(r1, r2);
    const r1sq = r1 * r1;
    const r2sq = r2 * r2;
    const arg1 = (d * d + r1sq - r2sq) / (2 * d * r1);
    const arg2 = (d * d + r2sq - r1sq) / (2 * d * r2);
    const term1 = r1sq * Math.acos(Math.max(-1, Math.min(1, arg1)));
    const term2 = r2sq * Math.acos(Math.max(-1, Math.min(1, arg2)));
    const term3 = 0.5 * Math.sqrt(Math.max(0, (-d + r1 + r2) * (d + r1 - r2) * (d - r1 + r2) * (d + r1 + r2)));
    return term1 + term2 - term3;
}

// Fraction of a hexagon (treated as an equivalent circle of radius rHex) covered by the settlement circle (radius rSettlement).
function circleIntersectionFraction(rSettlement, rHex, d) {
    if (d + rHex <= rSettlement) return 1;                    // hex fully inside settlement
    if (d >= rSettlement + rHex) return 0;                    // no overlap
    if (rSettlement + d <= rHex) {                            // settlement fully inside hex
        return (rSettlement * rSettlement) / (rHex * rHex);   // area_settlement / area_hex
    }
    const hexArea = Math.PI * rHex * rHex;
    return Math.min(1, circleCircleOverlapArea(rSettlement, rHex, d) / hexArea);
}

// Recompute the urbanized fraction for every grid cell based on the settlement circle.
// population: current total settlement population (used to derive the settlement radius).
function updateUrbanizedFractions(population) {
    const settlementRadiusKm = getSettlementRadiusKm(population);
    const hexEqRadiusKm = (HEX_RADIUS_PX / GameConfig.pixelsPerKm) * 1.05;
    for (let cy = 0; cy < GRID_ROWS; cy++) {
        for (let cx = 0; cx < GRID_COLS; cx++) {
            const cell = getCell(cx, cy);
            const center = cellToWorld(cx, cy);
            const distPx = Phaser.Math.Distance.Between(settlement.x, settlement.y, center.x, center.y);
            const dKm = distPx / GameConfig.pixelsPerKm;
            cell.urbanizedFraction = circleIntersectionFraction(settlementRadiusKm, hexEqRadiusKm, dKm);
        }
    }
}