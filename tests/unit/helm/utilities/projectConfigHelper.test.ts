import { describe, expect, it } from 'vitest';
import { HelmTargetsConfig } from '../../../../packages/helm/src/utilities/HelmTargetsConfig';
import { getHelmAppendedBuildTargets } from '../../../../packages/helm/src/utilities/projectConfigHelper';

const complete: HelmTargetsConfig = {
  projectDistPath: 'dist/apps/my-project',
  projectHelmPath: 'apps/my-project/helm',
  runValuesPaths: [],
  repository: 'bitnami',
  chart: 'nginx',
};

describe('getHelmAppendedBuildTargets', () => {
  it.each([
    [undefined as unknown as string, complete, 'No project specified.'],
    [
      'my-project',
      { ...complete, projectDistPath: undefined },
      'No project dist path specified.',
    ],
    [
      'my-project',
      { ...complete, projectHelmPath: undefined },
      'No project helm path specified.',
    ],
    [
      'my-project',
      { ...complete, chart: undefined },
      'You must secify both a repository and chart for a remote chart.',
    ],
  ])(
    'fails for project %s missing what it needs',
    (project, config, message) => {
      expect(() =>
        getHelmAppendedBuildTargets(
          {},
          project,
          config as unknown as HelmTargetsConfig,
        ),
      ).toThrow(message);
    },
  );

  it('builds the Helm targets for a remote chart, sorted by name', () => {
    const targets = getHelmAppendedBuildTargets({}, 'my-project', {
      ...complete,
    });

    expect(Object.keys(targets)).toEqual([...Object.keys(targets)].sort());
    expect(targets['installHelmChart']).toBeDefined();
  });
});
