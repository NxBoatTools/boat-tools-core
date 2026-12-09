import type { DataOnlyRecord } from '../../models/dataOnlyRecord';
import type { NamedChainExecutorStages } from './NamedChainExecutorStages';
import type { RootChainExecutorStage } from './RootChainExecutorStage';

export interface ChainExecutorSchema
  extends RootChainExecutorStage, DataOnlyRecord {
  run?: Array<string>;
  stages?: NamedChainExecutorStages;
}
