import { Console } from 'console';
import { ExecutorContext } from '@nrwl/devkit';
import { createTestExecutorContext } from '@nx-boat-tools/common';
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
import executor from '../../../../../packages/dotnet/src/executors/publish/executor';
import { PublishDotnetExecutorSchema } from '../../../../../packages/dotnet/src/executors/publish/schema';
import * as runDotnetCommandExecutor from '../../../../../packages/dotnet/src/executors/run-dotnet-command/executor';
import { DotNetCommandExecutorSchema } from '../../../../../packages/dotnet/src/executors/run-dotnet-command/schema';

vi.mock(
  '../../../../../packages/dotnet/src/executors/run-dotnet-command/executor',
  async (importOriginal) => {
    const actual =
      await importOriginal<
        typeof import('../../../../../packages/dotnet/src/executors/run-dotnet-command/executor')
      >();

    return { ...actual, default: vi.fn(actual.default) };
  },
);

globalThis.console = new Console(process.stdout, process.stderr); //mockFs messes with the console. Adding this before the fs is mocked fixes it

const spy = vi.mocked(runDotnetCommandExecutor.default);
const mockedRunExecutor = vi.fn(async () => {
  return { success: true };
});

describe('Dotnet Publish Executor', () => {
  beforeAll(() => {
    spy.mockImplementation(mockedRunExecutor);
  });

  afterAll(() => {
    mockedRunExecutor.mockRestore();
  });

  beforeEach(() => {
    console.log(`\nRunning Test '${expect.getState().currentTestName}'...\n`);
  });

  afterEach(() => {
    mockedRunExecutor.mockClear();

    console.log(`\nTest '${expect.getState().currentTestName}' Complete!\n`);
  });

  it('successfully calls run-dotnet-command', async () => {
    const options: PublishDotnetExecutorSchema = {
      srcPath: 'apps/my-project',
      outputPath: 'dist/apps/my-project',
      runtimeID: 'someRuntime',
      additionalArgs: '--test=true',
      configuration: 'Develop',
    };
    const context = createTestExecutorContext({
      configurationName: 'prod',
      targetsMap: [
        { name: 'run-dotnet-command', echo: 'hello from run-dotnet-command' },
      ],
    });

    const output = await executor(options, context);
    expect(output.success).toBe(true);
    expect(mockedRunExecutor.mock.calls.length).toBe(1);

    const firstCall: any[] = mockedRunExecutor.mock.calls[0]; //eslint-disable-line
    const optionsArg: DotNetCommandExecutorSchema = firstCall[0];
    const contextArg: ExecutorContext = firstCall[1];

    expect(optionsArg.action).toBe('publish');
    expect(optionsArg.srcPath).toBe('apps/my-project');
    expect(optionsArg.outputPath).toBe('dist/apps/my-project');
    expect(optionsArg.runtimeID).toBe('someRuntime');
    expect(optionsArg.additionalArgs).toBe('--test=true');
    expect(optionsArg.configuration).toBe('Develop');
    expect(contextArg).toBe(context);
  });
});
