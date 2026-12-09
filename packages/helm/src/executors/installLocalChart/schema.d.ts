import type { DataOnlyRecord } from '@nx-boat-tools/common';

export interface HelmInstallLocalChartExecutorSchema extends DataOnlyRecord {
  projectHelmPath: string;
  valuesFilePaths?: string[];
  dryRun?: boolean;
}
