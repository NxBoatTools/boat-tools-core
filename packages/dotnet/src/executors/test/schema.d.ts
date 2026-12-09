import type { DataOnlyRecord } from '@nx-boat-tools/common';

export interface TestDotnetExecutorSchema extends DataOnlyRecord {
  additionalArgs?: string;
  srcPath: string;
  outputPath: string;
  runtimeID?: string;
  configuration?: string;
  coveragePath?: string;
  collector?: string;
}
