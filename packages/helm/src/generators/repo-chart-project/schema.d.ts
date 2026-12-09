import type { DataOnlyRecord } from '@nx-boat-tools/common';

export interface HelmRepoChartProjectGeneratorSchema extends DataOnlyRecord {
  name: string;
  tags?: string;
  directory?: string;
  environments?: string;
  repository: string;
  chart: string;
  runBuildTarget?: string;
  runResourceName?: string;
  runHostPort?: number;
  runContainerPort?: number;
  standaloneConfig?: boolean;
}
