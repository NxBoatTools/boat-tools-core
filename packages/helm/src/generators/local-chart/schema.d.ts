import type { DataOnlyRecord } from '@nx-boat-tools/common';

export interface HelmLocalChartGeneratorSchema extends DataOnlyRecord {
  project: string;
  environments?: string;
  createValues: boolean;
  runBuildTarget?: string;
  runResourceName?: string;
  runHostPort?: number;
  runContainerPort?: number;
}
