import type { DataOnlyRecord } from '@nx-boat-tools/common';

export interface ProjectRefGeneratorSchema extends DataOnlyRecord {
  project: string;
  reference: string;
}
