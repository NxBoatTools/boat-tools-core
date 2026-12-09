import type { DataOnlyRecord } from '@nx-boat-tools/common';

export interface DotNetCommandExecutorSchema extends DataOnlyRecord {
  action: string;
  additionalArgs?: string;
  srcPath: string;
  outputPath: string;
  runtimeID?: string;
  configuration?: string;
}
