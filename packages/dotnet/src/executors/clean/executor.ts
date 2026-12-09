import { ExecutorContext } from '@nrwl/devkit';
import runDotnetCommand from '../run-dotnet-command/executor';
import { DotNetCommandExecutorSchema } from '../run-dotnet-command/schema';
import { CleanDotnetExecutorSchema } from './schema';

export default async function run(
  options: CleanDotnetExecutorSchema,
  context: ExecutorContext,
) {
  const dotnetOptions: DotNetCommandExecutorSchema = {
    ...options,
    action: 'clean',
  };

  return await runDotnetCommand(dotnetOptions, context);
}
