import { spawnSync, SpawnSyncOptions } from 'child_process';

export async function spawnAsync(
  command: string,
  args?: Array<string>,
  options: SpawnSyncOptions = {},
): Promise<string> {
  // spawn()'s event listeners would not work here, so this uses spawnSync(), which means no live output.

  let escapedCommand = '';
  let isEscaped = false;
  for (let x = 0; x < command.length; x++) {
    if (command[x] === '"') {
      isEscaped = !isEscaped;
    }

    if (command[x] === ' ' && isEscaped) {
      escapedCommand += ':space:';
    } else {
      escapedCommand += command[x];
    }
  }

  const cmd_args = escapedCommand
    .split(' ')
    .map((arg) => arg.replace(/:space:/g, ' '))
    .concat(args ?? []);
  const cmd: string = cmd_args.shift() || command;

  const optionString =
    options != null ? `\noptions: ${JSON.stringify(options)}` : '';
  const output = `> ${cmd} ${cmd_args.join(' ')}${optionString}\n\n`;
  process.stdout.write(output);

  const child = spawnSync(cmd, cmd_args, {
    shell: true,
    stdio: 'inherit',
    ...options,
  });

  return Promise.resolve(child.output.join('\n'));
}
