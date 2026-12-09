export function appendGlobalSectionToSolution(
  rootSolutionContents: string,
  projectSolutionContents: string,
): string {
  const globalSectionRegex =
    /([\s\S]*GlobalSection\(ProjectConfigurationPlatforms\) = postSolution)([\s\S]*)(\r\n\tEndGlobalSection[\s\S]*)/;

  const projectParts = globalSectionRegex.exec(projectSolutionContents);
  const rootParts = globalSectionRegex.exec(rootSolutionContents);

  if (projectParts === null || rootParts === null) {
    throw new Error(
      'Both solutions need a ProjectConfigurationPlatforms global section.',
    );
  }

  rootParts.shift();
  rootParts.splice(2, 0, projectParts[2]);

  return rootParts.join('');
}
