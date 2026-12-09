import { ExecutorContext } from '@nrwl/devkit';
import runDotnetCommand from '../run-dotnet-command/executor';
import { DotNetCommandExecutorSchema } from '../run-dotnet-command/schema';
import { PackageDotnetExecutorSchema } from './schema';

export default async function run(
  options: PackageDotnetExecutorSchema,
  context: ExecutorContext,
) {
  const dotnetOptions: DotNetCommandExecutorSchema = {
    ...options,
    action: 'pack',
  };

  return await runDotnetCommand(dotnetOptions, context);
}
