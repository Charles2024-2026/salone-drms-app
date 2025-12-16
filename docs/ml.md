### Machine Learning (ML) in Salone DRMS

The system now includes **lightweight ML-inspired risk prediction and resource planning** features that work out-of-the-box without requiring large historical datasets.

---

## Implemented ML Features

### 1. Risk Prediction (`/api/analytics/risk`)

Calculates **P(incident_type | weather, region, season)** for the next 24 hours.

**How it works:**
- **Base rates (priors)**: historical frequency of each incident type
- **Seasonal adjustments**: Sierra Leone's rainy season (May–Oct) increases flood/landslide/storm risk
- **Weather factors**: Open-Meteo forecast data (precipitation, wind, temperature, humidity)
- **Regional factors**: terrain and historical vulnerability per region
- **Historical boost**: recent incident counts in the region increase risk

**Output per region:**
- Overall risk score (0–1)
- Per-incident-type probability + risk level (LOW/MODERATE/HIGH/VERY_HIGH)
- Contributing factors (human-readable explanations)

### 2. Resource Planning (`/api/analytics/planning`)

Generates **7-day incident volume forecasts** for staffing and resource staging.

**How it works:**
- **Historical daily averages**: incidents per region over the past 90 days
- **Day-of-week patterns**: weekends typically have fewer reports
- **Seasonal multiplier**: rainy season increases volume
- **Weather adjustment**: near-term forecast impacts first 2 days

**Output per region:**
- Expected incidents per day (with confidence intervals)
- Risk level and staffing recommendation (MINIMAL/NORMAL/INCREASED/MAXIMUM)
- Resource recommendations: ambulances, fire trucks, rescue teams, medical personnel

---

## Dashboard Access

The **Analytics** page (`/dashboard/analytics`) is available to:
- SUPER_ADMIN
- ADMIN
- COORDINATOR

Features:
- **Risk Prediction tab**: select a region → view 24h risk by incident type with contributing factors
- **Resource Planning tab**: select a region → view 7-day forecast table + resource recommendations

---

## Technical Notes

### Why this approach (not deep ML)?

1. **Works without historical labels**: the model uses weather + seasonal + regional priors instead of requiring years of labeled incident data.
2. **Transparent & explainable**: during emergencies, teams need to understand *why* an alert was raised.
3. **Fast & serverless-friendly**: no GPU, no model files — runs entirely on Prisma queries + Open-Meteo API.

### When to upgrade to trained models

Once you have 1–2 years of incident data with timestamps, locations, and outcomes, you can:

1. Train a **logistic regression or gradient-boosted classifier** on features like:
   - 24h/48h precipitation forecast
   - Soil moisture (if available)
   - River gauge levels (if available)
   - Historical incident density
   - Terrain slope
   - Day of week / month

2. Replace the `calculateWeatherRiskFactor()` function in `lib/ml/riskModel.ts` with model inference.

3. Keep the rule-based baseline as a **fallback** for robustness.

---

## File Locations

| Feature | Files |
|---------|-------|
| Risk model | `lib/ml/riskModel.ts` |
| Planning model | `lib/ml/resourcePlanning.ts` |
| Risk API | `app/api/analytics/risk/route.ts` |
| Planning API | `app/api/analytics/planning/route.ts` |
| Dashboard UI | `app/dashboard/analytics/page.tsx` |
| Region definitions | `lib/weather/regions.ts` |

---

## Example API Responses

### GET /api/analytics/risk
```json
{
  "success": true,
  "generatedAt": "2025-12-16T10:00:00.000Z",
  "regions": [
    {
      "region": "Western Area Urban",
      "lat": 8.4657,
      "lng": -13.2317,
      "overallRisk": 0.42,
      "predictions": [
        {
          "region": "Western Area Urban",
          "incidentType": "FLOOD",
          "probability": 0.42,
          "riskLevel": "HIGH",
          "factors": ["Heavy rainfall expected (65mm)", "Rainy season elevated risk"],
          "confidence": 0.75
        }
      ]
    }
  ]
}
```

### GET /api/analytics/planning
```json
{
  "success": true,
  "generatedAt": "2025-12-16T10:00:00.000Z",
  "regions": [
    {
      "region": "Western Area Urban",
      "weeklyTotal": 4.2,
      "avgDaily": 0.6,
      "peakDay": "Friday",
      "forecasts": [
        {
          "date": "2025-12-16",
          "dayOfWeek": "Tuesday",
          "expectedIncidents": 0.8,
          "confidenceInterval": { "low": 0.5, "high": 1.1 },
          "riskLevel": "ELEVATED",
          "staffingRecommendation": "NORMAL"
        }
      ],
      "resourceRecommendations": {
        "ambulances": 1,
        "fireTrucks": 1,
        "rescueTeams": 1,
        "medicalPersonnel": 2
      }
    }
  ]
}
```
