import type { DataOnlyRecord } from '@nx-boat-tools/common';

export interface DotnetTestProjectGeneratorSchema extends DataOnlyRecord {
  name: string;
  tags?: string;
  directory?: string;
  standaloneConfig?: boolean;
  frameworkVersion?: 'latest' | 'LTS';
  testPrefix?: string;
  testType: 'mstest' | 'nunit' | 'xunit';
}
