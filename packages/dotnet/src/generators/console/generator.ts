import { Tree } from '@nrwl/devkit';
import dotnetGenerator from '../project/generator';
import { DotnetGeneratorSchema } from '../project/schema';
import { ConsoleAppGeneratorSchema } from './schema';

export default async function (tree: Tree, options: ConsoleAppGeneratorSchema) {
  const dotnetOptions: DotnetGeneratorSchema = {
    ...options,
    projectType: 'console',
  };
  await dotnetGenerator(tree, dotnetOptions);
}
