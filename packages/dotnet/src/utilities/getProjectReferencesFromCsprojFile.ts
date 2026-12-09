import { readFileSync } from 'fs';
import { create } from 'xmlbuilder2';
import type { CsprojDocument } from './CsprojDocument';

export function getProjectReferencesFromCsprojFile(
  dotnetProjectPath: string,
): Array<string> {
  const csprojBuffer = readFileSync(dotnetProjectPath);

  if (csprojBuffer === null) {
    throw new Error(
      `Unable to read the csproj file specified, '${dotnetProjectPath}'`,
    );
  }

  const xmlString = csprojBuffer.toString();
  const xmlDoc = create(xmlString);
  const doc = xmlDoc.end({ format: 'object' }) as unknown as CsprojDocument;

  if (doc.Project.ItemGroup === undefined) {
    return [];
  }

  const itemGroups = !Array.isArray(doc.Project.ItemGroup)
    ? [doc.Project.ItemGroup]
    : doc.Project.ItemGroup;

  const results: Array<string | undefined> = itemGroups
    .map((itemGroup) => {
      if (itemGroup.ProjectReference === undefined) {
        return undefined;
      }

      const projectRefs = !Array.isArray(itemGroup.ProjectReference)
        ? [itemGroup.ProjectReference]
        : itemGroup.ProjectReference;

      return projectRefs.map((projectRef) => {
        return projectRef['@Include'];
      });
    })
    .flat();

  return results.filter((item): item is string => item !== undefined);
}
