import {
  ExecutorContext,
  readProjectConfiguration,
  runExecutor,
} from '@nrwl/devkit';
import { FsTree } from 'nx/src/generators/tree';
import type { DataOnlyRecord } from '../../models/dataOnlyRecord';
import { asyncIteratorToArray } from '../../utilities/asyncIteratorToArray';
import { ChainExecutorSchema } from './schema';

interface TargetSpecification extends DataOnlyRecord {
  project: string;
  target: string;
  configuration?: string;
}

const toTarget = (project: string, target: string, configuration?: string) => {
  return {
    project: project,
    target: target,
    configuration: configuration,
  } as TargetSpecification;
};

const negotiateTargetConfigurations = (
  targets: Array<TargetSpecification>,
  context: ExecutorContext,
): Array<TargetSpecification> => {
  const { configurationName, projectName } = context;

  if (configurationName === undefined || projectName === undefined) {
    return targets;
  }

  console.log('\n🤝 Negotiating target configurations...\n');

  const tree = new FsTree(context.root, false);
  const projectConfig = readProjectConfiguration(tree, projectName);

  return targets.map((targetSpec) => {
    const projectTarget = projectConfig.targets?.[targetSpec.target];

    const negotiatedConfig = Object.keys(
      projectTarget?.configurations ?? {},
    ).includes(configurationName)
      ? configurationName
      : undefined;

    return {
      ...targetSpec,
      configuration: negotiatedConfig,
    };
  });
};

export default async function (
  options: ChainExecutorSchema,
  context: ExecutorContext,
) {
  let preTargets = options.preTargets ?? [];
  let targets = options.targets ?? [];
  let postTargets = options.postTargets ?? [];
  const { projectName, configurationName } = context;

  if (projectName === undefined) {
    throw new Error('You must specify a project!');
  }

  const allStages = options.stages;

  if (allStages !== undefined) {
    const explicitStages = options.run ?? [];
    const run = options.run ?? Object.keys(allStages);

    let stagesToRun = Object.keys(allStages).filter((item) =>
      run.includes(item),
    );
    stagesToRun = stagesToRun.filter(
      (stage) =>
        explicitStages.includes(stage) || allStages[stage].explicit !== true,
    );

    console.log(
      `\n💡 Limiting chain execute to stages ${['root', ...stagesToRun].join(
        ',',
      )}...\n`,
    );

    const stages = Object.fromEntries(
      Object.entries(allStages).filter(([key]) => stagesToRun.includes(key)),
    );

    Object.values(stages).forEach((stage) => {
      if (stage.preTargets !== undefined) {
        preTargets = preTargets.concat(stage.preTargets);
      }

      if (stage.targets !== undefined) {
        targets = targets.concat(stage.targets);
      }

      if (stage.postTargets !== undefined) {
        postTargets = postTargets.concat(stage.postTargets);
      }
    });
  }

  targets = [...new Set(preTargets)]
    .concat(targets)
    .concat([...new Set(postTargets)]);

  let targetsToRun = targets.map((target) =>
    toTarget(projectName, target, configurationName),
  );
  targetsToRun = negotiateTargetConfigurations(targetsToRun, context);

  let stack: Promise<{ success: boolean }> = Promise.resolve({
    success: false,
  });

  targetsToRun.forEach((target) => {
    stack = stack
      .then(async () => {
        const targetString =
          target.configuration !== undefined
            ? `${target.target}:${target.configuration}`
            : target.target;

        console.log(`\n⛓ Running chained target '${targetString}'...\n`);

        const asyncResults = await runExecutor(
          target,
          { verbose: context.isVerbose },
          context,
        );
        const results = await asyncIteratorToArray(asyncResults);

        const success = results.every((r) => r.success === true);

        if (!success) throw new Error('Executor failed');

        return { success: true };
      })
      .catch((error) => {
        return Promise.reject(error);
      });
  });

  return stack;
}
