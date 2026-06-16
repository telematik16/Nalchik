export interface PlanRow {
  [key: string]: string | number;
  _plate: string;
  _address: string;
  _status: 'Посещен' | 'Не посещен';
}

export interface FactRow {
  [key: string]: string | number;
  _plate: string;
  _address: string;
  _status: 'Вне плана';
}

export interface ColumnMapping {
  planPlateCol: string;
  planAddressCol: string;
  factPlateCol: string;
  factAddressCol: string;
}

export interface ComparisonMetrics {
  totalPlan: number;
  visited: number;
  notVisited: number;
  outOfPlan: number;
}

export interface ComparisonResult {
  planWithStatus: PlanRow[];
  factOutOfPlan: FactRow[];
  metrics: ComparisonMetrics;
}

export type Step = 1 | 2 | 3;

export interface ParsedFile {
  name: string;
  headers: string[];
  data: Record<string, string>[];
  rowCount: number;
  colCount: number;
}
