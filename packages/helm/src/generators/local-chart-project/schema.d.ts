import type { DataOnlyRecord } from '@nx-boat-tools/common';

export interface HelmLocalChartProjectGeneratorSchema extends DataOnlyRecord {
  name: string;
  tags?: string;
  directory?: string;
  environments?: string;
  createValues: boolean;
  runBuildTarget?: string;
  runResourceName?: string;
  runHostPort?: number;
  runContainerPort?: number;
  standaloneConfig?: boolean;
}
