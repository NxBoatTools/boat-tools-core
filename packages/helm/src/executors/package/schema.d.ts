import type { DataOnlyRecord } from '@nx-boat-tools/common';

export interface HelmPackageExecutorSchema extends DataOnlyRecord {
  projectHelmPath: string;
  outputPath: string;
}
