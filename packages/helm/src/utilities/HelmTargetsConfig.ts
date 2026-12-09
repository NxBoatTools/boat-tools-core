import type { DataOnlyRecord } from '@nx-boat-tools/common';

export interface HelmTargetsConfig extends DataOnlyRecord {
  projectDistPath: string;
  projectHelmPath: string;
  runBuildTarget?: string;
  runResourceName?: string;
  runHostPort?: number;
  runContainerPort?: number;
  runValuesPaths: Array<string>;
  repository?: string;
  chart?: string;
}
