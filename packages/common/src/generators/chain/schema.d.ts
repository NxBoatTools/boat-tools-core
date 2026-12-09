import type { DataOnlyRecord } from '../../models/dataOnlyRecord';

export interface CommonChainGeneratorSchema extends DataOnlyRecord {
  name: string;
  project: string;
  targets?: string;
  preTargets?: string;
  postTargets?: string;
}
