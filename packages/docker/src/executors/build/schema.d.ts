import type { DataOnlyRecord } from '@nx-boat-tools/common';

export interface BuildExecutorSchema extends DataOnlyRecord {
  buildPath: string;
  dockerFilePath?: string;
}
