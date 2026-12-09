import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import * as path from 'path';
import { ProjectGraph, ProjectGraphProcessorContext } from '@nrwl/devkit';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { processProjectGraph } from '../../../../packages/dotnet/src/graph/processProjectGraph';
import { createTestCsprojContent } from '../../../../packages/dotnet/src/utilities/createTestCsprojContent';

describe('processProjectGraph', () => {
  const originalDirectory = process.cwd();
  let workspace: string;

  const project = (root: string, files: Record<string, string>) => {
    Object.entries(files).forEach(([file, content]) => {
      mkdirSync(path.join(workspace, root, path.dirname(file)), {
        recursive: true,
      });
      writeFileSync(path.join(workspace, root, file), content);
    });

    return { root, sourceRoot: root };
  };
  const graphOf = (names: Array<string>): ProjectGraph => ({
    nodes: Object.fromEntries(
      names.map((name) => [name, { name, type: 'lib', data: { files: [] } }]),
    ),
    dependencies: Object.fromEntries(names.map((name) => [name, []])),
  });
  const contextOf = (
    projects: Record<string, { root: string; sourceRoot?: string }>,
  ) =>
    ({
      workspace: { version: 2, projects },
      fileMap: {},
      filesToProcess: {},
    }) as unknown as ProjectGraphProcessorContext;

  beforeEach(() => {
    workspace = mkdtempSync(path.join(tmpdir(), 'graph-'));
    process.chdir(workspace);
  });

  afterEach(() => {
    process.chdir(originalDirectory);
    rmSync(workspace, { recursive: true, force: true });
  });

  it("adds a dependency for each project another project's csproj references", () => {
    const projects = {
      app: project('apps/app', {
        'App.csproj': createTestCsprojContent(
          [],
          ['..\\..\\libs\\lib\\Lib.csproj'],
        ),
      }),
      lib: project('libs/lib', { 'Lib.csproj': createTestCsprojContent() }),
    };

    const graph = processProjectGraph(
      graphOf(['app', 'lib']),
      contextOf(projects),
    );

    expect(graph.dependencies['app']).toEqual([
      { source: 'app', target: 'lib', type: 'static' },
    ]);
    expect(graph.nodes['app'].data.files).toMatchObject([
      { file: 'apps/app/App.csproj' },
    ]);
  });

  it('adds nothing for a reference that leads to no project', () => {
    const projects = {
      app: project('apps/app', {
        'App.csproj': createTestCsprojContent(
          [],
          ['..\\..\\elsewhere\\X.csproj'],
        ),
      }),
    };

    expect(
      processProjectGraph(graphOf(['app']), contextOf(projects)).dependencies[
        'app'
      ],
    ).toEqual([]);
  });

  it('leaves alone a project with a solution of its own, and one with no source root', () => {
    const projects = {
      app: project('apps/app', {
        'App.sln': '',
        'App.csproj': createTestCsprojContent(
          [],
          ['..\\..\\libs\\lib\\Lib.csproj'],
        ),
      }),
      lib: { root: 'libs/lib' },
    };

    const graph = processProjectGraph(
      graphOf(['app', 'lib']),
      contextOf(projects),
    );

    expect(graph.dependencies['app']).toEqual([]);
    expect(graph.nodes['app'].data.files).toEqual([]);
  });
});
