// mapConfig.js - Every number of the map: size, settings, rules, generator, brushes, drawing thresholds.
// It is separate from GameConfig (js/config.js), which holds the numbers of the game.
// Units are written next to each value. Fractions go from 0 to 1. Slopes are metres of climb per km.
// Ranges are [from, to]: the effect is zero before "from", full after "to", and gradual in between.
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.MapConfig = factory();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    return {
        // ---- Size -------------------------------------------------------------------------------
        map: {
            widthKm: 60,
            heightKm: 40,
            cellKm: 0.25                    // side of a hidden square cell (km)
        },

        // ---- Settings of a new map (editor panel) ------------------------------------------------
        // highestPeakM: altitude of the highest generated mountains (m). It stretches the land above
        // generator.lowlandM and leaves the lowlands as they are. It does not limit the land raised by hand
        settings: { seed: 5, highestPeakM: 1600, mountains: 0.5, rivers: 0.5, rain: 0.5, forests: 0.5 },
        settingLimits: { seed: [1, 9999], highestPeakM: [300, Infinity], mountains: [0, 1], rivers: [0, 1], rain: [0, 1], forests: [0, 1] },

        // ---- Rules that can be changed in the editor panel ---------------------------------------
        rules: {
            rainMoistureMax: 0.62,          // moisture that rain alone can give (fraction)
            waterMoistureMax: 0.80,         // moisture that nearby water alone can give (fraction)
            smallRiverReachKm: 0.85,        // distance where the effect of a small river is down to about a third (km)
            bigWaterReachKm: 1.9,           // same, for big rivers and lakes (km)
            slopeFertilityLossMax: 0.75,    // fertility lost on the steepest slopes (fraction)
            altitudeFertilityLossMax: 0.70  // fertility lost at the highest altitudes (fraction)
        },
        ruleLimits: {
            rainMoistureMax: [0, 1],
            waterMoistureMax: [0, 1],
            smallRiverReachKm: [0.1, 5],
            bigWaterReachKm: [0.1, 10],
            slopeFertilityLossMax: [0, 1],
            altitudeFertilityLossMax: [0, 1]
        },

        // ---- Water ------------------------------------------------------------------------------
        water: {
            smallRiverWeight: 0.85,         // a small river moistens its bank a bit less than big water (multiplier)
            smallRiverFalloff: 1.35,        // how sharply the effect fades with distance (exponent)
            bigWaterFalloff: 1.5,
            bigRiverHalfWidthKm: 0.10,      // rivers with a bigger half width count as big water (km)
            runoffDry: 0.15,                // water gathered by a cell without rain (multiplier of its area)
            runoffRain: 1.25,               // extra water with full rain (multiplier of its area)
            riverThresholdMax: 95,          // gathered water needed for a river when "Rivers" is 0
            riverThresholdDrop: 0.055,      // that threshold is multiplied by this when "Rivers" is 1
            springAltitudeM: [300, 800],    // going up between these altitudes, less water is enough for a spring (m)
            springMountainDrop: 0.85,       // how much less, at the top of that range (fraction)
            halfWidthBaseKm: 0.030,        // river half width = base + growth * sqrt(gathered water) (km)
            halfWidthGrowthKm: 0.0088,
            halfWidthKm: [0.04, 0.24],      // limits of the half width (km)
            pointStepKm: 0.6,               // distance between the points of a generated river (km)
            valleyRadiusKm: 1.3,            // the land adapts to a drawn river within this distance of its bank (km)
            valleyRiseM: 256,               // height the valley side may reach at its outer edge (m)
            riverDepthM: [2, 12],           // depth of a generated river: the narrowest and the widest of halfWidthKm, the others in proportion (m)
            newRiverGapKm: 0.5,             // water that passes this close to a river belongs to it: a river born from a retouch must be farther (km)
            newRiverSpringKm: 1.5,          // a river born from a retouch stays while the water is enough within this distance from its spring (km)
            newRiverKeep: 0.5,              // and it goes only if the water there drops below this share of what a new river needs
            mouthKm: 0.4,                   // the last stretch of a drawn river does not stop the river it flows into (km)
            detourStepM: 0.01               // a river looking for a new way prefers the shorter one: cost of each cell (m)
        },
        // ---- Moving a river ("Bend river") -------------------------------------------------------
        bend: {
            perDrag: 1.5,                   // length of the bend on each side, from the dragged distance (multiplier)
            minKm: 2,                       // and at least this long (km)
            stepKm: 0.2,                    // distance between the points of a moved river (km)
            grabKm: 0.6,                    // a river can be taken from this far (km)
            loopMinKm: 1.2,                 // a longer loop that comes back next to the river is cut away (km)
            cornerDeg: 30,                  // corners sharper than this, between two points, are rounded (degrees)
            cornerPasses: 60                // how many times at most
        },
        lakes: {
            noLakeBelow: 0.12,              // no lakes along the rivers when "Rivers" is below this
            twoLakesAbove: 0.72,            // two lakes when "Rivers" is above this, otherwise one
            riverWater: [60, 520],          // a lake needs a river with this much gathered water
            maxAltitudeM: 480,              // and must be below this altitude (m)
            minRain: 0.42,                  // and where it rains at least this much (fraction)
            borderKm: [7, 6],               // and at least this far from the map edges: x, y (km)
            spacingKm: 12,                  // two lakes are at least this far apart (km)
            halfLengthKm: 1.9,              // half length along the river (km)
            halfWidthKm: 1.05,              // half width at the middle (km)
            wobbleKm: 0.9,                  // irregularity of the shape (km)
            hollowDepthM: 25.6,             // a closed hollow becomes a lake if it is at least this deep (m)
            hollowShoreM: 6.4,              // and the lake spreads where the hollow is at least this deep (m)
            hollowMinKm2: 1.2,              // smaller hollows stay dry (km2)
            riverMinLengthKm: 2.4,          // only longer rivers are considered when the lakes are chosen (km)
            depthM: 20,                     // depth of a generated lake at its deepest point (m)
            madeHollowDepthM: 5,            // a hollow made by hand can become a lake if it is at least this deep (m)
            dugM: 0.5,                      // land lowered by more than this counts as dug by hand (m)
            levelToleranceM: 0.05,          // smaller changes of the water level are ignored (m)
            maxPasses: 6                    // land, rivers and lakes are computed again until nothing changes, up to this many times
        },

        // ---- Soil, fertility, woods, stone, food ---------------------------------------------------
        soil: {
            quality: { fertile: 1, plain: 0.84, sand: 0.66, rock: 0.22 },   // fraction of the best fertility
            rockAltitudeM: [736, 1056],     // bare rock because of altitude (m)
            rockAltitudeNoiseM: 96,         // local variation of that altitude (m)
            rockSlope: [256, 544],          // bare rock because of slope (m per km)
            rockSlopeWeight: 0.8,           // how much rock the slope alone can give (fraction)
            rockFrom: 0.55,                 // the cell counts as rock above this amount (fraction)
            sandRain: [0.20, 0.36],         // sand below this rain, none above (fraction)
            sandRainNoise: 0.05,            // local variation of that rain (fraction)
            sandFrom: 0.5,                  // the cell counts as sand above this amount (fraction)
            fertileWaterKm: 1.1,            // best soil: within this distance from water (km)
            fertileMaxSlope: 80,            // on flat land (m per km)
            fertileMaxAltitudeM: 544,       // and at low altitude (m)
            paintedSandKeeps: 0.45          // sand painted by hand keeps this part of the rain moisture (fraction)
        },
        fertility: {
            moisture: [0.10, 0.85],         // no fertility below, full effect above (fraction)
            slope: [128, 480],              // slope where the loss starts and where it is complete (m per km)
            altitudeM: [560, 1200]          // altitude where the loss starts and where it is complete (m)
        },
        forest: {
            moisture: [0.32, 0.55],         // moisture needed (fraction)
            lowlandShare: 0.42,             // density left on the lowest plains (fraction)
            lowlandM: [192, 416],           // altitude where forests stop being thinner (m)
            treeLineM: [960, 1184],         // forests thin out and disappear (m)
            coverStart: [0.40, 0.62],       // patchiness when "Forests" is 0
            coverPerSetting: 0.62,          // how much "Forests" lowers it
            coverNoise: 0.62,               // weight of the local variation
            coverBase: 0.10,                // starting cover everywhere
            coverHills: 0.26,               // extra cover on the hills
            coverHillsM: [192, 544],        // altitude where the extra cover comes in (m)
            rockPenalty: 0.6                // density lost on full rock (fraction)
        },
        stone: {
            rock: [0.35, 0.7],              // rock needed (fraction)
            patch: [0.35, 0.75],            // patchiness (noise value)
            patchBase: 0.62                 // higher: more patches
        },
        food: {
            fromFertility: 0.8,             // food given by full fertility (fraction)
            fromForest: 0.25,               // food added by a full forest on moist land (fraction)
            forestMoisture: [0.2, 0.6]      // moisture needed for the forest part (fraction)
        },
        ruleNoise: { rockSandForestKm: 4.2, stoneKm: 2.6 },   // size of the local variations (km)

        // ---- Generator: shape of the land (decided by the seed) ------------------------------------
        // Internal heights go from 0 to 1 and are turned into metres by reliefScaleM. Changing any of
        // these numbers changes every generated map.
        generator: {
            reliefScaleM: 1600,             // metres of the internal height 1, before highestPeakM stretches the mountains
            lowlandM: 300,                  // below this altitude highestPeakM changes nothing (m)
            limits: [0.01, 0.98],           // lowest and highest generated height (internal)
            warpKm: 3.0, warpSizeKm: 14,    // bends the shapes so that they look natural (km)
            mountain: { range: [0.06, 0.52], tilt: 0.60, noise: 0.66, base: 0.08, sizeKm: 19 },
            hill: { range: [-0.10, 0.55], tilt: 0.25, sizeKm: 9.5 },
            // growth of the land: base + hills + mountains, the last two rising with "Mountains"
            lift: { base: 0.012, hill: 0.05, hillPerSetting: 0.22, mountain: 0.34, mountainPerSetting: 0.72, mountainFlat: 0.65 },
            start: { base: 0.10, tilt: 0.16, mountain: 0.25, noise: 0.05, sizeKm: 6 },
            // valleys carved by running water
            erosion: { passes: 6, maxStep: 0.24, lift: 0.34, area: 0.25, areaPower: 0.44, edgeBase: 0.045, edgeLift: 0.55, edgeFrom: 0.10, edgeNoise: 0.012, edgeSizeKm: 5 },
            smoothingKm: 0.5,               // rounding of the relief (km)
            detail: 0.006, detailSizeKm: 1.7,
            // rain
            dry: { angle: [0.70, 0.6], offset: [0.34, 0.31], size: [0.27, 0.36], noise: 0.62, sizeKm: 13, range: [0.55, 1.05] },
            rain: { base: 0.30, perSetting: 0.62, noise: 0.17, sizeKm: 15, mountain: 0.10, dry: 0.80, dryBase: 1.15, dryPerSetting: 0.55, limits: [0.03, 1] }
        },

        // ---- Brushes ------------------------------------------------------------------------------
        brushes: {
            radiusKm: { start: 1.5, limits: [0.4, 4], step: 0.1 },
            intensity: {
                raise: { start: 100, limits: [10, 400], step: 10, unit: 'm/s' },   // metres per second at the centre
                lower: { start: 100, limits: [10, 400], step: 10, unit: 'm/s' },
                forest: { start: 95, limits: [0, 100], step: 5, unit: '%' },       // amount at the centre
                stone: { start: 95, limits: [0, 100], step: 5, unit: '%' },
                river: { start: 10, limits: [2, 30], step: 1, unit: 'm' },         // depth
                lake: { start: 20, limits: [5, 100], step: 5, unit: 'm' }          // depth at the deepest point
            },
            minPressSeconds: 0.2,           // a short click on Raise or Lower counts as this long (s)
            stampStep: 0.25,                // distance between the marks of a drag (fraction of the radius)
            solidCore: 0.55,                // Forest and Stone: full amount up to here, then it fades (fraction of the radius)
            riverHalfWidthPerRadius: 0.09,  // half width of a drawn river, from the brush size
            riverHalfWidthKm: [0.07, 0.26], // and its limits (km)
            lakePerRadius: 0.6,             // half width of a drawn lake, from the brush size
            pointStepKm: 0.22,              // distance between the points of a drawn river or lake (km)
            follow: 0.75                    // how closely the line follows the mouse (1 = exactly)
        },
        undoSteps: 30,

        // ---- Drawing and labels ---------------------------------------------------------------------
        view: {
            pxPerKm: 32,                    // internal drawing scale
            contourStepM: 100,              // contour lines (m)
            zoom: [0.2, 6],                 // zoom limits (multiplier)
            messageSecondsPerLetter: 0.05,  // long messages stay on longer
            messageSeconds: 3,
            depositMinStone: 0.3,           // stone needed to show an icon (fraction)
            paintedMinStone: 0.05,          // same, where the stone was painted by hand (fraction)
            depositMinKm2: 0.25,            // generated deposits smaller than this have no icon (km2)
            depositSpacingKm: 3,            // distance between the icons of a big deposit (km)
            depositIconPx: 24,              // size of a resource icon on screen (px)
            // three blues, with one rule for all the water: rivers, lakes and one day the sea. The dark one starts from darkM (m), or from
            // this share of the greatest depth of that water if it is more; the middle one from half of it
            waterTones: { darkM: 40, share: 0.7 },
            treeTopM: 1120,                 // no generated trees are drawn above this altitude (m)
            // names of the places. The altitudes are also the steps of the colours on the map (m)
            place: { slopesM: 220, hillM: 440, mountainM: 750, highMountainM: 1060, forest: 0.4, greenBankMoisture: 0.42 }
        }
    };
});
