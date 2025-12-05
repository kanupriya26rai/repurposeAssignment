export interface Delivery {
  [item: string]: number | null;
}

export interface Usage {
  [item: string]: number;
}

export interface InventoryItem {
  item: string;
  quantity: number;
}

export interface DiscrepancyReportItem {
  item: string;
  expected: number;
  actual: number;
  discrepancy: number;
  status: 'OK' | 'DISCREPANCY' | 'UNKNOWN';
}

export interface DiscrepancyReport {
  items: DiscrepancyReportItem[];
  summary: string;
}
