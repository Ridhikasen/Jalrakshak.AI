import test from 'node:test';
import assert from 'node:assert/strict';

// Core agronomic rules exported for testing and used in script.js
export interface FarmInputs {
  farmName: string;
  farmArea: number; // in acres
  cropType: string;
  soilType: string;
  growthStage: string;
  soilMoisture: number; // %
  temperature: number; // °C
  humidity: number; // %
  expectedRainfall: number; // mm
  waterSource: string;
}

export const CROP_CONFIGS: Record<string, {
  optimalMoistureMin: number;
  optimalMoistureMax: number;
  criticalThreshold: number;
  rootDepthMm: number;
  stages: Record<string, number>; // Kc values
  baseSeasonWaterMm: number;
}> = {
  Wheat: {
    optimalMoistureMin: 45,
    optimalMoistureMax: 65,
    criticalThreshold: 45,
    rootDepthMm: 600,
    stages: { Seedling: 0.4, Vegetative: 0.8, Flowering: 1.15, Maturity: 0.45 },
    baseSeasonWaterMm: 450,
  },
  Rice: {
    optimalMoistureMin: 70,
    optimalMoistureMax: 90,
    criticalThreshold: 65,
    rootDepthMm: 400,
    stages: { Seedling: 1.05, Vegetative: 1.2, Flowering: 1.35, Maturity: 0.9 },
    baseSeasonWaterMm: 1200,
  },
  Maize: {
    optimalMoistureMin: 50,
    optimalMoistureMax: 70,
    criticalThreshold: 50,
    rootDepthMm: 700,
    stages: { Seedling: 0.4, Vegetative: 0.85, Flowering: 1.2, Maturity: 0.6 },
    baseSeasonWaterMm: 600,
  },
  Sugarcane: {
    optimalMoistureMin: 55,
    optimalMoistureMax: 75,
    criticalThreshold: 55,
    rootDepthMm: 900,
    stages: { Seedling: 0.5, Vegetative: 1.0, Flowering: 1.25, Maturity: 0.7 },
    baseSeasonWaterMm: 1500,
  },
  Tomato: {
    optimalMoistureMin: 60,
    optimalMoistureMax: 75,
    criticalThreshold: 58,
    rootDepthMm: 500,
    stages: { Seedling: 0.45, Vegetative: 0.8, Flowering: 1.15, Maturity: 0.8 },
    baseSeasonWaterMm: 500,
  },
  Cotton: {
    optimalMoistureMin: 45,
    optimalMoistureMax: 65,
    criticalThreshold: 42,
    rootDepthMm: 800,
    stages: { Seedling: 0.45, Vegetative: 0.75, Flowering: 1.2, Maturity: 0.65 },
    baseSeasonWaterMm: 700,
  },
  Vegetables: {
    optimalMoistureMin: 60,
    optimalMoistureMax: 75,
    criticalThreshold: 55,
    rootDepthMm: 400,
    stages: { Seedling: 0.5, Vegetative: 0.85, Flowering: 1.1, Maturity: 0.75 },
    baseSeasonWaterMm: 450,
  },
};

export const SOIL_CONFIGS: Record<string, {
  retentionFactor: number;
  infiltrationMmHr: number;
  description: string;
}> = {
  Sandy: { retentionFactor: 0.75, infiltrationMmHr: 25, description: 'Rapid drainage, low retention' },
  Clay: { retentionFactor: 1.3, infiltrationMmHr: 5, description: 'High retention, prone to waterlogging' },
  Loamy: { retentionFactor: 1.0, infiltrationMmHr: 15, description: 'Balanced retention & aeration' },
  Silt: { retentionFactor: 1.1, infiltrationMmHr: 10, description: 'Moderate retention, slow drainage' },
};

export const WATER_SOURCE_EFFICIENCY: Record<string, number> = {
  'Drip Borewell': 0.90,
  'Tube Well': 0.70,
  'Canal': 0.55,
  'Rainwater Harvesting': 0.85,
};

export function calculateIrrigationAdvice(inputs: FarmInputs) {
  const crop = CROP_CONFIGS[inputs.cropType] || CROP_CONFIGS.Wheat;
  const soil = SOIL_CONFIGS[inputs.soilType] || SOIL_CONFIGS.Loamy;
  const efficiency = WATER_SOURCE_EFFICIENCY[inputs.waterSource] || 0.75;
  const kc = crop.stages[inputs.growthStage] || 0.8;

  // Temperature & humidity ET0 factor
  let et0 = 4.0;
  if (inputs.temperature > 25) {
    et0 += (inputs.temperature - 25) * 0.15;
  }
  if (inputs.humidity < 50) {
    et0 += (50 - inputs.humidity) * 0.05;
  }
  const etc = et0 * kc;

  // Check expected rain
  const effectiveRain = inputs.expectedRainfall > 0 ? inputs.expectedRainfall * 0.8 : 0;

  // Check moisture state
  const targetMoisture = (crop.optimalMoistureMin + crop.optimalMoistureMax) / 2;
  const moistureDeficitPct = Math.max(0, targetMoisture - inputs.soilMoisture);

  // Decision logic
  let irrigationRequired = false;
  let reason = '';
  let durationMinutes = 0;
  let waterRequiredLitres = 0;
  let urgency: 'None' | 'Low' | 'Moderate' | 'High' | 'Critical' = 'None';

    // Calculate base replenishment depth in mm needed to restore root zone moisture
    const rawDeficitDepthMm = (moistureDeficitPct / 100) * (crop.rootDepthMm * 0.05) * soil.retentionFactor;
    const totalWaterDemandMm = rawDeficitDepthMm + (etc * 0.5);

    if (inputs.soilMoisture > crop.optimalMoistureMax) {
      irrigationRequired = false;
      urgency = 'None';
      reason = `Soil moisture (${inputs.soilMoisture}%) is above optimal upper limit (${crop.optimalMoistureMax}%). Irrigation should be paused to avoid root hypoxia and fungal disease.`;
    } else if (effectiveRain >= totalWaterDemandMm || (inputs.expectedRainfall >= 10 && inputs.soilMoisture >= 25)) {
      irrigationRequired = false;
      urgency = 'None';
      reason = `Expected rainfall of ${inputs.expectedRainfall}mm in the next 24h will supply ~${Math.round(effectiveRain)}mm of moisture. Natural rainfall is sufficient. Hold irrigation to conserve water.`;
    } else if (inputs.soilMoisture < crop.criticalThreshold || moistureDeficitPct > 5) {
      let netDepthMm = Math.max(0, totalWaterDemandMm - effectiveRain);

      if (netDepthMm <= 0.5) {
        irrigationRequired = false;
        urgency = 'None';
        reason = `Forecasted rain will replenish the slight moisture deficit. Hold irrigation.`;
      } else {
        irrigationRequired = true;

        if (inputs.soilMoisture < crop.criticalThreshold - 15) {
          urgency = 'Critical';
        } else if (inputs.soilMoisture < crop.criticalThreshold) {
          urgency = 'High';
        } else {
          urgency = 'Moderate';
        }

        const grossDepthMm = netDepthMm / efficiency;
        waterRequiredLitres = Math.round(inputs.farmArea * grossDepthMm * 4046.86);
        const pumpFlowRateLpm = 300;
        durationMinutes = Math.max(10, Math.round(waterRequiredLitres / pumpFlowRateLpm));
        reason = `Soil moisture is at ${inputs.soilMoisture}% (below threshold ${crop.criticalThreshold}%). Under ${inputs.growthStage} stage (Kc ${kc.toFixed(2)}) and ${inputs.soilType} soil, immediate moisture replenishment is required to prevent yield loss.`;
      }
    } else {
      irrigationRequired = false;
      urgency = 'None';
      reason = `Current moisture (${inputs.soilMoisture}%) is in the healthy zone (${crop.optimalMoistureMin}% - ${crop.optimalMoistureMax}%). No irrigation required at this time.`;
    }

  // Best time
  let bestTime = '06:00 AM - 08:00 AM (Early Morning)';
  if (inputs.temperature >= 32) {
    bestTime = '05:30 AM - 07:30 AM or 06:45 PM - 08:30 PM (Minimize thermal evaporation)';
  } else if (inputs.temperature <= 20 && inputs.humidity >= 75) {
    bestTime = '09:00 AM - 11:30 AM (Avoid cold damp root rot)';
  }

  // Water conservation advice
  const conservationTips: string[] = [];
  if (inputs.soilType === 'Sandy') {
    conservationTips.push('Apply organic mulch (straw/biomass) to reduce fast moisture loss in sandy soil by up to 35%.');
    conservationTips.push('Adopt split micro-irrigation sessions rather than heavy single watering.');
  } else if (inputs.soilType === 'Clay') {
    conservationTips.push('Use pulsed aeration cycles to avoid surface crusting and water ponding in clay soil.');
  }
  if (inputs.waterSource !== 'Drip Borewell') {
    conservationTips.push(`Upgrading from ${inputs.waterSource} to Drip Irrigation can save ~${Math.round(waterRequiredLitres * 0.35)} Litres per irrigation cycle.`);
  } else {
    conservationTips.push('High-efficiency drip system active. Regularly inspect emitter nozzles for mineral scale.');
  }
  if (inputs.expectedRainfall > 0 && inputs.expectedRainfall < 12) {
    conservationTips.push(`Light rain forecasted (${inputs.expectedRainfall}mm): water requirement reduced accordingly.`);
  }

  // Estimated savings compared to conventional flood irrigation (which has ~45% efficiency)
  const conventionalWaterLitres = waterRequiredLitres > 0
    ? Math.round((waterRequiredLitres * efficiency) / 0.45)
    : 0;
  const waterSavedLitres = Math.max(0, conventionalWaterLitres - waterRequiredLitres);

  return {
    irrigationRequired,
    urgency,
    durationMinutes,
    waterRequiredLitres,
    bestTime,
    reason,
    conservationTips,
    waterSavedLitres,
    etc: Number(etc.toFixed(2)),
  };
}

// Unit tests
test('AI Advisor recommends irrigation when soil moisture is below critical threshold', () => {
  const result = calculateIrrigationAdvice({
    farmName: 'Green Acres',
    farmArea: 2,
    cropType: 'Wheat',
    soilType: 'Loamy',
    growthStage: 'Vegetative',
    soilMoisture: 32, // below Wheat 45% threshold
    temperature: 28,
    humidity: 45,
    expectedRainfall: 0,
    waterSource: 'Tube Well',
  });

  assert.equal(result.irrigationRequired, true);
  assert.ok(result.durationMinutes > 0);
  assert.ok(result.waterRequiredLitres > 0);
  assert.ok(result.waterSavedLitres > 0);
  assert.match(result.reason, /below threshold/);
});

test('AI Advisor suspends irrigation when high rainfall is expected', () => {
  const result = calculateIrrigationAdvice({
    farmName: 'Valley Farm',
    farmArea: 3,
    cropType: 'Maize',
    soilType: 'Clay',
    growthStage: 'Flowering',
    soilMoisture: 48,
    temperature: 26,
    humidity: 80,
    expectedRainfall: 20, // 20mm rain expected
    waterSource: 'Canal',
  });

  assert.equal(result.irrigationRequired, false);
  assert.equal(result.waterRequiredLitres, 0);
  assert.match(result.reason, /Expected rainfall/);
});

test('AI Advisor does not irrigate when moisture is already optimal', () => {
  const result = calculateIrrigationAdvice({
    farmName: 'Sunset Agro',
    farmArea: 1.5,
    cropType: 'Tomato',
    soilType: 'Loamy',
    growthStage: 'Flowering',
    soilMoisture: 68, // Optimal 60-75%
    temperature: 25,
    humidity: 55,
    expectedRainfall: 0,
    waterSource: 'Drip Borewell',
  });

  assert.equal(result.irrigationRequired, false);
  assert.equal(result.waterRequiredLitres, 0);
  assert.match(result.reason, /healthy zone/);
});

test('AI Advisor flags excessive moisture above upper limit', () => {
  const result = calculateIrrigationAdvice({
    farmName: 'River Delta',
    farmArea: 4,
    cropType: 'Wheat',
    soilType: 'Clay',
    growthStage: 'Seedling',
    soilMoisture: 80, // Above Wheat 65% max
    temperature: 24,
    humidity: 70,
    expectedRainfall: 0,
    waterSource: 'Tube Well',
  });

  assert.equal(result.irrigationRequired, false);
  assert.match(result.reason, /above optimal upper limit/);
});
