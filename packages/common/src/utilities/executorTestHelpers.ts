import { ExecutorContext } from '@nrwl/devkit';
import { CreateContextArgs } from './CreateContextArgs';
import { createTargetConfig } from './createTargetConfig';

export function createTestExecutorContext(
  args: CreateContextArgs,
): ExecutorContext {
  args.projectName = args.projectName ?? 'my-project';
  args.projectType = args.projectType ?? 'application';
  args.targetName = args.targetName ?? 'my-target';
  args.targetsMap = args.targetsMap ?? [
    { name: 'build', echo: 'Hello from build' },
  ];

  const targets = createTargetConfig(args.targetsMap);

  const result = {
    root: __dirname,
    projectName: args.projectName,
    targetName: args.targetName,
    configurationName: args.configurationName,
    target: undefined,
    workspace: {
      version: 2,
      projects: {} as ExecutorContext['workspace']['projects'],
      npmScope: 'src',
    },
    cwd: __dirname,
    isVerbose: false,
  };

  const prefix = args.projectType === 'library' ? 'libs' : 'apps';

  result.workspace.projects[args.projectName] = {
    root: `${prefix}/${args.projectName}`,
    sourceRoot: `${prefix}/${args.projectName}/src`,
    projectType: args.projectType,
    targets: targets,
  };

  return result;
}
