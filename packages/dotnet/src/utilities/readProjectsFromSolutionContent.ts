import * as path from 'path';

export function readProjectsFromSolutionContent(
  slnContent: string,
  basePath: string,
): Array<string> {
  const projectLineRegex = /\nProject\(/g;
  const projLinePathRegex = /"(.*)".*"(.*)".*"(.*)"/;

  let projectLines = slnContent.split(projectLineRegex);

  projectLines.shift();
  projectLines = projectLines.map((line) => {
    const match = line.match(projLinePathRegex);

    return match === null ? '' : match[2];
  });

  projectLines = projectLines.filter((item) => item !== '');
  projectLines = projectLines.map((line) => line.replace('\\', path.sep));
  projectLines = projectLines.map((line) => path.join(basePath, line));

  return projectLines;
}
