export type SierraLeoneRegionKey = "WESTERN" | "WESTERN_RURAL" | "NORTHERN" | "SOUTHERN" | "EASTERN";

export type RegionDefinition = {
  key: SierraLeoneRegionKey;
  label: string;
  agencyRegionMatches: string[]; // matches `Agency.region` values in DB
  affectedRegions: string[]; // stored in `WeatherAlert.affectedRegions`
  lat: number;
  lng: number;
};

// Approximate centroids for regional forecasting. Tune as needed.
export const REGIONS: RegionDefinition[] = [
  {
    key: "WESTERN",
    label: "Western Area Urban (Freetown)",
    agencyRegionMatches: ["Western", "Western Area Urban"],
    affectedRegions: ["Western"],
    lat: 8.4844,
    lng: -13.2344,
  },
  {
    key: "WESTERN_RURAL",
    label: "Western Area Rural",
    agencyRegionMatches: ["Western Rural", "Western Area Rural"],
    affectedRegions: ["Western Rural", "Western"],
    lat: 8.3456,
    lng: -13.0678,
  },
  {
    key: "NORTHERN",
    label: "Northern Region",
    agencyRegionMatches: ["Northern"],
    affectedRegions: ["Northern"],
    lat: 9.6,
    lng: -12.4,
  },
  {
    key: "SOUTHERN",
    label: "Southern Region",
    agencyRegionMatches: ["Southern"],
    affectedRegions: ["Southern"],
    lat: 7.75,
    lng: -12.37,
  },
  {
    key: "EASTERN",
    label: "Eastern Region",
    agencyRegionMatches: ["Eastern"],
    affectedRegions: ["Eastern"],
    lat: 8.62,
    lng: -10.97,
  },
];


