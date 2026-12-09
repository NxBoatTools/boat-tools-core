import type { DataOnlyRecord } from '@nx-boat-tools/common';

export interface DotnetGeneratorSchema extends DataOnlyRecord {
  name: string;
  tags?: string;
  directory?: string;
  projectType: string;
  ownSolution: boolean;
  standaloneConfig?: boolean;
  frameworkVersion?: 'latest' | 'LTS';
  testProjectType?: 'mstest' | 'nunit' | 'xunit' | 'none';
}
