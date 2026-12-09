import { Console } from 'console';
import * as common from '@nx-boat-tools/common';
import { createTestExecutorContext, defuse } from '@nx-boat-tools/common';
import mockFs from 'mock-fs';
import {
  afterAll,
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import executor from '../../../../../packages/helm/src/executors/portForward/executor';
import { HelmUninstallRepoChartExecutorSchema } from '../../../../../packages/helm/src/executors/portForward/schema';

globalThis.console = new Console(process.stdout, process.stderr); //mockFs messes with the console. Adding this before the fs is mocked fixes it

vi.mock('@nx-boat-tools/common', async (importOriginal) => ({
  ...(await importOriginal<typeof common>()),
  spawnDetached: vi.fn((command, args) =>
    Promise.resolve(
      `Mock mockSpawnDetached (Command: '${command}', Args: '${args?.join(
        ' ',
      )}')\n`,
    ),
  ),
}));
const spawnDetachedSpy = vi.mocked(common.spawnDetached);

describe('Helm PortForward Executor', () => {
  afterAll(() => {
    mockFs.restore();
  });

  beforeEach(() => {
    vi.clearAllMocks();

    console.log(`\nRunning Test '${expect.getState().currentTestName}'...\n`);
  });

  afterEach(() => {
    mockFs.restore();

    console.log(`\nTest '${expect.getState().currentTestName}' Complete!\n`);
  });

  it('fails when no project specified', async () => {
    const options: HelmUninstallRepoChartExecutorSchema = {
      resourceName: 'deployment/my-project',
      hostPort: 8080,
      containerPort: 80,
    };
    const context = createTestExecutorContext({
      configurationName: 'prod',
      targetsMap: [{ name: 'build', echo: 'hello from build' }],
    });

    context.projectName = undefined;

    const fakeFs: NonNullable<Parameters<typeof mockFs>[0]> = {};

    console.log('Mocked fs', fakeFs);

    mockFs(fakeFs);

    await expect(defuse(executor(options, context))).rejects.toThrow(
      `No project specified.`,
    );
  });

  it('fails when no resource specified', async () => {
    const options = {
      resourceName: undefined,
      hostPort: 8080,
      containerPort: 80,
    } as unknown as HelmUninstallRepoChartExecutorSchema;
    const context = createTestExecutorContext({
      configurationName: 'prod',
      targetsMap: [{ name: 'build', echo: 'hello from build' }],
    });

    const fakeFs: NonNullable<Parameters<typeof mockFs>[0]> = {};

    console.log('Mocked fs', fakeFs);

    mockFs(fakeFs);

    await expect(defuse(executor(options, context))).rejects.toThrow(
      `No resource specified.`,
    );
  });

  it('fails when no host port specified', async () => {
    const options: HelmUninstallRepoChartExecutorSchema = {
      resourceName: 'deployment/my-project',
      hostPort: undefined,
      containerPort: 80,
    };
    const context = createTestExecutorContext({
      configurationName: 'prod',
      targetsMap: [{ name: 'build', echo: 'hello from build' }],
    });

    const fakeFs: NonNullable<Parameters<typeof mockFs>[0]> = {};

    console.log('Mocked fs', fakeFs);

    mockFs(fakeFs);

    await expect(defuse(executor(options, context))).rejects.toThrow(
      `No host port specified.`,
    );
  });

  it('fails when no container port specified', async () => {
    const options: HelmUninstallRepoChartExecutorSchema = {
      resourceName: 'deployment/my-project',
      hostPort: 8080,
      containerPort: undefined,
    };
    const context = createTestExecutorContext({
      configurationName: 'prod',
      targetsMap: [{ name: 'build', echo: 'hello from build' }],
    });

    const fakeFs: NonNullable<Parameters<typeof mockFs>[0]> = {};

    console.log('Mocked fs', fakeFs);

    mockFs(fakeFs);

    await expect(defuse(executor(options, context))).rejects.toThrow(
      `No container port specified.`,
    );
  });

  it('creates the correct Helm CLI command', async () => {
    const options: HelmUninstallRepoChartExecutorSchema = {
      resourceName: 'deployment/my-project',
      hostPort: 8080,
      containerPort: 80,
    };
    const context = createTestExecutorContext({
      configurationName: 'prod',
      targetsMap: [{ name: 'build', echo: 'hello from build' }],
    });

    const fakeFs: NonNullable<Parameters<typeof mockFs>[0]> = {};

    console.log('Mocked fs', fakeFs);

    mockFs(fakeFs);

    const output = await executor(options, context);

    expect(output.success).toBe(true);
    expect(spawnDetachedSpy.mock.calls.length).toBe(1);

    const firstCall = spawnDetachedSpy.mock.calls[0];
    const command: string = firstCall[0];
    const args: string[] = firstCall[1]!;

    const commandParts = command?.split(' ');

    expect(commandParts).toBeDefined();
    expect(commandParts[0]).toBe('kubectl');
    expect(commandParts[1]).toBe('port-forward');
    expect(commandParts[2]).toBe(`deployment/${context.projectName}`);
    expect(commandParts[3]).toBe('8080:80');
    expect(args).toBeUndefined();
  });
});
