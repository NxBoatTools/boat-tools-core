import type { DataOnlyRecord } from '@nx-boat-tools/common';

export interface HelmLintExecutorSchema extends DataOnlyRecord {
  projectHelmPath: string;
}
