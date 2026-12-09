import { Console } from 'console';
import { Tree } from '@nrwl/devkit';
import { createTreeWithEmptyWorkspace } from '@nrwl/devkit/testing';
import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import generator from '../../../../../packages/dotnet/src/generators/classlib/generator';
import { ClassLibraryGeneratorSchema } from '../../../../../packages/dotnet/src/generators/classlib/schema';
import * as dotnetProjectGenerator from '../../../../../packages/dotnet/src/generators/project/generator';
import { DotnetGeneratorSchema } from '../../../../../packages/dotnet/src/generators/project/schema';

vi.mock(
  '../../../../../packages/dotnet/src/generators/project/generator',
  async (importOriginal) => {
    const actual =
      await importOriginal<
        typeof import('../../../../../packages/dotnet/src/generators/project/generator')
      >();

    return { ...actual, default: vi.fn(actual.default) };
  },
);

globalThis.console = new Console(process.stdout, process.stderr); //mockFs messes with the console. Adding this before the fs is mocked fixes it

const spy = vi.mocked(dotnetProjectGenerator.default);
const mockedRunExecutor = vi.fn(
  (tree: Tree, options: DotnetGeneratorSchema): Promise<void> => {
    console.log('Called mock dotnet project generator', options);

    return Promise.resolve();
  },
);

describe('Dotnet classlib Generator', () => {
  let appTree: Tree;

  beforeAll(() => {
    spy.mockImplementation(mockedRunExecutor);
  });

  afterAll(() => {
    mockedRunExecutor.mockRestore();
  });

  beforeEach(() => {
    appTree = createTreeWithEmptyWorkspace();

    console.log(`\nRunning Test '${expect.getState().currentTestName}'...\n`);
  });

  afterEach(() => {
    mockedRunExecutor.mockClear();

    console.log(`\nTest '${expect.getState().currentTestName}' Complete!\n`);
  });

  it('successfully calls Dotnet Project Generator', async () => {
    const options: ClassLibraryGeneratorSchema = {
      name: 'my-project',
      ownSolution: false,
    };

    await generator(appTree, options);

    expect(mockedRunExecutor.mock.calls.length).toBe(1);

    const firstCall: any[] = mockedRunExecutor.mock.calls[0]; //eslint-disable-line
    const schemaArg: DotnetGeneratorSchema = firstCall[1];

    expect(schemaArg.projectType).toBe('classlib');
    expect(schemaArg.name).toBe(options.name);
    expect(schemaArg.tags).toBe(options.tags);
    expect(schemaArg.directory).toBe(options.directory);
    expect(schemaArg.ownSolution).toBe(options.ownSolution);
  });
});
