import { ExecutorContext } from '@nrwl/devkit';
import runDotnetCommand from '../run-dotnet-command/executor';
import { DotNetCommandExecutorSchema } from '../run-dotnet-command/schema';
import { RunDotnetExecutorSchema } from './schema';

export default async function run(
  options: RunDotnetExecutorSchema,
  context: ExecutorContext,
) {
  const dotnetOptions: DotNetCommandExecutorSchema = {
    ...options,
    action: 'run',
  };

  return await runDotnetCommand(dotnetOptions, context);
}
