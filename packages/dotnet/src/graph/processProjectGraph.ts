import { existsSync } from 'fs';
import * as path from 'path';
import {
  names,
  ProjectGraph,
  ProjectGraphBuilder,
  ProjectGraphProcessorContext,
} from '@nrwl/devkit';
import { sync as globSync } from 'glob';
import { getProjectReferencesFromCsprojFile } from '../utilities/getProjectReferencesFromCsprojFile';

export function processProjectGraph(
  graph: ProjectGraph,
  context: ProjectGraphProcessorContext,
) {
  const builder = new ProjectGraphBuilder(graph);

  Object.entries(context.workspace.projects).forEach(([name, config]) => {
    const projectNames = names(name);
    const sourceRoot = config.sourceRoot;

    if (sourceRoot === undefined) {
      return;
    }

    if (existsSync(path.join(sourceRoot, `${projectNames.className}.sln`))) {
      // The project was created with ownSolution = true
      // In this case, there isn't a way for the Nx project to reference any others directly.

      if (process.env['NX_VERBOSE_LOGGING'] === 'true') {
        console.log(
          `The project '${name}' was detected dotnet project but has its own solution file. It cannot reference other Nx projects directly.`,
        );
      }

      return;
    }

    const files = globSync(path.join(sourceRoot, '**', '*.csproj'), {
      nodir: true,
    });

    builder.graph.nodes[name].data.files = files.map((file) => {
      return {
        file: file,
      };
    });

    const allRefs = files
      .map((file) => {
        const outsideRefs = getProjectReferencesFromCsprojFile(file).filter(
          (ref) => !ref.startsWith(config.root),
        );

        return {
          file: file,
          pathRefs: outsideRefs,
        };
      })
      .flat();
    const dependencies = getProjectsReferenced(context, allRefs);

    dependencies.forEach((dep) => {
      builder.addExplicitDependency(name, dep.file, dep.dependency);
    });
  });

  return builder.getUpdatedProjectGraph();
}

function getProjectsReferenced(
  context: ProjectGraphProcessorContext,
  references: Array<{ file: string; pathRefs: Array<string> }>,
): Array<{ file: string; dependency: string }> {
  const projectRootsLookup: Array<{ project: string; root: string }> =
    Object.entries(context.workspace.projects).map(([name, project]) => {
      return { project: name, root: project.root };
    });

  const results: Array<{ file: string; dependency: string }> = [];

  references.forEach((ref) => {
    ref.pathRefs.forEach((pathRef) => {
      pathRef = pathRef.replace(/\.\.\\/g, '');
      pathRef = pathRef.replace(/\\/g, path.sep);
      const foundRoot = projectRootsLookup.find((lookup) =>
        pathRef.startsWith(lookup.root),
      );

      if (foundRoot !== undefined) {
        results.push({ file: ref.file, dependency: foundRoot.project });
      }
    });
  });

  return results;
}
