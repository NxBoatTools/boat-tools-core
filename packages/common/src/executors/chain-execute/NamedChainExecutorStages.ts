import type { DataOnlyRecord } from '../../models/dataOnlyRecord';
import type { ChainExecutorStage } from './ChainExecutorStage';

export interface NamedChainExecutorStages extends DataOnlyRecord {
  [stage: string]: ChainExecutorStage;
}
