import { TargetConfiguration } from '@nrwl/devkit';
import { AppendToBuildTargetAdditions } from './AppendToBuildTargetAdditions';

export function appendToChainTargets(
  projectTargets: { [targetName: string]: TargetConfiguration },
  additions: { [targetName: string]: AppendToBuildTargetAdditions },
): { [targetName: string]: TargetConfiguration } {
  Object.entries(additions).forEach((addition) => {
    const target = addition[0];
    const targetSrc = `${target}Src`;

    const { stagesToAdd } = addition[1];
    let { preTargetsToAdd, targetsToAdd, postTargetsToAdd } = addition[1];

    preTargetsToAdd = preTargetsToAdd || [];
    targetsToAdd = targetsToAdd || [];
    postTargetsToAdd = postTargetsToAdd || [];

    if (
      projectTargets[target]?.executor !== '@nx-boat-tools/common:chain-execute'
    ) {
      if (projectTargets[target] !== undefined) {
        projectTargets[targetSrc] = projectTargets[target];

        targetsToAdd.unshift(targetSrc);
      }

      projectTargets[target] = {
        executor: '@nx-boat-tools/common:chain-execute',
        options: {},
      };
    }

    if (preTargetsToAdd?.some(Boolean)) {
      projectTargets[target].options.preTargets =
        projectTargets[target].options.preTargets || [];

      projectTargets[target].options.preTargets =
        projectTargets[target].options.preTargets.concat(preTargetsToAdd);
    }

    if (targetsToAdd?.some(Boolean)) {
      projectTargets[target].options.targets =
        projectTargets[target].options.targets || [];

      projectTargets[target].options.targets =
        projectTargets[target].options.targets.concat(targetsToAdd);
    }

    if (postTargetsToAdd?.some(Boolean)) {
      projectTargets[target].options.postTargets =
        projectTargets[target].options.postTargets || [];

      projectTargets[target].options.postTargets =
        projectTargets[target].options.postTargets.concat(postTargetsToAdd);
    }

    if (stagesToAdd !== undefined && Object.keys(stagesToAdd)?.length > 0) {
      projectTargets[target].options.stages =
        projectTargets[target].options.stages || {};

      Object.keys(stagesToAdd).forEach((stage) => {
        const stageToAdd = stagesToAdd[stage];

        projectTargets[target].options.stages[stage] =
          projectTargets[target].options.stages[stage] || {};

        if (stageToAdd.preTargets?.some(Boolean)) {
          projectTargets[target].options.stages[stage].preTargets =
            projectTargets[target].options.stages[stage].preTargets || [];

          projectTargets[target].options.stages[stage].preTargets =
            projectTargets[target].options.stages[stage].preTargets.concat(
              stageToAdd.preTargets,
            );
        }

        if (stageToAdd.targets?.some(Boolean)) {
          projectTargets[target].options.stages[stage].targets =
            projectTargets[target].options.stages[stage].targets || [];

          projectTargets[target].options.stages[stage].targets = projectTargets[
            target
          ].options.stages[stage].targets.concat(stageToAdd.targets);
        }

        if (stageToAdd.postTargets?.some(Boolean)) {
          projectTargets[target].options.stages[stage].postTargets =
            projectTargets[target].options.stages[stage].postTargets || [];

          projectTargets[target].options.stages[stage].postTargets =
            projectTargets[target].options.stages[stage].postTargets.concat(
              stageToAdd.postTargets,
            );
        }
      });
    }
  });

  return projectTargets;
}
