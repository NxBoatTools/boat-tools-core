import { Tree } from '@nrwl/devkit';
import dotnetGenerator from '../project/generator';
import { DotnetGeneratorSchema } from '../project/schema';
import { ClassLibraryGeneratorSchema } from './schema';

export default async function (
  tree: Tree,
  options: ClassLibraryGeneratorSchema,
) {
  const dotnetOptions: DotnetGeneratorSchema = {
    ...options,
    projectType: 'classlib',
  };
  await dotnetGenerator(tree, dotnetOptions);
}
