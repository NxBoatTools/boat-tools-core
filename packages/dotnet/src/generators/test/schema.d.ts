import type { DataOnlyRecord } from '@nx-boat-tools/common';

export interface DotnetTestGeneratorSchema extends DataOnlyRecord {
  project: string;
  testPrefix?: string;
  testType: 'mstest' | 'nunit' | 'xunit';
  frameworkVersion?: 'latest' | 'LTS';
}
