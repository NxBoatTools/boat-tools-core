import type { DataOnlyRecord } from '@nx-boat-tools/common';

export interface DockerRunExecutorSchema extends DataOnlyRecord {
  buildTarget?: string;
  vars?: { [string]: string };
  ports?: { [number]: number };
  mounts?: { [string]: string };
}
