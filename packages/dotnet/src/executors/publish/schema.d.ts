import type { DataOnlyRecord } from '@nx-boat-tools/common';

export interface PublishDotnetExecutorSchema extends DataOnlyRecord {
  additionalArgs?: string;
  srcPath: string;
  outputPath: string;
  runtimeID?: string;
  configuration?: string;
}
