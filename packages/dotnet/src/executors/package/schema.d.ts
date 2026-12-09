import type { DataOnlyRecord } from '@nx-boat-tools/common';

export interface PackageDotnetExecutorSchema extends DataOnlyRecord {
  additionalArgs?: string;
  srcPath: string;
  outputPath: string;
  runtimeID?: string;
  configuration?: string;
}
