import type { DataOnlyRecord } from '@nx-boat-tools/common';

export interface HelmUninstallRepoChartExecutorSchema extends DataOnlyRecord {
  resourceName: string;
  hostPort: integer;
  containerPort: integer;
}
