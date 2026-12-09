import { ExecutorContext } from '@nrwl/devkit';
import runDotnetCommand from '../run-dotnet-command/executor';
import { DotNetCommandExecutorSchema } from '../run-dotnet-command/schema';
import { BuildDotnetExecutorSchema } from './schema';

export default async function run(
  options: BuildDotnetExecutorSchema,
  context: ExecutorContext,
) {
  const dotnetOptions: DotNetCommandExecutorSchema = {
    ...options,
    action: 'build',
  };

  return await runDotnetCommand(dotnetOptions, context);
}
