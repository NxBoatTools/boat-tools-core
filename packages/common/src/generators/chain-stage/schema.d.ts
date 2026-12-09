import type { DataOnlyRecord } from '../../models/dataOnlyRecord';

export interface CommonChainStageGeneratorSchema extends DataOnlyRecord {
  name: string;
  chainTarget: string;
  project: string;
  targets?: string;
  preTargets?: string;
  postTargets?: string;
}
