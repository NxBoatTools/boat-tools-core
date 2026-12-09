import { readFileSync } from 'fs';
import * as path from 'path';
import { readProjectsFromSolutionContent } from './readProjectsFromSolutionContent';

export function getAllProjectsFromFile(
  dotnetProjectPath: string,
): Array<string> {
  if (dotnetProjectPath.endsWith('.csproj')) {
    return [dotnetProjectPath];
  } else if (!dotnetProjectPath.endsWith('.sln')) {
    throw new Error(
      `The dotnet project file must have an extenstion of '.csproj' or '.sln'`,
    );
  }

  const slnBuffer = readFileSync(dotnetProjectPath);

  if (slnBuffer === null) {
    throw new Error(
      `Unable to read the dotnet project file specified, '${dotnetProjectPath}'`,
    );
  }

  const slnContent = slnBuffer.toString();
  const basePath = dotnetProjectPath.substring(
    0,
    dotnetProjectPath.lastIndexOf(path.sep),
  );

  return readProjectsFromSolutionContent(slnContent, basePath);
}
