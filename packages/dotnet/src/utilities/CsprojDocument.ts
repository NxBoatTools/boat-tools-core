import type { DataOnlyRecord } from '@nx-boat-tools/common';

type OneOrMany<T> = T | Array<T>;

// A csproj as xmlbuilder2 reads it into an object, as far as the executors and generators reach into it:
// an element that appears once is an object, and one that repeats is an array of them.
export interface CsprojDocument extends DataOnlyRecord {
  Project: {
    PropertyGroup?: OneOrMany<Record<string, string | boolean>>;
    ItemGroup?: OneOrMany<{
      ProjectReference?: OneOrMany<{ '@Include': string }>;
      [element: string]: unknown;
    }>;
  };
}
