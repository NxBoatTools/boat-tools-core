import * as path from 'path';
import { ExecutorContext, runExecutor as nxRunExecutor } from '@nrwl/devkit';
import { asyncIteratorToArray, spawnAsync } from '@nx-boat-tools/common';
import { DockerRunExecutorSchema } from './schema';

export default async function runExecutor(
  options: DockerRunExecutorSchema,
  context: ExecutorContext,
) {
  let { vars, ports, mounts } = options;
  const { buildTarget } = options;
  const { projectName } = context;

  if (projectName === undefined) {
    throw new Error('No project specified.');
  }

  if (buildTarget !== undefined) {
    const [target, configuration] = buildTarget.split(':');

    const buildResultIterator = await nxRunExecutor(
      {
        target: target,
        project: projectName,
        configuration: configuration,
      },
      {},
      context,
    );
    const buildResultArray = await asyncIteratorToArray(buildResultIterator);
    const buildResult: { success: boolean } = buildResultArray[0];

    if (!buildResult.success) {
      return buildResult;
    }
  }

  vars = vars !== undefined ? vars : {};
  ports = ports !== undefined ? ports : {};

  if (mounts !== undefined) {
    mounts = Object.fromEntries(
      Object.entries(mounts).map(([host, target]) => [
        path.join(context.root, host),
        target,
      ]),
    );
  }

  const createDockerArgs = (
    obj: { [keyName: string]: string } | undefined,
    argName: string,
    delimeter: string,
  ) => {
    return Object.keys(obj ?? {})
      .map(
        (key: string) =>
          `-${argName} ${key.replace(' ', '')}${delimeter}${obj![key]
            .toString()
            .replace(' ', '')}`,
      )
      .join(' ');
  };

  const varsString = createDockerArgs(vars, 'e', '=');
  const portsString = createDockerArgs(ports, 'p', ':');
  const mountsString = createDockerArgs(mounts, 'v', ':');

  const args = ['--rm', varsString, portsString, mountsString].filter(
    (item) => item !== '',
  );

  console.log(`\n👟 Running docker image '${projectName}'...\n`);
  console.log(await spawnAsync(`docker run ${args.join(' ')} ${projectName}`));

  return { success: true };
}
