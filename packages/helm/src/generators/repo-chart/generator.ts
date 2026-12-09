import { spawnSync } from 'node:child_process';
import * as path from 'path';
import {
  ProjectConfiguration,
  readProjectConfiguration,
  Tree,
  updateProjectConfiguration,
} from '@nrwl/devkit';
import type { DataOnlyRecord } from '@nx-boat-tools/common';
import { getHelmAppendedBuildTargets } from '../../utilities/projectConfigHelper';
import { HelmRepoChartGeneratorSchema } from './schema';

interface NormalizedSchema
  extends HelmRepoChartGeneratorSchema, DataOnlyRecord {
  projectConfig: ProjectConfiguration;
  projectDistPath: string;
  projectHelmPath: string;
  environmentsList: string[];
  valuesFilesPaths: string[];
}

function normalizeOptions(
  tree: Tree,
  options: HelmRepoChartGeneratorSchema,
): NormalizedSchema {
  const projectConfig = readProjectConfiguration(tree, options.project);
  const projectDistPath = path.join('dist', projectConfig.root);
  const projectHelmPath = path.join(projectConfig.root, 'helm');
  const environmentsList = options.environments?.split(',') || [];

  if (projectConfig.targets?.copyHelmValues) {
    throw new Error(`${options.project} already has a copyHelmValues target.`);
  }

  if (!environmentsList.includes('values')) {
    environmentsList.push('values');
  }

  const valuesFilesPaths = environmentsList.map((environment: string) => {
    const filename =
      environment === 'values' ? 'values.yaml' : `values-${environment}.yaml`;
    const valuesPath = path.join(projectConfig.root, 'helm', filename);

    return valuesPath;
  });

  return {
    ...options,
    projectConfig,
    projectDistPath,
    projectHelmPath,
    environmentsList,
    valuesFilesPaths,
  };
}

export default async function (
  tree: Tree,
  options: HelmRepoChartGeneratorSchema,
) {
  const normalizedOptions = normalizeOptions(tree, options);
  const updatedTargets = getHelmAppendedBuildTargets(
    normalizedOptions.projectConfig.targets ?? {},
    options.project,
    {
      projectDistPath: normalizedOptions.projectDistPath,
      projectHelmPath: normalizedOptions.projectHelmPath,
      repository: normalizedOptions.repository,
      chart: normalizedOptions.chart,
      runBuildTarget: normalizedOptions.runBuildTarget,
      runValuesPaths: [
        path.join(normalizedOptions.projectConfig.root, 'helm', 'values.yaml'),
      ],
      runResourceName: normalizedOptions.runResourceName,
      runHostPort: normalizedOptions.runHostPort,
      runContainerPort: normalizedOptions.runContainerPort,
    },
  );

  updateProjectConfiguration(tree, options.project, {
    ...normalizedOptions.projectConfig,
    targets: updatedTargets,
  });
  createValuesFiles(tree, normalizedOptions);
}

function createValuesFiles(tree: Tree, options: NormalizedSchema) {
  console.log(`Fetching values for ${options.repository}/${options.chart}...`);

  const args = ['show', 'values', `${options.repository}/${options.chart}`];
  const values = spawnSync('helm', args, { shell: true }).output.join('\n');

  options.valuesFilesPaths.forEach((valuesPath) => {
    tree.write(valuesPath, values);
  });
}
