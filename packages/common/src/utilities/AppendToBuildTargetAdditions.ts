import { NamedChainExecutorStages } from '../executors/chain-execute/NamedChainExecutorStages';
import type { DataOnlyRecord } from '../models/dataOnlyRecord';

export interface AppendToBuildTargetAdditions extends DataOnlyRecord {
  preTargetsToAdd?: Array<string>;
  targetsToAdd?: Array<string>;
  postTargetsToAdd?: Array<string>;
  stagesToAdd?: NamedChainExecutorStages;
}
