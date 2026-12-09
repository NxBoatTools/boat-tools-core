import type { DataOnlyRecord } from '../../models/dataOnlyRecord';

export interface RootChainExecutorStage extends DataOnlyRecord {
  targets?: Array<string>;
  preTargets?: Array<string>;
  postTargets?: Array<string>;
}
