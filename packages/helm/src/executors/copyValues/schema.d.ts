import type { DataOnlyRecord } from '@nx-boat-tools/common';

export interface HelmCopyValuesExecutorSchema extends DataOnlyRecord {
  projectHelmPath: string;
  outputPath: string;
}
