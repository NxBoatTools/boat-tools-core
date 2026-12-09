import type { DataOnlyRecord } from '@nx-boat-tools/common';

export interface HelmRepoChartGeneratorSchema extends DataOnlyRecord {
  project: string;
  environments?: string;
  repository: string;
  chart: string;
  runBuildTarget?: string;
  runResourceName?: string;
  runHostPort?: number;
  runContainerPort?: number;
}
