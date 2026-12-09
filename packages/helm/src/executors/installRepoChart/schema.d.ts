import type { DataOnlyRecord } from '@nx-boat-tools/common';

export interface HelmInstallRepoChartExecutorSchema extends DataOnlyRecord {
  repository: string;
  chart: string;
  valuesFilePaths?: string[];
  dryRun?: boolean;
}
