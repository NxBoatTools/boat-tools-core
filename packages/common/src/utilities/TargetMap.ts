import type { DataOnlyRecord } from '../models/dataOnlyRecord';

export interface TargetMap extends DataOnlyRecord {
  name: string;
  echo: string;
  configurations?: { [configurationName: string]: { echo: string } };
}
