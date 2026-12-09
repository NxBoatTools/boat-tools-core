export function appendProjectLinesToSolution(
  rootSolutionContents: string,
  projectSolutionContents: string,
): string {
  const startProjectLine = '\r\nProject(';
  const endProjectLine = 'EndProject\r\n';
  const startGlobalSection = '\r\nGlobal\r\n';

  const newProjectLines = projectSolutionContents.substring(
    projectSolutionContents.indexOf(startProjectLine),
    projectSolutionContents.lastIndexOf(endProjectLine) + endProjectLine.length,
  );

  const fileParts = rootSolutionContents.split(startGlobalSection);
  fileParts.splice(1, 0, newProjectLines);
  fileParts.splice(2, 0, startGlobalSection.substring('\r\n'.length));

  return fileParts.join('');
}
