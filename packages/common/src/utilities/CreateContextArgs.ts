import type { ProjectType } from '@nrwl/devkit';
import type { DataOnlyRecord } from '../models/dataOnlyRecord';
import { TargetMap } from './TargetMap';

export interface CreateContextArgs extends DataOnlyRecord {
  projectName?: string;
  projectType?: ProjectType;
  targetName?: string;
  configurationName?: string;
  targetsMap?: Array<TargetMap>;
}
