export interface EBirdObservation {
  submissionId: string;
  commonName: string;
  scientificName: string;
  taxonomicOrder: string;
  count: string;
  stateProvince: string;
  county: string;
  location: string;
  latitude: number;
  longitude: number;
  date: string;
  time: string;
}

export interface ChartDataPoint {
  name: string;
  value: number;
}
