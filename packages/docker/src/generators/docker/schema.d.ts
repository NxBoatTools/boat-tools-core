import type { DataOnlyRecord } from '@nx-boat-tools/common';

export interface DockerGeneratorSchema extends DataOnlyRecord {
  project: string;
  dockerRepoOrUser: string;
  minikube?: boolean;
  baseDockerImage?: string;
  runPortMappings?: string;
  runVolumeMounts?: string;
  runVariables?: string;
}
