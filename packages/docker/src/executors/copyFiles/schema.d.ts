import type { DataOnlyRecord } from '@nx-boat-tools/common';

export interface DockerCopyFilesExecutorSchema extends DataOnlyRecord {
  dockerFilePath: string;
  dockerIgnorePath?: string;
  distPath: string;
}
