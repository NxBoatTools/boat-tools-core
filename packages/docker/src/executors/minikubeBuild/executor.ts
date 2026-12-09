import { execSync } from 'child_process';
import { ExecutorContext } from '@nrwl/devkit';
import dockerBuildExecutor from '../build/executor';
import { BuildExecutorSchema } from '../build/schema';
import { MinikubeBuildExecutorSchema } from './schema';

export default async function runExecutor(
  options: MinikubeBuildExecutorSchema,
  context: ExecutorContext,
) {
  const dockerOptions = {
    buildPath: options.buildPath,
    dockerFilePath: options.dockerFilePath,
  } as BuildExecutorSchema;

  const dockerEnvVars = execSync('minikube docker-env')
    .toString('utf-8')
    .replace(/(export|set|set -gx|\$Env:|SET|\(setenv ")/g, '')
    .replace(/[ ";]/g, '')
    .split('\n')
    .filter((line) => !line.startsWith('#') && line !== '');

  const dockerEnvPairs = dockerEnvVars.map((v) => v.split('='));

  dockerEnvPairs.forEach((pair) => {
    process.env[pair[0]] = pair[1];
  });

  const args = {
    env: {
      ...process.env,
      ...Object.fromEntries(dockerEnvPairs),
    },
  };

  return await dockerBuildExecutor(dockerOptions, context, args);
}
