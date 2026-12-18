const fs = require('fs');
const path = require('path');
const axios = require('axios');
const env = require('../config/environment');

const GEMINI_ENDPOINT = () =>
  `https://generativelanguage.googleapis.com/v1beta/models/${env.GEMINI_MODEL || 'gemini-2.0-flash'}:generateContent`;

const readImageAsBase64 = (imagePathOrUrl) => {
  if (!imagePathOrUrl) return null;
  try {
    let localPath = imagePathOrUrl;
    if (imagePathOrUrl.startsWith('/uploads/')) {
      localPath = path.join(__dirname, '..', imagePathOrUrl);
    }
    if (fs.existsSync(localPath)) {
      const data = fs.readFileSync(localPath);
      const ext = path.extname(localPath).toLowerCase();
      const mimeType =
        ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : 'image/jpeg';
      return { base64: data.toString('base64'), mimeType };
    }
  } catch (err) {
    console.error('Image base64 read error:', err.message);
  }
  return null;
};

const callGemini = async (parts, expectJson = true) => {
  if (!env.GEMINI_API_KEY) {
    return null;
  }

  try {
    const response = await axios.post(
      `${GEMINI_ENDPOINT()}?key=${env.GEMINI_API_KEY}`,
      {
        contents: [{ parts }],
        generationConfig: {
          temperature: 0.3,
          ...(expectJson ? { responseMimeType: 'application/json' } : {}),
        },
      },
      { timeout: 30000 }
    );

    const text = response.data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) return null;

    if (expectJson) {
      const cleaned = text.replace(/```json\s*|```/g, '').trim();
      return JSON.parse(cleaned);
    }
    return text;
  } catch (error) {
    console.error('Gemini API error:', error.response?.data?.error?.message || error.message);
    return null;
  }
};

const analyzeCropDisease = async ({ cropName, symptomsDescription, imagePath }) => {
  const imgData = readImageAsBase64(imagePath);

  if (env.GEMINI_API_KEY) {
    const prompt = `You are an agricultural plant pathology assistant for Indian farmers.
Analyze the crop "${cropName}" with farmer-reported symptoms: "${symptomsDescription || 'Not specified'}".
${imgData ? 'Inspect the attached crop image carefully. If the image is blurry, dark, or does not clearly show plant leaves/stems/fruits, set imageUnclear to true and advise uploading a clearer photo.' : 'No image was provided, rely carefully on the symptom description and state limitations.'}
SAFETY RULES:
- Preliminary suggestion ONLY, never a confirmed scientific diagnosis.
- Do NOT prescribe exact chemical pesticide dosages or banned chemicals. Give general guidance to consult local Krishi Vigyan Kendra (KVK) or agricultural officer and follow label/locally approved guidance.
- Only include confidenceLevel if meaningfully inferable, otherwise state "Preliminary visual/symptom estimate".
Return valid JSON with exact keys:
{
  "cropName": string,
  "possibleDisease": string,
  "diseaseIdentification": string,
  "confidenceLevel": string,
  "visibleSymptoms": [string],
  "possibleCauses": [string],
  "environmentalConditions": [string],
  "recommendedTreatment": [string],
  "preventionMethods": [string],
  "organicTreatmentOptions": [string],
  "chemicalTreatmentGuidance": string,
  "whenToContactExpert": string,
  "imageUnclear": boolean,
  "disclaimer": string
}`;

    const parts = [{ text: prompt }];
    if (imgData) {
      parts.push({ inline_data: { mime_type: imgData.mimeType, data: imgData.base64 } });
    }

    const aiResult = await callGemini(parts, true);
    if (aiResult) {
      return {
        result: {
          ...aiResult,
          disclaimer:
            aiResult.disclaimer ||
            'Preliminary AI-assisted assessment only — not a confirmed laboratory or scientific diagnosis. Verify with your local Agricultural Extension Officer or Krishi Vigyan Kendra (KVK).',
        },
        source: 'gemini_ai',
        isLiveAI: true,
      };
    }
  }

  // Honest structured offline advisory fallback when GEMINI_API_KEY is missing or unavailable
  const text = (symptomsDescription || '').toLowerCase();
  let possibleDisease = 'Preliminary Stress / Fungal Leaf Spot Suspected (API Key Required for Vision AI)';
  let symptoms = ['Reported symptoms: ' + (symptomsDescription || 'Visual inspection requested')];
  let causes = ['High humidity or irregular moisture', 'Possible fungal, bacterial, or nutrient stress'];

  if (text.includes('yellow') || text.includes('chlorosis')) {
    possibleDisease = 'Possible Nitrogen/Iron Deficiency or Early Viral/Blight Stress';
    causes = ['Soil nutrient imbalance (Nitrogen/Magnesium/Iron)', 'Waterlogging or root stress', 'Sap-sucking insect vectors'];
  } else if (text.includes('spot') || text.includes('blight') || text.includes('brown')) {
    possibleDisease = 'Possible Leaf Spot / Early or Late Blight Symptoms';
    causes = ['Fungal pathogens favored by humid weather', 'Overhead irrigation splashing spores onto foliage'];
  } else if (text.includes('white') || text.includes('powder')) {
    possibleDisease = 'Possible Powdery Mildew';
    causes = ['Dry days followed by cool humid nights', 'Dense canopy with low airflow'];
  } else if (text.includes('wilt') || text.includes('droop')) {
    possibleDisease = 'Possible Vascular Wilt or Root Rot Stress';
    causes = ['Soil-borne fungal infection or poor drainage', 'Moisture stress'];
  }

  return {
    result: {
      cropName,
      possibleDisease,
      diseaseIdentification:
        'Live Gemini Vision AI is currently not configured (GEMINI_API_KEY missing). Below is a preliminary rule-based agricultural checklist based on your inputs.',
      confidenceLevel: 'Not available (Live AI model not connected)',
      visibleSymptoms: symptoms,
      possibleCauses: causes,
      environmentalConditions: [
        'Prolonged leaf wetness or high relative humidity (>75%)',
        'Sudden temperature fluctuations or poor field drainage',
      ],
      recommendedTreatment: [
        'Isolate and carefully inspect affected leaves/plants to prevent spread.',
        'Avoid overhead watering during late evening hours.',
        'Ensure proper spacing and weed removal for better air circulation.',
      ],
      preventionMethods: [
        'Use certified disease-resistant seeds for the next sowing cycle.',
        'Practice crop rotation with non-host crops.',
        'Maintain balanced soil nutrition and drainage channels.',
      ],
      organicTreatmentOptions: [
        'Remove and safely dispose of severely infected leaves away from the field.',
        'Consider locally approved neem-based foliar sprays or Trichoderma bio-agents as recommended by local extension officers.',
      ],
      chemicalTreatmentGuidance:
        'Do not apply chemical fungicides or pesticides without confirmation. Consult your nearest Krishi Vigyan Kendra (KVK) or licensed agri-input dealer for locally approved products and safe label-compliant usage.',
      whenToContactExpert:
        'Contact an Agricultural Extension Officer immediately if more than 15–20% of the field shows rapid yellowing, wilting, or stem lesions.',
      imageUnclear: !imgData,
      disclaimer:
        'IMPORTANT: Gemini Vision API key is not configured, so image-based AI detection is unavailable. This preliminary checklist is NOT a confirmed scientific diagnosis and does not prescribe chemical dosages.',
    },
    source: 'offline_advisory_fallback',
    isLiveAI: false,
  };
};

const analyzeAnimalHealth = async ({
  animalType,
  animalAge,
  animalBreed,
  symptomsDescription,
  symptomDuration,
  imagePath,
}) => {
  const imgData = readImageAsBase64(imagePath);

  if (env.GEMINI_API_KEY) {
    const prompt = `You are a veterinary triage assistant for Indian livestock farmers (NOT a licensed veterinarian).
Animal: ${animalType}, Age: ${animalAge || 'Unknown'}, Breed: ${animalBreed || 'Local/Unspecified'}.
Symptoms: "${symptomsDescription}". Duration: "${symptomDuration || 'Unspecified'}".
${imgData ? 'Analyze the attached image carefully alongside the symptom description.' : 'No image attached; evaluate symptom text.'}
SAFETY RULES:
- Never claim the diagnosis is medically confirmed.
- NEVER prescribe medications, antibiotics, injections, or dosages.
- If symptoms suggest an emergency (high fever, breathing distress, inability to stand, severe bleeding, bloat, paralysis, sudden collapse, frothy mouth), set isEmergency: true and provide a prominent emergencyWarning to contact a veterinarian immediately.
Return valid JSON with exact keys:
{
  "possibleHealthProblem": string,
  "observedSymptoms": [string],
  "possibleCauses": [string],
  "possibleDisease": string,
  "preventiveMeasures": [string],
  "basicCareRecommendations": [string],
  "recommendedNextSteps": [string],
  "veterinaryConsultationAdvice": string,
  "isEmergency": boolean,
  "emergencyWarning": string,
  "disclaimer": string
}`;

    const parts = [{ text: prompt }];
    if (imgData) {
      parts.push({ inline_data: { mime_type: imgData.mimeType, data: imgData.base64 } });
    }

    const aiResult = await callGemini(parts, true);
    if (aiResult) {
      return {
        result: {
          ...aiResult,
          disclaimer:
            aiResult.disclaimer ||
            'Preliminary AI triage guidance only — NOT a medically confirmed veterinary diagnosis. Do not administer medicines without a qualified veterinarian.',
        },
        source: 'gemini_ai',
        isLiveAI: true,
      };
    }
  }

  const lower = (symptomsDescription || '').toLowerCase();
  const emergencyKeywords = [
    'bleed',
    'breath',
    'collapse',
    'bloat',
    'swollen',
    'fever',
    'cannot stand',
    'unable to stand',
    'seizure',
    'unconscious',
    'foaming',
    'blood',
  ];
  const isEmergency = emergencyKeywords.some((kw) => lower.includes(kw));

  return {
    result: {
      possibleHealthProblem: `Preliminary Livestock Triage for ${animalType} (Live Gemini AI not configured)`,
      observedSymptoms: [symptomsDescription],
      possibleCauses: [
        'Dietary imbalance, contaminated water/fodder, or sudden feed change',
        'Infectious viral/bacterial/parasitic stress or heat stress',
      ],
      possibleDisease:
        'Requires physical examination by a registered veterinarian for accurate identification.',
      preventiveMeasures: [
        'Keep animal shelter clean, dry, and well-ventilated.',
        'Provide clean drinking water and unspoiled fodder.',
        'Follow scheduled government livestock vaccination and deworming programs.',
      ],
      basicCareRecommendations: [
        'Separate the unwell animal from the rest of the herd/flock as a precaution.',
        'Keep the animal in shade with easy access to clean fresh water.',
        'Monitor feed intake, water intake, and temperature until the vet arrives.',
      ],
      recommendedNextSteps: [
        'Contact your nearest Government Veterinary Hospital or mobile veterinary clinic (1962 helpline where available).',
        'Share exact symptom duration, age, and recent feed changes with the veterinarian.',
      ],
      veterinaryConsultationAdvice:
        'Schedule an immediate examination by a qualified veterinarian before giving any medication or injections.',
      isEmergency,
      emergencyWarning: isEmergency
        ? 'URGENT WARNING: Reported symptoms may indicate a serious or life-threatening condition. Contact a qualified veterinarian immediately!'
        : '',
      disclaimer:
        'IMPORTANT: Gemini AI key is not configured. This is general livestock care guidance, NOT a confirmed medical diagnosis, and prescribes NO medication or dosage.',
    },
    source: 'offline_advisory_fallback',
    isLiveAI: false,
  };
};

const generateCropRecommendations = async (inputs) => {
  if (env.GEMINI_API_KEY) {
    const prompt = `You are an Indian agronomy advisor. Recommend 4 suitable crops based on:
State: ${inputs.state}, District: ${inputs.district}, Season: ${inputs.season}, Soil Type: ${inputs.soilType},
Soil pH: ${inputs.soilPh || 'Not provided'}, Avg Temp: ${inputs.temperature || 'Not provided'}°C,
Rainfall: ${inputs.rainfall || 'Not provided'} mm, Water Availability: ${inputs.waterAvailability || 'Moderate'},
Land Area: ${inputs.landArea || '1'} acres, Irrigation: ${inputs.irrigationFacilities || 'Standard'}.

IMPORTANT: Clearly mark all production, cost, and selling price ranges as rough estimates that vary with local conditions.
Return valid JSON:
{
  "recommendations": [
    {
      "cropName": string,
      "suitablePlantingSeason": string,
      "expectedGrowingDuration": string,
      "waterRequirements": string,
      "soilRequirements": string,
      "fertilizerConsiderations": string,
      "estimatedProductionRange": string,
      "potentialMarketDemand": string,
      "estimatedCost": string,
      "potentialSellingPrice": string,
      "majorRisks": [string]
    }
  ],
  "disclaimer": string
}`;

    const aiResult = await callGemini([{ text: prompt }], true);
    if (aiResult && Array.isArray(aiResult.recommendations)) {
      return {
        recommendations: aiResult.recommendations,
        disclaimer:
          aiResult.disclaimer ||
          'All yield, cost, and market price ranges are preliminary estimates. Actual outcomes depend on local micro-climate, seed variety, soil health card results, and market conditions.',
        source: 'gemini_ai',
        isLiveAI: true,
      };
    }
  }

  // Regional agronomy reference database fallback by season
  const seasonalCatalog = {
    Kharif: [
      {
        cropName: 'Paddy (Rice)',
        suitablePlantingSeason: 'Kharif (June – July sowing)',
        expectedGrowingDuration: '115 – 140 days',
        waterRequirements: 'High (1000 – 1200 mm / assured irrigation)',
        soilRequirements: 'Clayey loam / Alluvial with good water retention (pH 5.5 – 7.0)',
        fertilizerConsiderations: 'Base NPK recommendation should follow local Soil Health Card; split nitrogen application.',
        estimatedProductionRange: '18 – 26 quintals per acre (estimated)',
        potentialMarketDemand: 'High (MSP & steady domestic procurement)',
        estimatedCost: '₹18,000 – ₹24,000 per acre (estimated)',
        potentialSellingPrice: '₹2,100 – ₹2,500 per quintal (estimated reference range)',
        majorRisks: ['Monsoon delay or dry spells', 'Brown plant hopper & blast disease'],
      },
      {
        cropName: 'Maize (Corn)',
        suitablePlantingSeason: 'Kharif (June – July)',
        expectedGrowingDuration: '95 – 110 days',
        waterRequirements: 'Moderate (500 – 750 mm, sensitive to waterlogging)',
        soilRequirements: 'Well-drained Sandy Loam to Red/Black soil (pH 5.8 – 7.5)',
        fertilizerConsiderations: 'Balanced NPK + Zinc micronutrient if soil is deficient.',
        estimatedProductionRange: '20 – 28 quintals per acre (estimated)',
        potentialMarketDemand: 'Strong (Poultry feed & starch industry demand)',
        estimatedCost: '₹14,000 – ₹19,000 per acre (estimated)',
        potentialSellingPrice: '₹1,900 – ₹2,350 per quintal (estimated reference range)',
        majorRisks: ['Fall armyworm pest', 'Waterlogging in heavy clay soils'],
      },
      {
        cropName: 'Red Gram (Tur / Arhar)',
        suitablePlantingSeason: 'Kharif (June – July)',
        expectedGrowingDuration: '150 – 175 days',
        waterRequirements: 'Low to Moderate (drought-tolerant once established)',
        soilRequirements: 'Well-drained Black Cotton or Red Loam (pH 6.0 – 7.5)',
        fertilizerConsiderations: 'Rhizobium seed treatment + moderate phosphorus.',
        estimatedProductionRange: '5 – 8 quintals per acre (estimated)',
        potentialMarketDemand: 'High (Strong domestic pulse demand)',
        estimatedCost: '₹10,000 – ₹14,000 per acre (estimated)',
        potentialSellingPrice: '₹6,800 – ₹8,500 per quintal (estimated reference range)',
        majorRisks: ['Pod borer at flowering stage', 'Excess rain during flowering'],
      },
    ],
    Rabi: [
      {
        cropName: 'Bengal Gram (Chickpea / Chana)',
        suitablePlantingSeason: 'Rabi (October – November)',
        expectedGrowingDuration: '100 – 120 days',
        waterRequirements: 'Low (1–2 light irrigations at branching/pod filling)',
        soilRequirements: 'Black Cotton or Loamy soil with good drainage (pH 6.0 – 7.5)',
        fertilizerConsiderations: 'Low nitrogen need due to nitrogen fixation; focus on Phosphorus & Sulphur.',
        estimatedProductionRange: '6 – 9 quintals per acre (estimated)',
        potentialMarketDemand: 'Steady to High',
        estimatedCost: '₹11,000 – ₹15,000 per acre (estimated)',
        potentialSellingPrice: '₹5,200 – ₹6,200 per quintal (estimated reference range)',
        majorRisks: ['Pod borer', 'Wilt in poorly drained patches'],
      },
      {
        cropName: 'Wheat',
        suitablePlantingSeason: 'Rabi (November)',
        expectedGrowingDuration: '115 – 130 days',
        waterRequirements: 'Moderate (4–5 timely irrigations)',
        soilRequirements: 'Alluvial / Clay Loam (pH 6.0 – 7.5)',
        fertilizerConsiderations: 'Apply basal NPK and top-dress nitrogen at CRI stage as per Soil Health Card.',
        estimatedProductionRange: '16 – 22 quintals per acre (estimated)',
        potentialMarketDemand: 'High (Staple grain)',
        estimatedCost: '₹15,000 – ₹20,000 per acre (estimated)',
        potentialSellingPrice: '₹2,200 – ₹2,600 per quintal (estimated reference range)',
        majorRisks: ['Late heat stress in February–March', 'Yellow rust in cool humid spells'],
      },
      {
        cropName: 'Groundnut (Rabi)',
        suitablePlantingSeason: 'Rabi (November – December)',
        expectedGrowingDuration: '105 – 120 days',
        waterRequirements: 'Moderate (sprinkler irrigation effective)',
        soilRequirements: 'Sandy Loam / Red Loam friable soil (pH 6.0 – 7.0)',
        fertilizerConsiderations: 'Gypsum application at flowering/pegging stage supports pod filling.',
        estimatedProductionRange: '8 – 12 quintals per acre (estimated)',
        potentialMarketDemand: 'Strong (Oilseed & food processing)',
        estimatedCost: '₹16,000 – ₹21,000 per acre (estimated)',
        potentialSellingPrice: '₹5,800 – ₹6,800 per quintal (estimated reference range)',
        majorRisks: ['Leaf spot (Tikka)', 'Aflatoxin if dried poorly'],
      },
    ],
    Zaid: [
      {
        cropName: 'Green Gram (Moong)',
        suitablePlantingSeason: 'Zaid / Summer (March – April)',
        expectedGrowingDuration: '60 – 70 days',
        waterRequirements: 'Low to Moderate (3–4 light irrigations)',
        soilRequirements: 'Well-drained Loamy / Sandy Loam (pH 6.2 – 7.5)',
        fertilizerConsiderations: 'Seed inoculation with Rhizobium; light starter phosphorus.',
        estimatedProductionRange: '3.5 – 5.5 quintals per acre (estimated)',
        potentialMarketDemand: 'High (Short-duration pulse)',
        estimatedCost: '₹8,000 – ₹11,500 per acre (estimated)',
        potentialSellingPrice: '₹7,200 – ₹8,600 per quintal (estimated reference range)',
        majorRisks: ['Yellow mosaic virus (whitefly vector)', 'Pre-monsoon rain at harvest'],
      },
      {
        cropName: 'Watermelon',
        suitablePlantingSeason: 'Zaid (February – March)',
        expectedGrowingDuration: '75 – 90 days',
        waterRequirements: 'Moderate (Drip irrigation with mulching ideal)',
        soilRequirements: 'Sandy Loam / Riverbed Alluvial (pH 6.0 – 7.0)',
        fertilizerConsiderations: 'Organic compost + balanced potash for fruit sweetness.',
        estimatedProductionRange: '100 – 150 quintals per acre (estimated)',
        potentialMarketDemand: 'Peak summer demand',
        estimatedCost: '₹22,000 – ₹30,000 per acre (estimated)',
        potentialSellingPrice: '₹900 – ₹1,600 per quintal (estimated reference range)',
        majorRisks: ['Fruit fly & downy mildew', 'Perishable price swings'],
      },
      {
        cropName: 'Sesame (Til)',
        suitablePlantingSeason: 'Zaid / Summer (February – March)',
        expectedGrowingDuration: '80 – 90 days',
        waterRequirements: 'Low (Heat tolerant)',
        soilRequirements: 'Light Sandy Loam to Red Soil (pH 5.5 – 7.5)',
        fertilizerConsiderations: 'Low external input; well-rotted FYM + light NPK.',
        estimatedProductionRange: '3 – 4.5 quintals per acre (estimated)',
        potentialMarketDemand: 'Good export & oil extraction demand',
        estimatedCost: '₹7,500 – ₹10,500 per acre (estimated)',
        potentialSellingPrice: '₹9,500 – ₹12,000 per quintal (estimated reference range)',
        majorRisks: ['Phyllody disease', 'Shattering losses if harvested late'],
      },
    ],
  };

  const list = seasonalCatalog[inputs.season] || seasonalCatalog.Kharif;
  return {
    recommendations: list,
    disclaimer:
      'Estimates shown are indicative reference values based on general Indian agronomic profiles for ' +
      `${inputs.district}, ${inputs.state} (${inputs.season} season). Actual yields, costs, and prices depend on soil test results, seed selection, irrigation, and market conditions.`,
    source: 'agronomy_reference_engine',
    isLiveAI: false,
  };
};

const chatWithAgriAssistant = async ({ message, history = [], language = 'en' }) => {
  if (env.GEMINI_API_KEY) {
    const langName = language === 'te' ? 'Telugu' : language === 'hi' ? 'Hindi' : 'English';
    const contextText = history
      .slice(-6)
      .map((m) => `${m.role === 'user' ? 'Farmer' : 'Assistant'}: ${m.content}`)
      .join('\n');

    const prompt = `You are AgriTech Smart Assistant helping Indian farmers and agricultural buyers.
Respond clearly and practically in ${langName}.
Safety rules: Never invent live market prices or weather forecasts, never prescribe exact chemical pesticide dosages or veterinary drugs, and clarify when advice is general guidance.
Conversation history:
${contextText}
Current question: ${message}`;

    const reply = await callGemini([{ text: prompt }], false);
    if (reply) {
      return { reply, source: 'gemini_ai', isLiveAI: true };
    }
  }

  const lower = message.toLowerCase();
  let reply =
    'Namaste! I am the AgriTech Assistant. (Note: Gemini live API key is not configured yet, so I am providing verified platform guidance.)\n\n';
  if (lower.includes('price') || lower.includes('mandi')) {
    reply +=
      'For crop prices, please open the Market Prices dashboard to compare Min, Max, Modal, and historical trends across states and mandis.';
  } else if (lower.includes('disease') || lower.includes('leaf') || lower.includes('pest')) {
    reply +=
      'You can upload a clear photo of the affected crop in our Crop Disease Detection module for preliminary symptom analysis, or consult your local Krishi Vigyan Kendra (KVK).';
  } else if (lower.includes('cow') || lower.includes('goat') || lower.includes('buffalo') || lower.includes('animal')) {
    reply +=
      'Please visit the Animal Health Assistant to log symptoms and duration. For emergencies (high fever, breathing distress, bloat), contact a qualified veterinarian immediately.';
  } else if (lower.includes('weather') || lower.includes('rain')) {
    reply +=
      'Visit the Weather & Climate Intelligence page to view forecasts, spraying advisories, and rainfall risk trends for your district.';
  } else if (lower.includes('land') || lower.includes('lease')) {
    reply +=
      'Explore the Agricultural Land Leasing page to filter available farmland by state, acreage, soil type, and irrigation, and submit lease requests directly.';
  } else {
    reply +=
      'I can help you navigate the Marketplace, Today’s Market Prices, Crop Disease Detection, Animal Health Assistant, Seasonal Crop Recommendations, Weather Advisories, and Land Leasing.';
  }

  return { reply, source: 'offline_advisory_fallback', isLiveAI: false };
};

module.exports = {
  analyzeCropDisease,
  analyzeAnimalHealth,
  generateCropRecommendations,
  chatWithAgriAssistant,
};
