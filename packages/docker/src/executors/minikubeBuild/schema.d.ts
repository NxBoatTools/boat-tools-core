import type { DataOnlyRecord } from '@nx-boat-tools/common';

export interface MinikubeBuildExecutorSchema extends DataOnlyRecord {
  buildPath: string;
  dockerFilePath?: string;
}
