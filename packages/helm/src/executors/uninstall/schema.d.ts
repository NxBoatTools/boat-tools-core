import type { DataOnlyRecord } from '@nx-boat-tools/common';

export interface HelmUninstallRepoChartExecutorSchema extends DataOnlyRecord {
  dryRun?: boolean;
}
