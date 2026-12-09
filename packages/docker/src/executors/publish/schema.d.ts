import type { DataOnlyRecord } from '@nx-boat-tools/common';

export interface PublishExecutorSchema extends DataOnlyRecord {
  buildPath: string;
  dockerRepoOrUser: string;
}
