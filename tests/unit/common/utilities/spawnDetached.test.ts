import * as child_process from 'child_process';
import { EventEmitter } from 'events';
import * as readline from 'readline';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { spawnDetached } from '../../../../packages/common/src/utilities/spawnDetached';

vi.mock('child_process', async (importOriginal) => ({
  ...(await importOriginal<typeof import('child_process')>()),
  spawn: vi.fn(),
}));
vi.mock('readline', async (importOriginal) => ({
  ...(await importOriginal<typeof import('readline')>()),
  createInterface: vi.fn(),
}));

describe('spawnDetached', () => {
  let child: EventEmitter & {
    stdout: EventEmitter;
    stderr: EventEmitter;
    kill: ReturnType<typeof vi.fn>;
  };
  let answer: () => void;
  const prompt = { question: vi.fn(), close: vi.fn() };

  beforeEach(() => {
    child = Object.assign(new EventEmitter(), {
      stdout: new EventEmitter(),
      stderr: new EventEmitter(),
      kill: vi.fn(),
    });
    vi.mocked(child_process.spawn).mockReturnValue(
      child as unknown as child_process.ChildProcess,
    );
    prompt.question.mockImplementation(
      (_text: string, callback: () => void) => {
        answer = callback;
      },
    );
    vi.mocked(readline.createInterface).mockReturnValue(
      prompt as unknown as readline.Interface,
    );
    vi.spyOn(process.stdout, 'write').mockReturnValue(true);
    vi.spyOn(console, 'log').mockReturnValue();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('runs the command with its quoted arguments kept whole, and resolves with its output', async () => {
    const result = spawnDetached('helm install "my chart"', ['--wait']);

    child.stdout.emit('data', 'installed');
    child.stderr.emit('data', 'warning');
    child.emit('close', 0);

    await expect(result).resolves.toBe('installed\nwarning');
    expect(child_process.spawn).toHaveBeenCalledWith(
      'helm',
      ['install', '"my chart"', '--wait'],
      {
        shell: true,
        stdio: 'inherit',
      },
    );
  });

  it('rejects with the output where the command fails', async () => {
    const result = spawnDetached('helm lint');

    child.stderr.emit('data', 'broken');
    child.emit('close', 1);

    await expect(result).rejects.toBe('broken');
  });

  it('stops the command on ENTER, and the process with it where it may not continue', async () => {
    const emit = vi
      .spyOn(process, 'emit')
      .mockImplementation((() => true) as unknown as typeof process.emit);
    const result = spawnDetached('kubectl port-forward', undefined, {}, false);

    answer();
    child.emit('close', null);

    await expect(result).resolves.toBe('');
    expect(prompt.close).toHaveBeenCalled();
    expect(child.kill).toHaveBeenCalledWith('SIGINT');
    expect(emit).toHaveBeenCalledWith('SIGINT');
  });
});
