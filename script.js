/**
 * JalRakshak AI - Smart Irrigation Management System
 * Core Application Engine (Vanilla JavaScript)
 * Author: Senior AgriTech Systems Engineer
 */

(function () {
  'use strict';

  // ==========================================================================
  // 1. Agronomic Knowledge Base & Configurations
  // ==========================================================================

  const CROP_MODELS = {
    Wheat: {
      scientific: 'Triticum aestivum',
      optimalMoistureMin: 45,
      optimalMoistureMax: 65,
      criticalThreshold: 45,
      rootDepthMm: 600,
      stages: { Seedling: 0.40, Vegetative: 0.80, Flowering: 1.15, Maturity: 0.45 },
      baseSeasonWaterMm: 450,
      description: 'Cereal grain requiring calibrated moisture during tillering and flowering. Highly sensitive to waterlogging in early stages.'
    },
    Rice: {
      scientific: 'Oryza sativa',
      optimalMoistureMin: 70,
      optimalMoistureMax: 90,
      criticalThreshold: 65,
      rootDepthMm: 400,
      stages: { Seedling: 1.05, Vegetative: 1.20, Flowering: 1.35, Maturity: 0.90 },
      baseSeasonWaterMm: 1200,
      description: 'High water demand crop. Requires continuous standing layer or Alternate Wetting and Drying (AWD) for water savings.'
    },
    Maize: {
      scientific: 'Zea mays',
      optimalMoistureMin: 50,
      optimalMoistureMax: 70,
      criticalThreshold: 50,
      rootDepthMm: 700,
      stages: { Seedling: 0.40, Vegetative: 0.85, Flowering: 1.20, Maturity: 0.60 },
      baseSeasonWaterMm: 600,
      description: 'Deep-rooted crop. Moisture stress during silking and tasseling results in drastic grain yield reduction.'
    },
    Sugarcane: {
      scientific: 'Saccharum officinarum',
      optimalMoistureMin: 55,
      optimalMoistureMax: 75,
      criticalThreshold: 55,
      rootDepthMm: 900,
      stages: { Seedling: 0.50, Vegetative: 1.00, Flowering: 1.25, Maturity: 0.70 },
      baseSeasonWaterMm: 1500,
      description: 'Long duration commercial crop with very heavy biomass water demand. Drip irrigation saves over 40% water.'
    },
    Tomato: {
      scientific: 'Solanum lycopersicum',
      optimalMoistureMin: 60,
      optimalMoistureMax: 75,
      criticalThreshold: 58,
      rootDepthMm: 500,
      stages: { Seedling: 0.45, Vegetative: 0.80, Flowering: 1.15, Maturity: 0.80 },
      baseSeasonWaterMm: 500,
      description: 'High-value horticulture crop. Irregular moisture causes blossom end rot and fruit splitting.'
    },
    Cotton: {
      scientific: 'Gossypium hirsutum',
      optimalMoistureMin: 45,
      optimalMoistureMax: 65,
      criticalThreshold: 42,
      rootDepthMm: 800,
      stages: { Seedling: 0.45, Vegetative: 0.75, Flowering: 1.20, Maturity: 0.65 },
      baseSeasonWaterMm: 700,
      description: 'Tap-root fiber crop. Avoid over-irrigation during boll maturation to prevent boll rot and lint yellowing.'
    },
    Vegetables: {
      scientific: 'Horticultural Mixed Crops',
      optimalMoistureMin: 60,
      optimalMoistureMax: 75,
      criticalThreshold: 55,
      rootDepthMm: 400,
      stages: { Seedling: 0.50, Vegetative: 0.85, Flowering: 1.10, Maturity: 0.75 },
      baseSeasonWaterMm: 450,
      description: 'Shallow rooted delicate crops requiring frequent, light micro-irrigation to maintain uniform soil moisture.'
    }
  };

  const SOIL_MODELS = {
    Loamy: {
      retentionFactor: 1.0,
      infiltrationMmHr: 15,
      name: 'Loamy Soil',
      description: 'Optimal balance of sand, silt, and clay. Superior moisture retention with excellent root zone aeration.'
    },
    Sandy: {
      retentionFactor: 0.75,
      infiltrationMmHr: 25,
      name: 'Sandy Soil',
      description: 'High macroporosity and rapid percolation. Low water retention capacity; benefits from split-cycle micro-irrigation and mulching.'
    },
    Clay: {
      retentionFactor: 1.30,
      infiltrationMmHr: 5,
      name: 'Clay Soil',
      description: 'High water holding capacity but slow hydraulic infiltration. Prone to surface waterlogging and poor root aeration if over-watered.'
    },
    Silt: {
      retentionFactor: 1.10,
      infiltrationMmHr: 10,
      name: 'Silt Soil',
      description: 'Smooth texture with moderate to high water retention. Can be susceptible to crusting if overhead sprinklers are used.'
    }
  };

  const WATER_SOURCES = {
    'Drip Borewell': { efficiency: 0.90, name: 'Precision Drip System' },
    'Tube Well': { efficiency: 0.70, name: 'Tube Well (Sprinkler/Furrow)' },
    'Canal': { efficiency: 0.55, name: 'Canal Surface Flow' },
    'Rainwater Harvesting': { efficiency: 0.85, name: 'Rainwater Farm Pond' }
  };

  // Pre-configured Farm Presets for Quick Live Demos
  const FARM_PRESETS = {
    punjab: {
      farmName: 'Punjab Green Fields - Sector 4',
      farmArea: 4.5,
      cropType: 'Wheat',
      soilType: 'Loamy',
      growthStage: 'Vegetative',
      soilMoisture: 38,
      temperature: 29.5,
      humidity: 46,
      expectedRainfall: 0,
      waterSource: 'Drip Borewell'
    },
    maharashtra: {
      farmName: 'Krishna Valley Cane Estate',
      farmArea: 6.0,
      cropType: 'Sugarcane',
      soilType: 'Clay',
      growthStage: 'Vegetative',
      soilMoisture: 48,
      temperature: 33.0,
      humidity: 38,
      expectedRainfall: 0,
      waterSource: 'Canal'
    },
    bengaluru: {
      farmName: 'Hosur Road Agro-Tech Polyhouse',
      farmArea: 1.5,
      cropType: 'Tomato',
      soilType: 'Loamy',
      growthStage: 'Flowering',
      soilMoisture: 52,
      temperature: 26.0,
      humidity: 62,
      expectedRainfall: 0,
      waterSource: 'Drip Borewell'
    },
    mp_maize: {
      farmName: 'Malwa Plateau Hybrid Maize Farm',
      farmArea: 3.0,
      cropType: 'Maize',
      soilType: 'Silt',
      growthStage: 'Seedling',
      soilMoisture: 42,
      temperature: 31.0,
      humidity: 50,
      expectedRainfall: 0,
      waterSource: 'Tube Well'
    }
  };

  const DEFAULT_HISTORY = [
    {
      id: 'IRR-9041',
      date: '2026-11-10 06:15',
      crop: 'Wheat (Vegetative)',
      duration: 75,
      pumped: 22500,
      saved: 15200,
      method: 'Drip Borewell',
      status: 'Completed'
    },
    {
      id: 'IRR-9038',
      date: '2026-11-08 06:00',
      crop: 'Wheat (Vegetative)',
      duration: 80,
      pumped: 24000,
      saved: 16100,
      method: 'Drip Borewell',
      status: 'Completed'
    },
    {
      id: 'IRR-9032',
      date: '2026-11-05 17:30',
      crop: 'Wheat (Seedling)',
      duration: 45,
      pumped: 13500,
      saved: 9200,
      method: 'Drip Borewell',
      status: 'Completed'
    },
    {
      id: 'IRR-9029',
      date: '2026-11-02 06:30',
      crop: 'Wheat (Seedling)',
      duration: 60,
      pumped: 18000,
      saved: 12400,
      method: 'Tube Well',
      status: 'Completed'
    }
  ];

  // ==========================================================================
  // 2. Application State & Storage
  // ==========================================================================

  const STORAGE_KEYS = {
    FARM: 'jalrakshak_farm_profile',
    HISTORY: 'jalrakshak_irrigation_history',
    PUMP_SESSION: 'jalrakshak_pump_session'
  };

  let appState = {
    farm: loadStoredData(STORAGE_KEYS.FARM, FARM_PRESETS.punjab),
    history: loadStoredData(STORAGE_KEYS.HISTORY, DEFAULT_HISTORY),
    advisor: null,
    pump: {
      isRunning: false,
      timerId: null,
      elapsedSeconds: 0,
      targetSeconds: 82 * 60,
      waterPumpedLitres: 0,
      flowRateLpm: 300,
      motorHp: 5.0,
      energyKwh: 0,
      targetVolumeLitres: 24500
    },
    activeView: 'dashboard'
  };

  function loadStoredData(key, fallback) {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : JSON.parse(JSON.stringify(fallback));
    } catch (e) {
      console.warn('LocalStorage access issue:', e);
      return JSON.parse(JSON.stringify(fallback));
    }
  }

  function saveStoredData(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.warn('Could not save to LocalStorage:', e);
    }
  }

  // ==========================================================================
  // 3. AI Irrigation Advisor Core Engine
  // ==========================================================================

  function calculateAdvisory(farm) {
    const crop = CROP_MODELS[farm.cropType] || CROP_MODELS.Wheat;
    const soil = SOIL_MODELS[farm.soilType] || SOIL_MODELS.Loamy;
    const source = WATER_SOURCES[farm.waterSource] || WATER_SOURCES['Drip Borewell'];
    const kc = crop.stages[farm.growthStage] || 0.80;

    // 1. Evapotranspiration ET0 approximation (Hargreaves / Penman simplified model)
    let et0 = 4.0;
    if (farm.temperature > 25) {
      et0 += (farm.temperature - 25) * 0.15;
    }
    if (farm.humidity < 50) {
      et0 += (50 - farm.humidity) * 0.05;
    }
    const etc = Number((et0 * kc).toFixed(2));

    // 2. Expected Rain credit
    const effectiveRain = farm.expectedRainfall > 0 ? farm.expectedRainfall * 0.8 : 0;

    // 3. Moisture Deficit
    const targetMoisture = (crop.optimalMoistureMin + crop.optimalMoistureMax) / 2;
    const moistureDeficitPct = Math.max(0, targetMoisture - farm.soilMoisture);

    let irrigationRequired = false;
    let urgency = 'None';
    let reason = '';
    let durationMinutes = 0;
    let waterRequiredLitres = 0;
    let waterSavedLitres = 0;
    let replenishmentDepthMm = 0;

    // Calculate base replenishment depth in mm needed to restore root zone moisture
    const rawDeficitDepthMm = (moistureDeficitPct / 100) * (crop.rootDepthMm * 0.05) * soil.retentionFactor;
    const totalWaterDemandMm = rawDeficitDepthMm + (etc * 0.5);

    // Decision Logic
    if (farm.soilMoisture > crop.optimalMoistureMax) {
      irrigationRequired = false;
      urgency = 'Excessive';
      reason = `Soil moisture (${farm.soilMoisture}%) is above the safe upper threshold (${crop.optimalMoistureMax}%) for ${farm.cropType}. Cease all irrigation to avoid root hypoxia, anaerobic root rot, and fertilizer nitrogen leaching.`;
    } else if (effectiveRain >= totalWaterDemandMm || (farm.expectedRainfall >= 10 && farm.soilMoisture >= 25)) {
      irrigationRequired = false;
      urgency = 'RainHold';
      reason = `Upcoming rainfall of ${farm.expectedRainfall} mm is forecasted within 24h (supplying ~${Math.round(effectiveRain)} mm effective water). Natural precipitation will fully satisfy crop demand (${totalWaterDemandMm.toFixed(1)} mm). Irrigation is suspended to conserve groundwater and prevent soil waterlogging.`;
    } else if (farm.soilMoisture < crop.criticalThreshold || moistureDeficitPct >= 5) {
      // Net depth deducting effective rain
      replenishmentDepthMm = Math.max(0, totalWaterDemandMm - effectiveRain);

      if (replenishmentDepthMm <= 0.5) {
        irrigationRequired = false;
        urgency = 'RainHold';
        reason = `Forecasted rain of ${farm.expectedRainfall} mm will replenish the slight moisture deficit. Irrigation held to conserve water.`;
      } else {
        irrigationRequired = true;

        if (farm.soilMoisture < crop.criticalThreshold - 15) {
          urgency = 'Critical';
        } else if (farm.soilMoisture < crop.criticalThreshold) {
          urgency = 'High';
        } else {
          urgency = 'Moderate';
        }

        // Gross depth factoring delivery efficiency
        const grossDepthMm = replenishmentDepthMm / source.efficiency;

        // 1 mm depth over 1 acre = 4,046.86 Litres
        waterRequiredLitres = Math.round(farm.farmArea * grossDepthMm * 4046.86);

        // Pump duration: at 300 Litres / minute flow rate
        const pumpFlowRateLpm = 300;
        durationMinutes = Math.max(10, Math.round(waterRequiredLitres / pumpFlowRateLpm));

        reason = `Soil moisture (${farm.soilMoisture}%) has dropped below the critical agronomic threshold (${crop.criticalThreshold}%) for ${farm.cropType} during the ${farm.growthStage} stage. In ${farm.soilType} soil with ETc at ${etc} mm/day, timely irrigation is vital to safeguard yield and prevent moisture stress.`;
      }
    } else {
      irrigationRequired = false;
      urgency = 'Optimal';
      reason = `Soil moisture is at a healthy ${farm.soilMoisture}% (within optimal range ${crop.optimalMoistureMin}% - ${crop.optimalMoistureMax}%). Soil hydraulic suction is nominal and plants are not under water stress.`;
    }

    // Best Timing
    let bestTime = '06:00 AM - 08:00 AM (Early Dawn)';
    if (farm.temperature >= 32) {
      bestTime = '05:30 AM - 07:30 AM or 06:45 PM - 08:30 PM (Thermal evaporation avoidance)';
    } else if (farm.temperature <= 20 && farm.humidity >= 75) {
      bestTime = '09:00 AM - 11:30 AM (Cold damp fungal protection)';
    }

    // Conservation Tips
    const conservationTips = [];
    if (farm.soilType === 'Sandy') {
      conservationTips.push('Sandy soil drains quickly: apply 3-4 inches of organic straw mulching to slash evaporation by up to 35%.');
      conservationTips.push('Utilize pulse irrigation (two shorter 40-min sessions) rather than one long watering to avoid deep percolation waste.');
    } else if (farm.soilType === 'Clay') {
      conservationTips.push('Clay soil absorbs slowly: regulate discharge rates to under 10 mm/hr to prevent surface pooling and runoff.');
    } else {
      conservationTips.push('Maintain uniform line pressure to achieve optimal droplet distribution across all plant rows.');
    }

    if (farm.waterSource !== 'Drip Borewell') {
      conservationTips.push(`Transitioning from ${farm.waterSource} to Drip Micro-irrigation could save an estimated ${Math.round(waterRequiredLitres * 0.35).toLocaleString()} Litres per cycle.`);
    } else {
      conservationTips.push('High-efficiency Drip System active (90% delivery). Periodically flush sub-mains to prevent mineral emitter clogging.');
    }

    if (farm.expectedRainfall > 0 && farm.expectedRainfall < 12) {
      conservationTips.push(`Light forecast rain (${farm.expectedRainfall} mm) integrated into formula: volume adjusted downward.`);
    }

    // Comparative Water Saved (vs Flood Irrigation at 45% efficiency)
    const floodEquivalentLitres = waterRequiredLitres > 0
      ? Math.round((waterRequiredLitres * source.efficiency) / 0.45)
      : 0;
    waterSavedLitres = Math.max(0, floodEquivalentLitres - waterRequiredLitres);

    // Calculate Farm Health Score (0 - 100)
    let healthScore = 85;
    if (farm.soilMoisture >= crop.optimalMoistureMin && farm.soilMoisture <= crop.optimalMoistureMax) {
      healthScore += 10;
    } else {
      const dist = Math.min(Math.abs(farm.soilMoisture - crop.optimalMoistureMin), Math.abs(farm.soilMoisture - crop.optimalMoistureMax));
      healthScore -= Math.min(30, dist * 1.5);
    }
    if (farm.temperature > 38 || farm.temperature < 15) {
      healthScore -= 8;
    }
    healthScore = Math.max(40, Math.min(98, Math.round(healthScore)));

    return {
      irrigationRequired,
      urgency,
      reason,
      durationMinutes,
      waterRequiredLitres,
      waterSavedLitres,
      bestTime,
      conservationTips,
      etc,
      replenishmentDepthMm: Number(replenishmentDepthMm.toFixed(2)),
      healthScore
    };
  }

  // ==========================================================================
  // 4. UI Rendering Functions
  // ==========================================================================

  function renderAll() {
    appState.advisor = calculateAdvisory(appState.farm);
    renderDashboard();
    renderFarmInputForm();
    renderAdvisorView();
    renderPumpConsole();
    renderWeatherView();
    renderWaterManagementView();
    renderAnalyticsCharts();
    renderAlerts();
    renderHistoryTable();
    updateNavigationBadges();
  }

  function renderDashboard() {
    const f = appState.farm;
    const adv = appState.advisor;
    const crop = CROP_MODELS[f.cropType] || CROP_MODELS.Wheat;

    // Banner elements
    setText('dash-banner-farm-name', f.farmName);
    setText('dash-banner-crop', `Crop: ${f.cropType} (${f.growthStage})`);
    setText('dash-banner-soil', `Soil: ${f.soilType}`);
    setText('dash-banner-area', `${f.farmArea} Acres`);
    setText('dash-banner-source', f.waterSource);

    let healthDesc = 'Optimal';
    if (adv.healthScore < 65) healthDesc = 'Stress Alert';
    else if (adv.healthScore < 80) healthDesc = 'Mild Deficit';
    setText('dash-banner-health-status', `${healthDesc} (${adv.healthScore}/100)`);

    // KPI Cards
    setText('kpi-area', f.farmArea);
    setText('kpi-area-ha', `${(f.farmArea * 0.404686).toFixed(2)} Hectares`);

    setText('kpi-moisture', f.soilMoisture);
    const moistBar = document.getElementById('kpi-moisture-bar');
    if (moistBar) {
      moistBar.style.width = `${Math.min(100, f.soilMoisture)}%`;
      moistBar.className = 'progress-fill' + (f.soilMoisture < crop.criticalThreshold ? ' danger' : f.soilMoisture < crop.optimalMoistureMin ? ' warning' : '');
    }
    setText('kpi-moisture-status', f.soilMoisture < crop.criticalThreshold ? `Deficit (< ${crop.criticalThreshold}%)` : `Optimal (${crop.optimalMoistureMin}-${crop.optimalMoistureMax}%)`);

    setText('kpi-temp', f.temperature);
    setText('kpi-temp-feel', f.temperature >= 35 ? 'Extreme Thermal Evap' : f.temperature >= 28 ? 'Moderate Evaporation' : 'Mild Temperature');

    setText('kpi-humidity', f.humidity);
    const humBar = document.getElementById('kpi-humidity-bar');
    if (humBar) humBar.style.width = `${Math.min(100, f.humidity)}%`;

    setText('kpi-consumption', adv.waterRequiredLitres.toLocaleString());
    setText('kpi-duration-est', adv.irrigationRequired ? `~${adv.durationMinutes} mins recommended` : 'No irrigation needed');

    setText('kpi-saved', adv.waterSavedLitres.toLocaleString());

    // Weather text
    let cond = 'Sunny';
    if (f.expectedRainfall >= 10) cond = 'Rainy Storm';
    else if (f.humidity > 70) cond = 'Humid Overcast';
    else if (f.temperature > 34) cond = 'Heatwave Sunny';
    setText('kpi-weather-text', cond);
    setText('kpi-rain-prob', `Rain: ${f.expectedRainfall} mm expected`);

    // Advisor Summary Card on Dashboard
    const dashBadge = document.getElementById('dash-advisor-badge');
    if (dashBadge) {
      dashBadge.className = 'advisor-status-badge ' + (adv.irrigationRequired ? 'required' : 'not-required');
      dashBadge.innerHTML = `<span>IRRIGATION REQUIRED: ${adv.irrigationRequired ? 'YES' : 'NO'}</span>`;
    }
    setText('dash-advisor-reason', adv.reason);
    setText('dash-rec-duration', adv.irrigationRequired ? `${adv.durationMinutes} mins` : '0 min');
    setText('dash-rec-water', adv.irrigationRequired ? `${adv.waterRequiredLitres.toLocaleString()} L` : '0 L');
    setText('dash-rec-time', adv.irrigationRequired ? adv.bestTime.split('(')[0].trim() : 'N/A');

    // Circular Health Gauge
    setText('health-score-val', adv.healthScore);
    const circle = document.getElementById('health-gauge-circle');
    if (circle) {
      const circumference = 2 * Math.PI * 56; // ~351.86
      const offset = circumference - (adv.healthScore / 100) * circumference;
      circle.style.strokeDashoffset = offset;
      circle.style.stroke = adv.healthScore > 80 ? 'var(--accent-green)' : adv.healthScore > 65 ? 'var(--alert-amber)' : 'var(--alert-red)';
    }

    setText('health-moisture-status', f.soilMoisture < crop.criticalThreshold ? 'Deficit Warning' : f.soilMoisture > crop.optimalMoistureMax ? 'Excess Moisture' : 'Optimal Level');
    setText('health-thermal-status', f.temperature > 34 ? 'High Heat Risk' : 'Normal');
    setText('health-eff-status', `${Math.round(WATER_SOURCES[f.waterSource]?.efficiency * 100 || 85)}% (${f.waterSource.split(' ')[0]})`);
  }

  function renderFarmInputForm() {
    const f = appState.farm;
    setInputValue('input-farm-name', f.farmName);
    setInputValue('input-farm-area', f.farmArea);
    setInputValue('input-crop-type', f.cropType);
    setInputValue('input-soil-type', f.soilType);
    setInputValue('input-growth-stage', f.growthStage);
    setInputValue('input-soil-moisture', f.soilMoisture);
    setText('val-soil-moisture', `${f.soilMoisture}%`);
    setInputValue('input-temperature', f.temperature);
    setText('val-temperature', `${f.temperature}°C`);
    setInputValue('input-humidity', f.humidity);
    setText('val-humidity', `${f.humidity}%`);
    setInputValue('input-rainfall', f.expectedRainfall);
    setInputValue('input-water-source', f.waterSource);

    // Update Live Crop & Soil Reference sidebar
    const crop = CROP_MODELS[f.cropType] || CROP_MODELS.Wheat;
    const soil = SOIL_MODELS[f.soilType] || SOIL_MODELS.Loamy;
    const kc = crop.stages[f.growthStage] || 0.8;

    setText('spec-crop-name', `${f.cropType} (${crop.scientific})`);
    setText('spec-crop-desc', `Optimal: ${crop.optimalMoistureMin}% - ${crop.optimalMoistureMax}%. Critical: ${crop.criticalThreshold}%. Root depth: ~${crop.rootDepthMm}mm. ${crop.description}`);
    setText('spec-soil-name', soil.name);
    setText('spec-soil-desc', `Infiltration: ${soil.infiltrationMmHr} mm/hr. ${soil.description}`);
    setText('spec-kc-desc', `Growth stage "${f.growthStage}" Kc coefficient = ${kc.toFixed(2)}. Sets transpiration rate.`);
  }

  function renderAdvisorView() {
    const adv = appState.advisor;
    const card = document.getElementById('advisor-hero-card');
    const verdictIcon = document.getElementById('advisor-verdict-icon');

    if (card) {
      card.className = 'advisor-hero-card ' + (adv.irrigationRequired ? 'needs-water' : 'optimal');
    }

    if (verdictIcon) {
      verdictIcon.className = 'verdict-icon ' + (adv.irrigationRequired ? 'yes' : 'no');
      verdictIcon.innerHTML = adv.irrigationRequired
        ? '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>'
        : '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>';
    }

    setText('advisor-verdict-title', `IRRIGATION REQUIRED: ${adv.irrigationRequired ? 'YES' : 'NO'}`);
    setText('advisor-verdict-subtitle', adv.irrigationRequired ? 'Agronomic moisture deficit detected for active crop profile' : 'Current field moisture conditions are adequate and optimal');

    setText('advisor-duration', adv.irrigationRequired ? `${adv.durationMinutes} mins` : '0 min');
    setText('advisor-litres', adv.irrigationRequired ? `${adv.waterRequiredLitres.toLocaleString()} L` : '0 L');
    const litresPerAcre = adv.irrigationRequired && appState.farm.farmArea > 0
      ? `${Math.round(adv.waterRequiredLitres / appState.farm.farmArea).toLocaleString()} L per acre`
      : '0 L per acre';
    setText('advisor-litres-sub', litresPerAcre);
    setText('advisor-timing', adv.irrigationRequired ? adv.bestTime : 'No irrigation required');
    setText('advisor-saved', adv.irrigationRequired ? `${adv.waterSavedLitres.toLocaleString()} L` : '0 L');

    setText('advisor-full-rationale', adv.reason);
    setText('advisor-replenish-depth', `Root replenishment depth: ${adv.replenishmentDepthMm} mm`);
    setText('advisor-etc-val', `Crop ETc: ${adv.etc} mm/day`);

    // Populate Tips
    const tipsList = document.getElementById('advisor-tips-list');
    if (tipsList) {
      tipsList.innerHTML = adv.conservationTips.map(tip => `
        <li>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="20 6 9 17 4 12"></polyline>
          </svg>
          <span>${tip}</span>
        </li>
      `).join('');
    }
  }

  function renderPumpConsole() {
    const p = appState.pump;
    const adv = appState.advisor;

    const badge = document.getElementById('pump-status-badge');
    const badgeText = document.getElementById('pump-badge-text');
    const powerBtn = document.getElementById('btn-toggle-pump');
    const powerBtnText = document.getElementById('power-button-text');
    const waterFill = document.getElementById('pipe-water-fill');
    const sidebarPill = document.getElementById('sidebar-pump-pill');
    const kpiPumpState = document.getElementById('kpi-pump-state');
    const kpiFlowRate = document.getElementById('kpi-flow-rate');
    const kpiPumpTime = document.getElementById('kpi-pump-time');

    if (p.isRunning) {
      if (badge) badge.className = 'pump-indicator-badge running';
      if (badgeText) badgeText.textContent = 'RUNNING';
      if (powerBtn) {
        powerBtn.className = 'big-power-button active';
      }
      if (powerBtnText) powerBtnText.textContent = 'STOP';
      if (waterFill) {
        waterFill.style.width = '100%';
        waterFill.classList.add('animating');
      }
      if (sidebarPill) {
        sidebarPill.className = 'pump-status-pill active';
        sidebarPill.textContent = 'RUNNING';
      }
      if (kpiPumpState) {
        kpiPumpState.textContent = 'PUMPING';
        kpiPumpState.style.color = 'var(--accent-green)';
      }
      if (kpiFlowRate) kpiFlowRate.textContent = `Flow: ${p.flowRateLpm} L/min`;

      setText('pump-flow-telemetry', `${p.flowRateLpm.toFixed(1)} L/min (Active Flow)`);
      setText('telem-voltage', '415 V / 7.2 A');
      setText('telem-flow', `${p.flowRateLpm} L/min`);
    } else {
      if (badge) badge.className = 'pump-indicator-badge';
      if (badgeText) badgeText.textContent = 'MOTOR OFF';
      if (powerBtn) {
        powerBtn.className = 'big-power-button';
      }
      if (powerBtnText) powerBtnText.textContent = 'START';
      if (waterFill) {
        waterFill.style.width = '0%';
        waterFill.classList.remove('animating');
      }
      if (sidebarPill) {
        sidebarPill.className = 'pump-status-pill';
        sidebarPill.textContent = 'OFFLINE';
      }
      if (kpiPumpState) {
        kpiPumpState.textContent = 'IDLE';
        kpiPumpState.style.color = 'var(--text-main)';
      }
      if (kpiFlowRate) kpiFlowRate.textContent = 'Flow: 0 L/min';

      setText('pump-flow-telemetry', '0.0 L/min (Standby)');
      setText('telem-voltage', '415 V / 0.0 A');
      setText('telem-flow', '0 L/min');
    }

    setText('sim-water-pumped', `${Math.round(p.waterPumpedLitres).toLocaleString()} L`);
    const mins = String(Math.floor(p.elapsedSeconds / 60)).padStart(2, '0');
    const secs = String(p.elapsedSeconds % 60).padStart(2, '0');
    const timeFormatted = `${mins}:${secs}`;
    setText('sim-time-elapsed', timeFormatted);
    if (kpiPumpTime) kpiPumpTime.textContent = `Elapsed: ${timeFormatted}`;

    const targetLitres = p.targetVolumeLitres || (adv.irrigationRequired ? adv.waterRequiredLitres : 24500);
    setText('telem-target-vol', `${targetLitres.toLocaleString()} L`);
    setText('telem-energy', `${p.energyKwh.toFixed(2)} kWh`);
    setText('telem-cost-saved', `₹ ${Math.round(adv.waterSavedLitres * 0.03)}`);

    // AI recommendation chip text
    const recChip = document.getElementById('chip-recommended');
    if (recChip) {
      recChip.textContent = adv.irrigationRequired ? `${adv.durationMinutes}m AI` : 'AI Opt';
    }
  }

  function renderWeatherView() {
    const f = appState.farm;
    const adv = appState.advisor;

    setText('weather-display-temp', `${f.temperature}°C`);
    setText('weather-display-hum', `${f.humidity}%`);
    setText('weather-display-rain', `${f.expectedRainfall} mm`);
    setText('weather-display-et', `${adv.etc} mm`);

    let cond = 'Clear & Dry Skies';
    if (f.expectedRainfall >= 15) cond = 'Heavy Monsoon Downpour';
    else if (f.expectedRainfall > 0) cond = 'Passing Rain Showers';
    else if (f.temperature >= 35) cond = 'Intense Heatwave';
    else if (f.humidity >= 75) cond = 'Humid & Overcast';
    setText('weather-display-cond', cond);

    setInputValue('manual-weather-temp', f.temperature);
    setText('lbl-manual-temp', `${f.temperature}°C`);
    setInputValue('manual-weather-hum', f.humidity);
    setText('lbl-manual-hum', `${f.humidity}%`);
    setInputValue('manual-weather-rain', f.expectedRainfall);
  }

  function renderWaterManagementView() {
    const f = appState.farm;
    const adv = appState.advisor;

    setText('wb-demand', `${adv.waterRequiredLitres.toLocaleString()} L`);
    setText('wb-saved', `${adv.waterSavedLitres.toLocaleString()} L`);
    setText('wb-area-text', `${f.farmArea} acres`);

    const source = WATER_SOURCES[f.waterSource] || WATER_SOURCES['Drip Borewell'];
    setText('wb-efficiency', `${Math.round(source.efficiency * 100)}%`);

    // Comparative Efficiency Matrix calculations
    // Net irrigation water needed = gross water * current efficiency
    const netNeeded = adv.waterRequiredLitres > 0
      ? adv.waterRequiredLitres * source.efficiency
      : 22000;

    const methods = [
      { id: 'drip', eff: 0.90 },
      { id: 'sprinkler', eff: 0.75 },
      { id: 'furrow', eff: 0.55 },
      { id: 'flood', eff: 0.45 }
    ];

    methods.forEach(m => {
      const gross = Math.round(netNeeded / m.eff);
      const loss = Math.round(gross - netNeeded);
      setText(`eff-${m.id}-need`, `${gross.toLocaleString()} L`);
      setText(`eff-${m.id}-loss`, `${loss.toLocaleString()} L`);
    });

    // Highlight row matching current source
    ['drip', 'sprinkler', 'furrow', 'flood'].forEach(id => {
      const row = document.getElementById(`row-method-${id}`);
      if (row) {
        if ((id === 'drip' && f.waterSource.includes('Drip')) ||
            (id === 'sprinkler' && f.waterSource.includes('Tube Well')) ||
            (id === 'flood' && f.waterSource.includes('Canal'))) {
          row.className = 'active-method';
        } else {
          row.className = '';
        }
      }
    });
  }

  function renderAnalyticsCharts() {
    renderMoistureChart();
    renderWaterBarChart();
  }

  // Native SVG Line Chart for Soil Moisture
  function renderMoistureChart() {
    const svg = document.getElementById('svg-moisture-chart');
    if (!svg) return;

    const data = [
      { day: 'Day -6', val: 58 },
      { day: 'Day -5', val: 54 },
      { day: 'Day -4', val: 49 },
      { day: 'Day -3', val: 44 },
      { day: 'Day -2', val: 62 },
      { day: 'Day -1', val: 51 },
      { day: 'Today', val: appState.farm.soilMoisture }
    ];

    const width = 500;
    const height = 240;
    const padding = { top: 25, right: 30, bottom: 40, left: 45 };

    const plotW = width - padding.left - padding.right;
    const plotH = height - padding.top - padding.bottom;

    // Y scale: 0 to 100%
    const getY = (val) => padding.top + plotH - (val / 100) * plotH;
    const getX = (idx) => padding.left + (idx / (data.length - 1)) * plotW;

    // Optimal band Y (45% - 65%)
    const optTopY = getY(65);
    const optBottomY = getY(45);
    const optH = optBottomY - optTopY;

    // Build line path
    const pointsStr = data.map((d, i) => `${getX(i)},${getY(d.val)}`).join(' ');

    let svgHtml = `
      <!-- Optimal Zone Shading -->
      <rect x="${padding.left}" y="${optTopY}" width="${plotW}" height="${optH}" class="chart-area-optimal" />
      <text x="${padding.left + 8}" y="${optTopY + 14}" class="chart-label" fill="#15803d" font-weight="600">Optimal Range (45% - 65%)</text>

      <!-- Grid lines & Y axis ticks -->
      <line x1="${padding.left}" y1="${getY(0)}" x2="${width - padding.right}" y2="${getY(0)}" class="chart-axis" />
      <line x1="${padding.left}" y1="${getY(25)}" x2="${width - padding.right}" y2="${getY(25)}" class="chart-grid-line" />
      <line x1="${padding.left}" y1="${getY(50)}" x2="${width - padding.right}" y2="${getY(50)}" class="chart-grid-line" />
      <line x1="${padding.left}" y1="${getY(75)}" x2="${width - padding.right}" y2="${getY(75)}" class="chart-grid-line" />
      <line x1="${padding.left}" y1="${getY(100)}" x2="${width - padding.right}" y2="${getY(100)}" class="chart-grid-line" />

      <!-- Y Axis Labels -->
      <text x="${padding.left - 8}" y="${getY(0) + 4}" class="chart-label" text-anchor="end">0%</text>
      <text x="${padding.left - 8}" y="${getY(25) + 4}" class="chart-label" text-anchor="end">25%</text>
      <text x="${padding.left - 8}" y="${getY(50) + 4}" class="chart-label" text-anchor="end">50%</text>
      <text x="${padding.left - 8}" y="${getY(75) + 4}" class="chart-label" text-anchor="end">75%</text>
      <text x="${padding.left - 8}" y="${getY(100) + 4}" class="chart-label" text-anchor="end">100%</text>

      <!-- Trend Polyline -->
      <polyline points="${pointsStr}" class="chart-line-moisture" />
    `;

    // Data points and X labels
    data.forEach((d, i) => {
      const cx = getX(i);
      const cy = getY(d.val);
      svgHtml += `
        <circle cx="${cx}" cy="${cy}" r="4.5" class="chart-dot" data-day="${d.day}" data-val="${d.val}" />
        <text x="${cx}" y="${height - 12}" class="chart-label" text-anchor="middle">${d.day}</text>
      `;
    });

    svg.innerHTML = svgHtml;

    // Attach tooltip listeners
    const tooltip = document.getElementById('moisture-tooltip');
    const dots = svg.querySelectorAll('.chart-dot');
    dots.forEach(dot => {
      dot.addEventListener('mouseenter', (e) => {
        if (!tooltip) return;
        const day = dot.getAttribute('data-day');
        const val = dot.getAttribute('data-val');
        tooltip.textContent = `${day}: ${val}% Moisture`;
        tooltip.style.opacity = '1';
        tooltip.style.left = `${dot.cx.baseVal.value - 40}px`;
        tooltip.style.top = `${dot.cy.baseVal.value - 32}px`;
      });
      dot.addEventListener('mouseleave', () => {
        if (tooltip) tooltip.style.opacity = '0';
      });
    });
  }

  // Native SVG Bar Chart for Water Usage vs Saved
  function renderWaterBarChart() {
    const svg = document.getElementById('svg-water-chart');
    if (!svg) return;

    const currentDemand = appState.advisor.waterRequiredLitres;
    const currentSaved = appState.advisor.waterSavedLitres;

    const data = [
      { day: 'Day -6', consumed: 22000, saved: 14500 },
      { day: 'Day -5', consumed: 18000, saved: 12000 },
      { day: 'Day -4', consumed: 25000, saved: 16800 },
      { day: 'Day -3', consumed: 20000, saved: 13500 },
      { day: 'Day -2', consumed: 26000, saved: 17200 },
      { day: 'Day -1', consumed: 19000, saved: 12800 },
      { day: 'Today', consumed: currentDemand, saved: currentSaved }
    ];

    const width = 500;
    const height = 240;
    const padding = { top: 25, right: 25, bottom: 40, left: 55 };
    const plotW = width - padding.left - padding.right;
    const plotH = height - padding.top - padding.bottom;

    // Dynamically calculate maxVal based on highest value in data
    const highestVal = Math.max(...data.map(d => Math.max(d.consumed, d.saved)));
    // Round up to nearest clean step (e.g. 50k, 100k, 150k)
    const stepSize = highestVal > 100000 ? 50000 : highestVal > 40000 ? 20000 : 10000;
    const maxVal = Math.max(30000, Math.ceil((highestVal * 1.15) / stepSize) * stepSize);

    const getY = (val) => padding.top + plotH - (val / maxVal) * plotH;

    const tick1 = Math.round(maxVal / 3);
    const tick2 = Math.round((maxVal * 2) / 3);
    const formatTick = (val) => val >= 1000 ? `${Math.round(val / 1000)}k` : val;

    let svgHtml = `
      <!-- Grid Lines -->
      <line x1="${padding.left}" y1="${getY(0)}" x2="${width - padding.right}" y2="${getY(0)}" class="chart-axis" />
      <line x1="${padding.left}" y1="${getY(tick1)}" x2="${width - padding.right}" y2="${getY(tick1)}" class="chart-grid-line" />
      <line x1="${padding.left}" y1="${getY(tick2)}" x2="${width - padding.right}" y2="${getY(tick2)}" class="chart-grid-line" />
      <line x1="${padding.left}" y1="${getY(maxVal)}" x2="${width - padding.right}" y2="${getY(maxVal)}" class="chart-grid-line" />

      <!-- Y Axis Labels -->
      <text x="${padding.left - 8}" y="${getY(0) + 4}" class="chart-label" text-anchor="end">0</text>
      <text x="${padding.left - 8}" y="${getY(tick1) + 4}" class="chart-label" text-anchor="end">${formatTick(tick1)}</text>
      <text x="${padding.left - 8}" y="${getY(tick2) + 4}" class="chart-label" text-anchor="end">${formatTick(tick2)}</text>
      <text x="${padding.left - 8}" y="${getY(maxVal) + 4}" class="chart-label" text-anchor="end">${formatTick(maxVal)} L</text>
    `;

    const groupW = plotW / data.length;
    const barW = groupW * 0.35;

    data.forEach((d, i) => {
      const groupX = padding.left + i * groupW;
      const bar1X = groupX + groupW * 0.12;
      const bar2X = bar1X + barW + 3;

      const bar1H = Math.max(2, (d.consumed / maxVal) * plotH);
      const bar1Y = getY(d.consumed);

      const bar2H = Math.max(2, (d.saved / maxVal) * plotH);
      const bar2Y = getY(d.saved);

      svgHtml += `
        <!-- Consumed Bar -->
        <rect x="${bar1X}" y="${bar1Y}" width="${barW}" height="${bar1H}" class="chart-bar-consumed" data-type="Consumed" data-val="${d.consumed}" data-day="${d.day}" />
        <!-- Saved Bar -->
        <rect x="${bar2X}" y="${bar2Y}" width="${barW}" height="${bar2H}" class="chart-bar-saved" data-type="Saved" data-val="${d.saved}" data-day="${d.day}" />
        <!-- X Label -->
        <text x="${groupX + groupW / 2}" y="${height - 12}" class="chart-label" text-anchor="middle">${d.day}</text>
      `;
    });

    svg.innerHTML = svgHtml;

    // Attach tooltip listeners
    const tooltip = document.getElementById('water-tooltip');
    const bars = svg.querySelectorAll('.chart-bar-consumed, .chart-bar-saved');
    bars.forEach(bar => {
      bar.addEventListener('mouseenter', (e) => {
        if (!tooltip) return;
        const type = bar.getAttribute('data-type');
        const val = Number(bar.getAttribute('data-val')).toLocaleString();
        const day = bar.getAttribute('data-day');
        tooltip.textContent = `${day} ${type}: ${val} L`;
        tooltip.style.opacity = '1';
        tooltip.style.left = `${parseFloat(bar.getAttribute('x')) - 30}px`;
        tooltip.style.top = `${parseFloat(bar.getAttribute('y')) - 30}px`;
      });
      bar.addEventListener('mouseleave', () => {
        if (tooltip) tooltip.style.opacity = '0';
      });
    });
  }

  function renderAlerts() {
    const f = appState.farm;
    const adv = appState.advisor;
    const crop = CROP_MODELS[f.cropType] || CROP_MODELS.Wheat;
    const container = document.getElementById('alerts-list');
    if (!container) return;

    const alerts = [];

    // 1. Moisture alerts
    if (f.soilMoisture < crop.criticalThreshold - 10) {
      alerts.push({
        type: 'danger',
        title: 'Critical Soil Moisture Deficit',
        msg: `Soil moisture (${f.soilMoisture}%) is severely below the critical threshold (${crop.criticalThreshold}%). Permanent crop wilting imminent if not irrigated immediately.`,
        time: 'Just now'
      });
    } else if (f.soilMoisture < crop.criticalThreshold) {
      alerts.push({
        type: 'warning',
        title: 'Low Soil Moisture Warning',
        msg: `Current moisture is ${f.soilMoisture}%. Crop entering vegetative water stress. Recommended irrigation duration: ${adv.durationMinutes} minutes.`,
        time: '15 mins ago'
      });
    } else if (f.soilMoisture > crop.optimalMoistureMax) {
      alerts.push({
        type: 'danger',
        title: 'Excessive Soil Moisture Detected',
        msg: `Soil moisture (${f.soilMoisture}%) exceeds upper optimal band (${crop.optimalMoistureMax}%). Risk of root asphyxiation. Ensure proper drainage ditch flow.`,
        time: 'Just now'
      });
    }

    // 2. High Temperature Alert
    if (f.temperature >= 35) {
      alerts.push({
        type: 'warning',
        title: 'High Temperature & Heatwave Warning',
        msg: `Field temperature recorded at ${f.temperature}°C. High evaporative loss expected. Avoid midday irrigation; water between 05:30 - 07:30 AM or late dusk.`,
        time: '42 mins ago'
      });
    }

    // 3. Expected Rainfall Alert
    if (f.expectedRainfall >= 12) {
      alerts.push({
        type: 'info',
        title: 'Rainfall Event Approaching: Irrigation Suspended',
        msg: `Expected rainfall of ${f.expectedRainfall} mm over next 24 hours. Natural precipitation will replenish root profile. Holding irrigation saves ~${adv.waterRequiredLitres.toLocaleString()} Litres!`,
        time: '1 hour ago'
      });
    }

    // 4. Irrigation required alert
    if (adv.irrigationRequired) {
      alerts.push({
        type: 'warning',
        title: `Irrigation Action Advised: ${adv.waterRequiredLitres.toLocaleString()} Litres`,
        msg: `AI Engine recommends activating irrigation pump for ${adv.durationMinutes} minutes under ${f.waterSource}.`,
        time: 'Just now'
      });
    } else if (alerts.length === 0) {
      alerts.push({
        type: 'success',
        title: 'All Farm Agro-Telemetry Nominal',
        msg: `Soil moisture, ambient temperature (${f.temperature}°C), and moisture retention are within optimal agronomic parameters for ${f.cropType}.`,
        time: 'Continuous monitor'
      });
    }

    container.innerHTML = alerts.map(a => `
      <div class="alert-item-card ${a.type}">
        <div class="alert-icon-wrap">
          ${getAlertIconSvg(a.type)}
        </div>
        <div class="alert-content">
          <h5>${a.title}</h5>
          <p>${a.msg}</p>
          <div class="alert-time">${a.time}</div>
        </div>
      </div>
    `).join('');

    // Update alerts count badge
    const badge = document.getElementById('sidebar-alerts-badge');
    if (badge) {
      badge.textContent = alerts.length;
    }
  }

  function getAlertIconSvg(type) {
    if (type === 'danger') {
      return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--alert-red)" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>';
    }
    if (type === 'warning') {
      return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--alert-amber)" stroke-width="2"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>';
    }
    if (type === 'info') {
      return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--water-blue)" stroke-width="2"><path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"></path></svg>';
    }
    return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--accent-green)" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg>';
  }

  function renderHistoryTable() {
    const tbody = document.getElementById('history-table-body');
    if (!tbody) return;

    if (!appState.history || appState.history.length === 0) {
      tbody.innerHTML = '<tr><td colspan="8" style="text-align: center; color: var(--text-muted); padding: 24px;">No irrigation sessions recorded yet. Start a simulated pump session or click "Add Test Entry".</td></tr>';
      return;
    }

    tbody.innerHTML = appState.history.map(row => `
      <tr>
        <td class="tabular-nums"><strong>${row.id}</strong></td>
        <td>${row.date}</td>
        <td>${row.crop}</td>
        <td class="tabular-nums">${row.duration} mins</td>
        <td class="tabular-nums">${row.pumped.toLocaleString()} L</td>
        <td class="tabular-nums" style="color: var(--accent-green); font-weight: 600;">+${row.saved.toLocaleString()} L</td>
        <td>${row.method}</td>
        <td><span class="badge-tag ${row.status === 'Completed' ? 'badge-completed' : row.status === 'Running' ? 'badge-running' : 'badge-stopped'}">${row.status}</span></td>
      </tr>
    `).join('');
  }

  function updateNavigationBadges() {
    const advBadge = document.getElementById('sidebar-advisor-badge');
    if (advBadge && appState.advisor) {
      advBadge.textContent = appState.advisor.irrigationRequired ? 'YES' : 'NO';
      advBadge.style.backgroundColor = appState.advisor.irrigationRequired ? 'var(--alert-amber)' : 'var(--accent-green)';
    }
  }

  // ==========================================================================
  // 5. Interactive Pump Simulator Engine
  // ==========================================================================

  function startPumpSimulation() {
    if (appState.pump.isRunning) return;

    appState.pump.isRunning = true;
    appState.pump.elapsedSeconds = 0;
    appState.pump.waterPumpedLitres = 0;
    appState.pump.energyKwh = 0;

    // Target duration from selector or advisor
    const durationMins = appState.advisor.irrigationRequired ? appState.advisor.durationMinutes : 30;
    appState.pump.targetSeconds = durationMins * 60;
    appState.pump.targetVolumeLitres = appState.advisor.irrigationRequired ? appState.advisor.waterRequiredLitres : 15000;

    renderPumpConsole();
    showToast(`Irrigation Pump Station #1 Started (Simulation Mode)`, 'success');

    // Run tick every 1000ms
    appState.pump.timerId = setInterval(tickPump, 1000);
  }

  function tickPump() {
    if (!appState.pump.isRunning) return;

    appState.pump.elapsedSeconds += 1;

    // Standard pump output: 300 Litres/min = 5.0 Litres/second
    const litresPerSec = appState.pump.flowRateLpm / 60;
    appState.pump.waterPumpedLitres += litresPerSec;

    // 5 HP motor = 3.73 kW
    // kWh = (3.73 kW * (elapsedSeconds / 3600))
    appState.pump.energyKwh = 3.73 * (appState.pump.elapsedSeconds / 3600);

    // Update real-time readouts
    renderPumpConsole();

    // Check if target duration reached
    if (appState.pump.elapsedSeconds >= appState.pump.targetSeconds) {
      stopPumpSimulation('Completed');
      showToast(`Simulated Irrigation Cycle Completed Successfully!`, 'success');
    }
  }

  function stopPumpSimulation(status = 'Stopped Manually') {
    if (!appState.pump.isRunning) return;

    clearInterval(appState.pump.timerId);
    appState.pump.isRunning = false;
    appState.pump.timerId = null;

    // Log to history
    const durationMins = Math.max(1, Math.round(appState.pump.elapsedSeconds / 60));
    const volumePumped = Math.round(appState.pump.waterPumpedLitres);
    const waterSaved = Math.round(volumePumped * 0.40); // 40% saved vs flood

    const now = new Date();
    const dateStr = now.toISOString().slice(0, 10) + ' ' + String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');

    const newLog = {
      id: `IRR-${Math.floor(1000 + Math.random() * 9000)}`,
      date: dateStr,
      crop: `${appState.farm.cropType} (${appState.farm.growthStage})`,
      duration: durationMins,
      pumped: volumePumped,
      saved: waterSaved,
      method: appState.farm.waterSource,
      status: status
    };

    appState.history.unshift(newLog);
    saveStoredData(STORAGE_KEYS.HISTORY, appState.history);

    // Increase soil moisture by a realistic amount
    const moistureBoost = Math.min(25, Math.round(volumePumped / 1200));
    appState.farm.soilMoisture = Math.min(95, appState.farm.soilMoisture + moistureBoost);
    saveStoredData(STORAGE_KEYS.FARM, appState.farm);

    renderAll();
    showToast(`Pump Stopped. Logged ${volumePumped.toLocaleString()} L to history. Soil moisture replenished to ${appState.farm.soilMoisture}%.`, 'info');
  }

  // ==========================================================================
  // 6. CSV Export Generator
  // ==========================================================================

  function downloadCsvReport() {
    if (!appState.history || appState.history.length === 0) {
      showToast('No irrigation records to export.', 'warning');
      return;
    }

    const headers = ['Session ID', 'Date & Time', 'Crop & Growth Stage', 'Duration (Minutes)', 'Water Pumped (Litres)', 'Water Saved vs Flood (Litres)', 'Water Source Method', 'Execution Status'];
    const rows = appState.history.map(item => [
      `"${item.id}"`,
      `"${item.date}"`,
      `"${item.crop}"`,
      item.duration,
      item.pumped,
      item.saved,
      `"${item.method}"`,
      `"${item.status}"`
    ]);

    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    const timestamp = new Date().toISOString().slice(0, 10);
    link.setAttribute('href', url);
    link.setAttribute('download', `JalRakshak_Irrigation_Report_${timestamp}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    showToast('Download started: Irrigation audit CSV file exported.', 'success');
  }

  // ==========================================================================
  // 7. Event Listeners & Interactive Handlers
  // ==========================================================================

  function initEventListeners() {
    // 1. Navigation switching
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
      item.addEventListener('click', (e) => {
        const view = item.getAttribute('data-view');
        switchView(view);
      });
    });

    // Mobile menu toggle
    const mobileBtn = document.getElementById('mobile-menu-toggle');
    const sidebar = document.getElementById('sidebar');
    if (mobileBtn && sidebar) {
      mobileBtn.addEventListener('click', () => {
        sidebar.classList.toggle('mobile-open');
      });
    }

    // 2. Preset Selector
    const presetSelect = document.getElementById('farm-preset-select');
    if (presetSelect) {
      presetSelect.addEventListener('change', (e) => {
        const val = e.target.value;
        if (FARM_PRESETS[val]) {
          appState.farm = JSON.parse(JSON.stringify(FARM_PRESETS[val]));
          saveStoredData(STORAGE_KEYS.FARM, appState.farm);
          renderAll();
          showToast(`Switched farm profile to "${appState.farm.farmName}"`, 'info');
        }
      });
    }

    // 3. Quick Analyze Button in Header
    const btnQuickAnalyze = document.getElementById('btn-quick-analyze');
    if (btnQuickAnalyze) {
      btnQuickAnalyze.addEventListener('click', () => {
        renderAll();
        switchView('advisor');
        showToast('AI Advisory Analysis recalculated with current telemetry!', 'success');
      });
    }

    // 4. Reset Demo Data Button & Modal
    const btnResetDemo = document.getElementById('btn-reset-demo');
    const modalReset = document.getElementById('modal-reset-confirm');
    const btnCancelReset = document.getElementById('btn-cancel-reset-modal');
    const btnConfirmReset = document.getElementById('btn-confirm-reset');

    if (btnResetDemo && modalReset) {
      btnResetDemo.addEventListener('click', () => {
        modalReset.classList.add('active');
      });
    }

    if (btnCancelReset && modalReset) {
      btnCancelReset.addEventListener('click', () => {
        modalReset.classList.remove('active');
      });
    }

    if (btnConfirmReset && modalReset) {
      btnConfirmReset.addEventListener('click', () => {
        modalReset.classList.remove('active');
        appState.farm = JSON.parse(JSON.stringify(FARM_PRESETS.punjab));
        appState.history = JSON.parse(JSON.stringify(DEFAULT_HISTORY));
        saveStoredData(STORAGE_KEYS.FARM, appState.farm);
        saveStoredData(STORAGE_KEYS.HISTORY, appState.history);
        if (presetSelect) presetSelect.value = 'punjab';
        renderAll();
        showToast('All parameters and irrigation logs reset to default demo baseline.', 'info');
      });
    }

    // 5. Dashboard Action Buttons
    const btnDashToPump = document.getElementById('btn-dash-to-pump');
    if (btnDashToPump) {
      btnDashToPump.addEventListener('click', () => {
        switchView('pump');
      });
    }

    const btnDashToAdvisor = document.getElementById('btn-dash-to-advisor');
    if (btnDashToAdvisor) {
      btnDashToAdvisor.addEventListener('click', () => {
        switchView('advisor');
      });
    }

    // 6. Farm Input Form Real-time Sliders & Submission
    bindSliderWithDisplay('input-soil-moisture', 'val-soil-moisture', '%');
    bindSliderWithDisplay('input-temperature', 'val-temperature', '°C');
    bindSliderWithDisplay('input-humidity', 'val-humidity', '%');

    // Changing crop type or soil dynamically updates specs
    const cropSelect = document.getElementById('input-crop-type');
    const soilSelect = document.getElementById('input-soil-type');
    const stageSelect = document.getElementById('input-growth-stage');

    [cropSelect, soilSelect, stageSelect].forEach(sel => {
      if (sel) {
        sel.addEventListener('change', () => {
          appState.farm.cropType = cropSelect.value;
          appState.farm.soilType = soilSelect.value;
          appState.farm.growthStage = stageSelect.value;
          renderAll();
        });
      }
    });

    const farmForm = document.getElementById('farm-input-form');
    if (farmForm) {
      farmForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const nameInput = document.getElementById('input-farm-name');
        const areaInput = document.getElementById('input-farm-area');
        let hasError = false;

        if (!nameInput.value.trim()) {
          document.getElementById('feedback-farm-name').classList.add('visible');
          hasError = true;
        } else {
          document.getElementById('feedback-farm-name').classList.remove('visible');
        }

        const areaVal = parseFloat(areaInput.value);
        if (isNaN(areaVal) || areaVal < 0.1 || areaVal > 500) {
          document.getElementById('feedback-farm-area').classList.add('visible');
          hasError = true;
        } else {
          document.getElementById('feedback-farm-area').classList.remove('visible');
        }

        if (hasError) return;

        appState.farm = {
          farmName: nameInput.value.trim(),
          farmArea: areaVal,
          cropType: cropSelect.value,
          soilType: soilSelect.value,
          growthStage: stageSelect.value,
          soilMoisture: parseInt(document.getElementById('input-soil-moisture').value, 10),
          temperature: parseFloat(document.getElementById('input-temperature').value),
          humidity: parseInt(document.getElementById('input-humidity').value, 10),
          expectedRainfall: parseFloat(document.getElementById('input-rainfall').value) || 0,
          waterSource: document.getElementById('input-water-source').value
        };

        saveStoredData(STORAGE_KEYS.FARM, appState.farm);
        renderAll();
        showToast('Farm parameters saved & AI recommendation recalculated!', 'success');
        switchView('advisor');
      });
    }

    const btnResetForm = document.getElementById('btn-reset-form');
    if (btnResetForm) {
      btnResetForm.addEventListener('click', () => {
        renderFarmInputForm();
        showToast('Form inputs reverted to active farm parameters.', 'info');
      });
    }

    // 7. Advisor Activate Pump CTA
    const btnAdvisorPump = document.getElementById('btn-advisor-activate-pump');
    if (btnAdvisorPump) {
      btnAdvisorPump.addEventListener('click', () => {
        switchView('pump');
      });
    }

    const btnRecalcAdvisor = document.getElementById('btn-recalc-advisor');
    if (btnRecalcAdvisor) {
      btnRecalcAdvisor.addEventListener('click', () => {
        renderAll();
        showToast('Agronomic equation updated.', 'info');
      });
    }

    // 8. Pump Controls & Confirmation Modal
    const btnTogglePump = document.getElementById('btn-toggle-pump');
    const modalPump = document.getElementById('modal-pump-confirm');
    const btnCancelPumpModal = document.getElementById('btn-cancel-pump-modal');
    const btnConfirmStartPump = document.getElementById('btn-confirm-start-pump');
    const btnEmergencyStop = document.getElementById('btn-emergency-stop');

    if (btnTogglePump) {
      btnTogglePump.addEventListener('click', () => {
        if (appState.pump.isRunning) {
          stopPumpSimulation('Stopped Manually');
        } else {
          // Open Confirmation Modal
          const adv = appState.advisor;
          const targetMins = adv.irrigationRequired ? adv.durationMinutes : 30;
          const targetLitres = adv.irrigationRequired ? adv.waterRequiredLitres : 15000;

          setText('modal-pump-duration', `${targetMins} minutes`);
          setText('modal-pump-litres', `${targetLitres.toLocaleString()} Litres`);
          setText('modal-pump-crop', `${appState.farm.cropType} (${appState.farm.growthStage})`);

          if (modalPump) modalPump.classList.add('active');
        }
      });
    }

    if (btnCancelPumpModal && modalPump) {
      btnCancelPumpModal.addEventListener('click', () => {
        modalPump.classList.remove('active');
      });
    }

    if (btnConfirmStartPump && modalPump) {
      btnConfirmStartPump.addEventListener('click', () => {
        modalPump.classList.remove('active');
        startPumpSimulation();
      });
    }

    if (btnEmergencyStop) {
      btnEmergencyStop.addEventListener('click', () => {
        if (appState.pump.isRunning) {
          stopPumpSimulation('Emergency Cutoff');
          showToast('Emergency Stop Activated: Motor Power Terminated.', 'warning');
        } else {
          showToast('Pump is currently idle.', 'info');
        }
      });
    }

    // Duration Selector Chips
    const durationChips = document.querySelectorAll('.duration-chip');
    durationChips.forEach(chip => {
      chip.addEventListener('click', () => {
        durationChips.forEach(c => c.classList.remove('selected'));
        chip.classList.add('selected');

        const minsAttr = chip.getAttribute('data-mins');
        let mins = 30;
        if (minsAttr === 'recommended') {
          mins = appState.advisor.irrigationRequired ? appState.advisor.durationMinutes : 30;
          setText('selected-duration-label', `AI Target: ${mins} mins`);
        } else {
          mins = parseInt(minsAttr, 10);
          setText('selected-duration-label', `Manual: ${mins} mins`);
        }
        appState.pump.targetSeconds = mins * 60;
      });
    });

    // 9. Weather Intelligence Manual Adjuster & Presets
    const manualTemp = document.getElementById('manual-weather-temp');
    const manualHum = document.getElementById('manual-weather-hum');
    const lblTemp = document.getElementById('lbl-manual-temp');
    const lblHum = document.getElementById('lbl-manual-hum');

    if (manualTemp && lblTemp) {
      manualTemp.addEventListener('input', () => {
        lblTemp.textContent = `${manualTemp.value}°C`;
      });
    }

    if (manualHum && lblHum) {
      manualHum.addEventListener('input', () => {
        lblHum.textContent = `${manualHum.value}%`;
      });
    }

    const weatherForm = document.getElementById('weather-manual-form');
    if (weatherForm) {
      weatherForm.addEventListener('submit', (e) => {
        e.preventDefault();
        appState.farm.temperature = parseFloat(manualTemp.value);
        appState.farm.humidity = parseInt(manualHum.value, 10);
        appState.farm.expectedRainfall = parseFloat(document.getElementById('manual-weather-rain').value) || 0;
        saveStoredData(STORAGE_KEYS.FARM, appState.farm);
        renderAll();
        showToast('Weather conditions updated and farm advisory recalibrated!', 'success');
      });
    }

    // Quick Weather Scenario Buttons
    const weatherPresetBtns = document.querySelectorAll('.weather-preset-btn');
    weatherPresetBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const preset = btn.getAttribute('data-preset');
        if (preset === 'hot-dry') {
          appState.farm.temperature = 38.0;
          appState.farm.humidity = 25;
          appState.farm.expectedRainfall = 0;
        } else if (preset === 'monsoon') {
          appState.farm.temperature = 26.0;
          appState.farm.humidity = 88;
          appState.farm.expectedRainfall = 35;
        } else if (preset === 'mild') {
          appState.farm.temperature = 24.0;
          appState.farm.humidity = 55;
          appState.farm.expectedRainfall = 0;
        } else if (preset === 'normal') {
          appState.farm.temperature = 28.5;
          appState.farm.humidity = 48;
          appState.farm.expectedRainfall = 0;
        }
        saveStoredData(STORAGE_KEYS.FARM, appState.farm);
        renderAll();
        showToast(`Applied weather scenario: ${btn.textContent}`, 'info');
      });
    });

    // 10. Alerts & History Buttons
    const btnRefreshAlerts = document.getElementById('btn-refresh-alerts');
    if (btnRefreshAlerts) {
      btnRefreshAlerts.addEventListener('click', () => {
        renderAlerts();
        showToast('Alert triggers re-scanned across sensors.', 'info');
      });
    }

    const btnAddDummyLog = document.getElementById('btn-add-dummy-log');
    if (btnAddDummyLog) {
      btnAddDummyLog.addEventListener('click', () => {
        const dummy = {
          id: `IRR-${Math.floor(1000 + Math.random() * 9000)}`,
          date: new Date().toISOString().slice(0, 16).replace('T', ' '),
          crop: `${appState.farm.cropType} (${appState.farm.growthStage})`,
          duration: 45,
          pumped: 13500,
          saved: 8900,
          method: appState.farm.waterSource,
          status: 'Completed'
        };
        appState.history.unshift(dummy);
        saveStoredData(STORAGE_KEYS.HISTORY, appState.history);
        renderHistoryTable();
        showToast('Test irrigation session added to log.', 'success');
      });
    }

    const btnDownloadCsv = document.getElementById('btn-download-csv');
    if (btnDownloadCsv) {
      btnDownloadCsv.addEventListener('click', downloadCsvReport);
    }
  }

  function bindSliderWithDisplay(sliderId, displayId, unit) {
    const slider = document.getElementById(sliderId);
    const display = document.getElementById(displayId);
    if (slider && display) {
      slider.addEventListener('input', () => {
        display.textContent = `${slider.value}${unit}`;
      });
    }
  }

  function switchView(viewName) {
    const views = document.querySelectorAll('.view-section');
    views.forEach(v => v.classList.remove('active'));

    const target = document.getElementById(`view-${viewName}`);
    if (target) {
      target.classList.add('active');
      appState.activeView = viewName;
    }

    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(n => {
      if (n.getAttribute('data-view') === viewName) {
        n.classList.add('active');
      } else {
        n.classList.remove('active');
      }
    });

    // Update Header Titles
    const titles = {
      dashboard: { title: 'Dashboard Overview', sub: 'Real-time telemetry and AI recommendations' },
      'farm-input': { title: 'Smart Farm Input', sub: 'Agronomic profile configuration and crop variables' },
      advisor: { title: 'AI Irrigation Advisor', sub: 'Intelligent decision engine and water budgeting' },
      pump: { title: 'Irrigation Control Console', sub: 'Simulated motor activation and water tracking' },
      weather: { title: 'Weather Intelligence', sub: 'Microclimate monitoring and forecast simulation' },
      water: { title: 'Water Management', sub: 'Volumetric water conservation and system efficiency' },
      analytics: { title: 'Analytics & Visualization', sub: 'Native trend telemetry and soil moisture curves' },
      alerts: { title: 'Field Alerts Center', sub: 'Automated agronomic risk notices and advisories' },
      history: { title: 'Irrigation Log & Data Export', sub: 'Audit history and downloadable CSV reporting' }
    };

    if (titles[viewName]) {
      setText('page-title', titles[viewName].title);
      setText('page-subtitle', titles[viewName].sub);
    }

    // Close mobile sidebar if open
    const sidebar = document.getElementById('sidebar');
    if (sidebar) sidebar.classList.remove('mobile-open');

    // If analytics is opened, re-render SVG charts
    if (viewName === 'analytics') {
      renderAnalyticsCharts();
    }
  }

  // Toast Notification Utility
  function showToast(msg, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = 'toast';
    if (type === 'warning') toast.style.borderLeftColor = 'var(--alert-amber)';
    if (type === 'danger') toast.style.borderLeftColor = 'var(--alert-red)';

    toast.innerHTML = `
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <circle cx="12" cy="12" r="10"></circle>
        <line x1="12" y1="16" x2="12" y2="12"></line>
        <line x1="12" y1="8" x2="12.01" y2="8"></line>
      </svg>
      <span>${msg}</span>
    `;

    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(8px)';
      toast.style.transition = 'all 0.25s ease';
      setTimeout(() => {
        if (toast.parentNode) toast.parentNode.removeChild(toast);
      }, 300);
    }, 3500);
  }

  function setText(id, text) {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  }

  function setInputValue(id, val) {
    const el = document.getElementById(id);
    if (el) el.value = val;
  }

  // ==========================================================================
  // 8. Bootstrap Initializer
  // ==========================================================================

  function init() {
    initEventListeners();
    renderAll();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
