"use client";

import { useEffect, useState } from "react";

interface RiskPrediction {
  region: string;
  incidentType: string;
  probability: number;
  riskLevel: string;
  factors: string[];
  confidence: number;
}

interface RegionRisk {
  region: string;
  lat: number;
  lng: number;
  overallRisk: number;
  predictions: RiskPrediction[];
}

interface DailyForecast {
  date: string;
  dayOfWeek: string;
  expectedIncidents: number;
  confidenceInterval: { low: number; high: number };
  riskLevel: string;
  staffingRecommendation: string;
}

interface RegionPlan {
  region: string;
  weeklyTotal: number;
  avgDaily: number;
  peakDay: string;
  forecasts: DailyForecast[];
  resourceRecommendations: {
    ambulances: number;
    fireTrucks: number;
    rescueTeams: number;
    medicalPersonnel: number;
  };
}

const riskColors: Record<string, string> = {
  LOW: "bg-green-100 text-green-800 border-green-200",
  MODERATE: "bg-yellow-100 text-yellow-800 border-yellow-200",
  HIGH: "bg-orange-100 text-orange-800 border-orange-200",
  VERY_HIGH: "bg-red-100 text-red-800 border-red-200",
  NORMAL: "bg-blue-100 text-blue-800 border-blue-200",
  ELEVATED: "bg-amber-100 text-amber-800 border-amber-200",
};

const incidentTypeIcons: Record<string, string> = {
  FLOOD: "🌊",
  LANDSLIDE: "⛰️",
  STORM: "🌪️",
  FIRE: "🔥",
  DROUGHT: "☀️",
};

export default function AnalyticsPage() {
  const [risks, setRisks] = useState<RegionRisk[]>([]);
  const [plans, setPlans] = useState<RegionPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"risk" | "planning">("risk");
  const [selectedRegion, setSelectedRegion] = useState<string | null>(null);

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      setError(null);

      try {
        const [riskRes, planRes] = await Promise.all([
          fetch("/api/analytics/risk"),
          fetch("/api/analytics/planning"),
        ]);

        if (!riskRes.ok || !planRes.ok) {
          throw new Error("Failed to fetch analytics data");
        }

        const riskData = await riskRes.json();
        const planData = await planRes.json();

        setRisks(riskData.regions || []);
        setPlans(planData.regions || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unknown error");
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  const selectedRisk = selectedRegion ? risks.find((r) => r.region === selectedRegion) : null;
  const selectedPlan = selectedRegion ? plans.find((p) => p.region === selectedRegion) : null;

  if (loading) {
    return (
      <div className="py-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <svg className="animate-spin h-8 w-8 text-primary mx-auto mb-4" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
            <p className="text-foreground-muted">Loading analytics...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-6">
        <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
          <p className="text-red-800 font-medium">Error loading analytics</p>
          <p className="text-red-600 text-sm mt-1">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="py-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">Analytics & Predictions</h1>
        <p className="text-foreground-muted text-sm">
          ML-powered risk predictions and resource planning recommendations
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-border pb-2">
        <button
          onClick={() => setActiveTab("risk")}
          className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
            activeTab === "risk"
              ? "bg-primary text-white"
              : "text-foreground-muted hover:text-foreground hover:bg-background-secondary"
          }`}
        >
          🎯 Risk Prediction
        </button>
        <button
          onClick={() => setActiveTab("planning")}
          className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
            activeTab === "planning"
              ? "bg-primary text-white"
              : "text-foreground-muted hover:text-foreground hover:bg-background-secondary"
          }`}
        >
          📊 Resource Planning
        </button>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Region List */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl border border-border overflow-hidden">
            <div className="px-4 py-3 border-b border-border bg-background-secondary">
              <h2 className="font-semibold text-foreground text-sm">Regions</h2>
            </div>
            <div className="divide-y divide-border max-h-[500px] overflow-y-auto">
              {(activeTab === "risk" ? risks : plans).map((item) => {
                const isSelected = selectedRegion === item.region;
                const risk = "overallRisk" in item ? item.overallRisk : 0;
                const total = "weeklyTotal" in item ? (item as RegionPlan).weeklyTotal : 0;

                return (
                  <button
                    key={item.region}
                    onClick={() => setSelectedRegion(item.region)}
                    className={`w-full text-left px-4 py-3 transition-colors ${
                      isSelected ? "bg-primary-light" : "hover:bg-background-secondary"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-foreground text-sm">{item.region}</span>
                      {activeTab === "risk" ? (
                        <span
                          className={`px-2 py-0.5 rounded text-xs font-medium ${
                            risk >= 0.35
                              ? "bg-red-100 text-red-800"
                              : risk >= 0.15
                              ? "bg-yellow-100 text-yellow-800"
                              : "bg-green-100 text-green-800"
                          }`}
                        >
                          {(risk * 100).toFixed(0)}%
                        </span>
                      ) : (
                        <span className="text-xs text-foreground-muted">
                          ~{total.toFixed(1)} /wk
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Detail Panel */}
        <div className="lg:col-span-2 space-y-6">
          {!selectedRegion ? (
            <div className="bg-white rounded-xl border border-border p-8 text-center">
              <p className="text-foreground-muted">Select a region to view details</p>
            </div>
          ) : activeTab === "risk" && selectedRisk ? (
            <>
              {/* Risk Overview */}
              <div className="bg-white rounded-xl border border-border p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold text-foreground">{selectedRisk.region}</h2>
                  <span
                    className={`px-3 py-1 rounded-full text-sm font-medium ${
                      selectedRisk.overallRisk >= 0.35
                        ? "bg-red-100 text-red-800"
                        : selectedRisk.overallRisk >= 0.15
                        ? "bg-yellow-100 text-yellow-800"
                        : "bg-green-100 text-green-800"
                    }`}
                  >
                    Overall Risk: {(selectedRisk.overallRisk * 100).toFixed(0)}%
                  </span>
                </div>
                <p className="text-sm text-foreground-muted">
                  24-hour risk predictions based on weather forecasts, historical patterns, and seasonal factors.
                </p>
              </div>

              {/* Individual Predictions */}
              <div className="bg-white rounded-xl border border-border overflow-hidden">
                <div className="px-6 py-4 border-b border-border">
                  <h3 className="font-semibold text-foreground">Risk by Incident Type</h3>
                </div>
                <div className="divide-y divide-border">
                  {selectedRisk.predictions.map((pred) => (
                    <div key={pred.incidentType} className="p-4">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <span className="text-xl">{incidentTypeIcons[pred.incidentType] || "⚠️"}</span>
                          <span className="font-medium text-foreground">{pred.incidentType}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span
                            className={`px-2 py-0.5 rounded text-xs font-medium border ${
                              riskColors[pred.riskLevel] || riskColors.LOW
                            }`}
                          >
                            {pred.riskLevel}
                          </span>
                          <span className="text-sm font-semibold text-foreground">
                            {(pred.probability * 100).toFixed(0)}%
                          </span>
                        </div>
                      </div>
                      {pred.factors.length > 0 && (
                        <ul className="text-xs text-foreground-muted space-y-1 ml-8">
                          {pred.factors.map((f, i) => (
                            <li key={i}>• {f}</li>
                          ))}
                        </ul>
                      )}
                      <div className="mt-2 ml-8">
                        <div className="w-full bg-gray-200 rounded-full h-1.5">
                          <div
                            className={`h-1.5 rounded-full ${
                              pred.probability >= 0.35
                                ? "bg-red-500"
                                : pred.probability >= 0.15
                                ? "bg-yellow-500"
                                : "bg-green-500"
                            }`}
                            style={{ width: `${Math.min(pred.probability * 100, 100)}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : activeTab === "planning" && selectedPlan ? (
            <>
              {/* Planning Overview */}
              <div className="bg-white rounded-xl border border-border p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold text-foreground">{selectedPlan.region}</h2>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-foreground">
                      {selectedPlan.weeklyTotal.toFixed(1)}
                    </div>
                    <div className="text-xs text-foreground-muted">expected incidents / week</div>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4 mt-4">
                  <div className="bg-background-secondary rounded-lg p-3 text-center">
                    <div className="text-lg font-semibold text-foreground">
                      {selectedPlan.avgDaily.toFixed(1)}
                    </div>
                    <div className="text-xs text-foreground-muted">avg/day</div>
                  </div>
                  <div className="bg-background-secondary rounded-lg p-3 text-center">
                    <div className="text-lg font-semibold text-foreground">{selectedPlan.peakDay}</div>
                    <div className="text-xs text-foreground-muted">peak day</div>
                  </div>
                  <div className="bg-background-secondary rounded-lg p-3 text-center">
                    <div className="text-lg font-semibold text-foreground">
                      {selectedPlan.resourceRecommendations.rescueTeams}
                    </div>
                    <div className="text-xs text-foreground-muted">teams needed</div>
                  </div>
                </div>
              </div>

              {/* 7-Day Forecast */}
              <div className="bg-white rounded-xl border border-border overflow-hidden">
                <div className="px-6 py-4 border-b border-border">
                  <h3 className="font-semibold text-foreground">7-Day Forecast</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-background-secondary">
                      <tr>
                        <th className="px-4 py-2 text-left text-xs font-medium text-foreground-muted">Day</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-foreground-muted">Date</th>
                        <th className="px-4 py-2 text-center text-xs font-medium text-foreground-muted">Expected</th>
                        <th className="px-4 py-2 text-center text-xs font-medium text-foreground-muted">Range</th>
                        <th className="px-4 py-2 text-center text-xs font-medium text-foreground-muted">Risk</th>
                        <th className="px-4 py-2 text-center text-xs font-medium text-foreground-muted">Staffing</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {selectedPlan.forecasts.map((f) => (
                        <tr key={f.date} className="hover:bg-background-secondary">
                          <td className="px-4 py-3 text-sm font-medium text-foreground">{f.dayOfWeek}</td>
                          <td className="px-4 py-3 text-sm text-foreground-muted">{f.date}</td>
                          <td className="px-4 py-3 text-center text-sm font-semibold text-foreground">
                            {f.expectedIncidents.toFixed(1)}
                          </td>
                          <td className="px-4 py-3 text-center text-xs text-foreground-muted">
                            {f.confidenceInterval.low.toFixed(1)} - {f.confidenceInterval.high.toFixed(1)}
                          </td>
                          <td className="px-4 py-3 text-center">
                            <span
                              className={`px-2 py-0.5 rounded text-xs font-medium ${
                                riskColors[f.riskLevel] || riskColors.NORMAL
                              }`}
                            >
                              {f.riskLevel}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-center">
                            <span
                              className={`px-2 py-0.5 rounded text-xs font-medium ${
                                f.staffingRecommendation === "MAXIMUM"
                                  ? "bg-red-100 text-red-800"
                                  : f.staffingRecommendation === "INCREASED"
                                  ? "bg-orange-100 text-orange-800"
                                  : f.staffingRecommendation === "NORMAL"
                                  ? "bg-blue-100 text-blue-800"
                                  : "bg-gray-100 text-gray-800"
                              }`}
                            >
                              {f.staffingRecommendation}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Resource Recommendations */}
              <div className="bg-white rounded-xl border border-border p-6">
                <h3 className="font-semibold text-foreground mb-4">Resource Recommendations</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="bg-blue-50 rounded-lg p-4 text-center">
                    <div className="text-2xl mb-1">🚑</div>
                    <div className="text-xl font-bold text-blue-800">
                      {selectedPlan.resourceRecommendations.ambulances}
                    </div>
                    <div className="text-xs text-blue-600">Ambulances</div>
                  </div>
                  <div className="bg-red-50 rounded-lg p-4 text-center">
                    <div className="text-2xl mb-1">🚒</div>
                    <div className="text-xl font-bold text-red-800">
                      {selectedPlan.resourceRecommendations.fireTrucks}
                    </div>
                    <div className="text-xs text-red-600">Fire Trucks</div>
                  </div>
                  <div className="bg-orange-50 rounded-lg p-4 text-center">
                    <div className="text-2xl mb-1">🦺</div>
                    <div className="text-xl font-bold text-orange-800">
                      {selectedPlan.resourceRecommendations.rescueTeams}
                    </div>
                    <div className="text-xs text-orange-600">Rescue Teams</div>
                  </div>
                  <div className="bg-green-50 rounded-lg p-4 text-center">
                    <div className="text-2xl mb-1">👨‍⚕️</div>
                    <div className="text-xl font-bold text-green-800">
                      {selectedPlan.resourceRecommendations.medicalPersonnel}
                    </div>
                    <div className="text-xs text-green-600">Medical Staff</div>
                  </div>
                </div>
              </div>
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}

