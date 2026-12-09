import * as child_process from 'child_process';
import { Console } from 'console';
import { readFileSync } from 'fs';
import * as path from 'path';
import { createTestExecutorContext, defuse } from '@nx-boat-tools/common';
import mockFs from 'mock-fs';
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
import executor from '../../../../../packages/dotnet/src/executors/run-dotnet-command/executor';
import { DotNetCommandExecutorSchema } from '../../../../../packages/dotnet/src/executors/run-dotnet-command/schema';
import { createTestCsprojContent } from '../../../../../packages/dotnet/src/utilities/createTestCsprojContent';
import { createTestSlnContent } from '../../../../../packages/dotnet/src/utilities/createTestSlnContent';

vi.mock('child_process', async (importOriginal) => {
  const actual = await importOriginal<typeof import('child_process')>();

  return { ...actual, spawnSync: vi.fn(actual.spawnSync) };
});

globalThis.console = new Console(process.stdout, process.stderr); //mockFs messes with the console. Adding this before the fs is mocked fixes it

const spy = vi.mocked(child_process.spawnSync);
const fn = vi.fn((command, args) => {
  return {
    pid: 1,
    output: [
      `Mock spawnSync (Command: '${command}', Args: '${args.join(' ')}')\n`,
    ],
    stdout: '',
    stderr: '',
    status: 0,
    signal: null,
  };
});

describe('Run Dotnet Command Executor', () => {
  beforeAll(() => {
    spy.mockImplementation(fn);
  });

  afterAll(() => {
    fn.mockRestore();
  });

  beforeEach(() => {
    fn.mockClear();

    console.log(`\nRunning Test '${expect.getState().currentTestName}'...\n`);
  });

  afterEach(() => {
    mockFs.restore();

    console.log(`\nTest '${expect.getState().currentTestName}' Complete!\n`);
  });

  it("fails when project is 'undefined'", async () => {
    const options: DotNetCommandExecutorSchema = {
      action: 'clean',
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

    context.projectName = undefined;

    await expect(defuse(executor(options, context))).rejects.toThrow(
      'You must specify a project!',
    );
  });

  it.each([[undefined], ['']])(
    "fails when srcPath is '%s'",
    async (srcPath) => {
      const options = {
        action: 'clean',
        srcPath: srcPath,
        outputPath: 'dist/apps/my-project',
        runtimeID: 'someRuntime',
        additionalArgs: '--test=true',
        configuration: 'Develop',
      } as unknown as DotNetCommandExecutorSchema;
      const context = createTestExecutorContext({
        configurationName: 'prod',
        targetsMap: [
          { name: 'run-dotnet-command', echo: 'hello from run-dotnet-command' },
        ],
      });

      await expect(defuse(executor(options, context))).rejects.toThrow(
        'You must specify the location of the csproj file for the project.',
      );
    },
  );

  it.each([[undefined], ['']])(
    "fails when outputPath is '%s'",
    async (outputPath) => {
      const options = {
        action: 'clean',
        srcPath: 'apps/my-project',
        outputPath: outputPath,
        runtimeID: 'someRuntime',
        additionalArgs: '--test=true',
        configuration: 'Develop',
      } as unknown as DotNetCommandExecutorSchema;
      const context = createTestExecutorContext({
        configurationName: 'prod',
        targetsMap: [
          { name: 'run-dotnet-command', echo: 'hello from run-dotnet-command' },
        ],
      });

      await expect(defuse(executor(options, context))).rejects.toThrow(
        'You must specify an output path.',
      );
    },
  );

  it.each([
    ['build', 'You must specify an output path.'],
    ['pack', 'You must specify an output path.'],
    ['publish', 'You must specify an output path.'],
    ['run', 'You must specify an output path.'],
    ['clean', 'You must specify an output path.'],
    ['new', 'You must specify a valid action.'],
    ['task', 'You must specify a valid action.'],
    ['123', 'You must specify a valid action.'],
  ])(
    "fails when action isn't supported. (%s)",
    async (action, expectedError) => {
      const options = {
        action: action,
        srcPath: 'apps/my-project',
        outputPath: undefined, //outputPath is undefined so valid actions don't execute
        runtimeID: 'someRuntime',
        additionalArgs: '--test=true',
        configuration: 'Develop',
      } as unknown as DotNetCommandExecutorSchema;
      const context = createTestExecutorContext({
        configurationName: 'prod',
        targetsMap: [
          { name: 'run-dotnet-command', echo: 'hello from run-dotnet-command' },
        ],
      });

      await expect(defuse(executor(options, context))).rejects.toThrow(
        expectedError,
      );
    },
  );

  it('fails when srcPath does not exist', async () => {
    const options: DotNetCommandExecutorSchema = {
      action: 'clean',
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

    const fakeFs: NonNullable<Parameters<typeof mockFs>[0]> = {};
    fakeFs[path.join(context.root, 'apps')] = {};

    console.log('Mocked fs', fakeFs);

    mockFs(fakeFs);

    await expect(defuse(executor(options, context))).rejects.toThrow(
      `Unable to locate src path, '${path.join(context.root, options.srcPath)}'`,
    );
  });

  it.each([
    ['apps/my-project', { 'test.sln': '' }],
    ['apps/my-project/test', {}],
    ['apps/my-project/test', ''],
    ['apps/my-project/test.temp', ''],
    ['apps/my-project/test.csproj.old', ''],
  ])(
    'fails when srcPath not csproj or sln (%s)',
    async (srcPath, srcPathContents) => {
      const options: DotNetCommandExecutorSchema = {
        action: 'build', //action must be build to check csproj updates
        srcPath: srcPath,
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

      const fakeFs: NonNullable<Parameters<typeof mockFs>[0]> = {};
      fakeFs[path.join(context.root, options.srcPath)] = srcPathContents;

      console.log('Mocked fs', fakeFs);

      mockFs(fakeFs);

      await expect(defuse(executor(options, context))).rejects.toThrow(
        "The dotnet project file must have an extenstion of '.csproj' or '.sln'",
      );
    },
  );

  it('updates csproj IsPackable (csproj)', async () => {
    const options: DotNetCommandExecutorSchema = {
      action: 'build', //action must be build to check csproj updates
      srcPath: 'apps/my-project/test.csproj',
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

    const fakeFs: NonNullable<Parameters<typeof mockFs>[0]> = {};
    fakeFs[path.join(context.root, options.srcPath)] =
      createTestCsprojContent();

    console.log('Mocked fs', fakeFs);

    mockFs(fakeFs);

    const output = await executor(options, context);

    expect(output.success).toBe(true);

    const csproj = readFileSync(
      path.join(context.root, options.srcPath),
    ).toString();
    expect(csproj.indexOf('<IsPackable>true</IsPackable>')).toBeGreaterThan(0);
    expect(csproj.indexOf('<ReleaseVersion>0.0.1</ReleaseVersion>')).toBe(-1);
    expect(csproj.indexOf('<PackageVersion>0.0.1</PackageVersion>')).toBe(-1);
  });

  it('updates csproj IsPackable (sln)', async () => {
    const options: DotNetCommandExecutorSchema = {
      action: 'build', //action must be build to check csproj updates
      srcPath: 'apps/my-project/test.sln',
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

    const fakeFs: NonNullable<Parameters<typeof mockFs>[0]> = {};
    fakeFs[path.join(context.root, options.srcPath)] = createTestSlnContent([
      { name: 'SampleProject1', root: 'SampleProject1' },
      { name: 'SampleProject2', root: 'SampleProject2' },
    ]);
    fakeFs[
      path.join(
        context.root,
        'apps/my-project',
        'SampleProject1',
        'SampleProject1.csproj',
      )
    ] = createTestCsprojContent();
    fakeFs[
      path.join(
        context.root,
        'apps/my-project',
        'SampleProject2',
        'SampleProject2.csproj',
      )
    ] = createTestCsprojContent();

    console.log('Mocked fs', fakeFs);

    mockFs(fakeFs);

    const output = await executor(options, context);

    expect(output.success).toBe(true);

    let csproj = readFileSync(
      path.join(
        context.root,
        'apps/my-project',
        'SampleProject1',
        'SampleProject1.csproj',
      ),
    ).toString();
    expect(csproj.indexOf('<IsPackable>true</IsPackable>')).toBeGreaterThan(0);
    expect(csproj.indexOf('<ReleaseVersion>0.0.1</ReleaseVersion>')).toBe(-1);
    expect(csproj.indexOf('<PackageVersion>0.0.1</PackageVersion>')).toBe(-1);

    csproj = readFileSync(
      path.join(
        context.root,
        'apps/my-project',
        'SampleProject2',
        'SampleProject2.csproj',
      ),
    ).toString();
    expect(csproj.indexOf('<IsPackable>true</IsPackable>')).toBeGreaterThan(0);
    expect(csproj.indexOf('<ReleaseVersion>0.0.1</ReleaseVersion>')).toBe(-1);
    expect(csproj.indexOf('<PackageVersion>0.0.1</PackageVersion>')).toBe(-1);
  });

  it.each([['pack'], ['publish'], ['run'], ['clean']])(
    'fails when srcPath not csproj or sln (%s)',
    async (action) => {
      const options: DotNetCommandExecutorSchema = {
        action: action,
        srcPath: 'apps/my-project.tmp', //if action=build then .tmp would fail in the update csproj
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

      const fakeFs: NonNullable<Parameters<typeof mockFs>[0]> = {};
      fakeFs[path.join(context.root, options.srcPath)] = '';

      console.log('Mocked fs', fakeFs);

      mockFs(fakeFs);

      const output = await executor(options, context);

      expect(output.success).toBe(true);

      expect(fn.mock.calls.length).toBe(1);
    },
  );

  it('formats correctly for action (run)', async () => {
    const options: DotNetCommandExecutorSchema = {
      action: 'run',
      srcPath: 'apps/my-project.csproj',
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

    const fakeFs: NonNullable<Parameters<typeof mockFs>[0]> = {};
    fakeFs[path.join(context.root, options.srcPath)] =
      createTestCsprojContent();

    console.log('Mocked fs', fakeFs);

    mockFs(fakeFs);

    const output = await executor(options, context);

    expect(output.success).toBe(true);

    expect(fn.mock.calls.length).toBe(1);

    const firstCall = fn.mock.calls[0];
    const commandArg: string = firstCall[0];
    const argsArg: string[] = firstCall[1];

    expect(commandArg).toBe('dotnet');
    expect(argsArg[0]).toBe('run');
    expect(argsArg[1]).toBe('--project');
    expect(argsArg[2]).toBe(path.join(context.root, options.srcPath));
    expect(argsArg[3]).toBe('--configuration');
    expect(argsArg[4]).toBe('Develop');
    expect(argsArg[5]).toBe('--runtime');
    expect(argsArg[6]).toBe('someRuntime');
    expect(argsArg[7]).toBe('--test=true');
  });

  it.each([['build'], ['pack'], ['publish'], ['clean']])(
    'formats correctly for action (%s)',
    async (action) => {
      const options: DotNetCommandExecutorSchema = {
        action: action,
        srcPath: 'apps/my-project.csproj',
        outputPath: 'dist/apps/my-project',
        runtimeID: 'someRuntime',
        additionalArgs: '--test=true',
        configuration: 'Release',
      };
      const context = createTestExecutorContext({
        configurationName: 'prod',
        targetsMap: [
          { name: 'run-dotnet-command', echo: 'hello from run-dotnet-command' },
        ],
      });

      const fakeFs: NonNullable<Parameters<typeof mockFs>[0]> = {};
      fakeFs[path.join(context.root, options.srcPath)] =
        createTestCsprojContent();

      console.log('Mocked fs', fakeFs);

      mockFs(fakeFs);

      const output = await executor(options, context);

      expect(output.success).toBe(true);

      expect(fn.mock.calls.length).toBe(1);

      const firstCall = fn.mock.calls[0];
      const commandArg: string = firstCall[0];
      const argsArg: string[] = firstCall[1];

      expect(commandArg).toBe('dotnet');
      expect(argsArg[0]).toBe(action);
      expect(argsArg[1]).toBe(path.join(context.root, options.srcPath));
      expect(argsArg[2]).toBe('--output');
      expect(argsArg[3]).toBe(path.join(context.root, options.outputPath));
      expect(argsArg[4]).toBe('--configuration');
      expect(argsArg[5]).toBe('Release');
      expect(argsArg[6]).toBe('--runtime');
      expect(argsArg[7]).toBe('someRuntime');
      expect(argsArg[8]).toBe('--test=true');
    },
  );

  it('formats correctly for no optional params (run)', async () => {
    const options: DotNetCommandExecutorSchema = {
      action: 'run',
      srcPath: 'apps/my-project.csproj',
      outputPath: 'dist/apps/my-project',
    };
    const context = createTestExecutorContext({
      configurationName: 'prod',
      targetsMap: [
        { name: 'run-dotnet-command', echo: 'hello from run-dotnet-command' },
      ],
    });

    const fakeFs: NonNullable<Parameters<typeof mockFs>[0]> = {};
    fakeFs[path.join(context.root, options.srcPath)] =
      createTestCsprojContent();

    console.log('Mocked fs', fakeFs);

    mockFs(fakeFs);

    const output = await executor(options, context);

    expect(output.success).toBe(true);

    expect(fn.mock.calls.length).toBe(1);

    const firstCall = fn.mock.calls[0];
    const commandArg: string = firstCall[0];
    const argsArg: string[] = firstCall[1];

    expect(commandArg).toBe('dotnet');
    expect(argsArg[0]).toBe('run');
    expect(argsArg[1]).toBe('--project');
    expect(argsArg[2]).toBe(path.join(context.root, options.srcPath));
  });

  it.each([['build'], ['pack'], ['publish'], ['clean']])(
    'formats correctly for no optional params (%s)',
    async (action) => {
      const options: DotNetCommandExecutorSchema = {
        action: action,
        srcPath: 'apps/my-project.csproj',
        outputPath: 'dist/apps/my-project',
      };
      const context = createTestExecutorContext({
        configurationName: 'prod',
        targetsMap: [
          { name: 'run-dotnet-command', echo: 'hello from run-dotnet-command' },
        ],
      });

      const fakeFs: NonNullable<Parameters<typeof mockFs>[0]> = {};
      fakeFs[path.join(context.root, options.srcPath)] =
        createTestCsprojContent();

      console.log('Mocked fs', fakeFs);

      mockFs(fakeFs);

      const output = await executor(options, context);

      expect(output.success).toBe(true);

      expect(fn.mock.calls.length).toBe(1);

      const firstCall = fn.mock.calls[0];
      const commandArg: string = firstCall[0];
      const argsArg: string[] = firstCall[1];

      expect(commandArg).toBe('dotnet');
      expect(argsArg[0]).toBe(action);
      expect(argsArg[1]).toBe(path.join(context.root, options.srcPath));
      expect(argsArg[2]).toBe('--output');
      expect(argsArg[3]).toBe(path.join(context.root, options.outputPath));
    },
  );
});
