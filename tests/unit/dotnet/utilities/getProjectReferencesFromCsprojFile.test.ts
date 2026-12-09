import { mkdtempSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import * as path from 'path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestCsprojContent } from '../../../../packages/dotnet/src/utilities/createTestCsprojContent';
import { getProjectReferencesFromCsprojFile } from '../../../../packages/dotnet/src/utilities/getProjectReferencesFromCsprojFile';

describe('getProjectReferencesFromCsprojFile', () => {
  let folder: string;
  const write = (content: string) => {
    const file = path.join(folder, 'Project.csproj');
    writeFileSync(file, content);

    return file;
  };

  beforeEach(() => {
    folder = mkdtempSync(path.join(tmpdir(), 'csproj-'));
  });

  afterEach(() => {
    rmSync(folder, { recursive: true, force: true });
  });

  it('finds no references in a csproj without item groups', () => {
    expect(
      getProjectReferencesFromCsprojFile(write(createTestCsprojContent())),
    ).toEqual([]);
  });

  it('finds a single project reference', () => {
    expect(
      getProjectReferencesFromCsprojFile(
        write(createTestCsprojContent([], ['..\\Lib\\Lib.csproj'])),
      ),
    ).toEqual(['..\\Lib\\Lib.csproj']);
  });

  it('finds every project reference, ignoring package references', () => {
    expect(
      getProjectReferencesFromCsprojFile(
        write(
          createTestCsprojContent(
            ['Some.Package'],
            ['..\\A\\A.csproj', '..\\B\\B.csproj'],
          ),
        ),
      ),
    ).toEqual(['..\\A\\A.csproj', '..\\B\\B.csproj']);
  });
});
