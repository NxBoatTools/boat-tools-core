import type { DataOnlyRecord } from '../models/dataOnlyRecord';

export interface TargetSummary extends DataOnlyRecord {
  project: string;
  target: string;
  configuration?: string;
}
