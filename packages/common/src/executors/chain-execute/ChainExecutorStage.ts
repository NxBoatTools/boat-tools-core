import type { DataOnlyRecord } from '../../models/dataOnlyRecord';
import type { RootChainExecutorStage } from './RootChainExecutorStage';

export interface ChainExecutorStage
  extends RootChainExecutorStage, DataOnlyRecord {
  explicit?: boolean;
}
