import { describe, expect, it } from 'vitest';
import { appendProjectLinesToSolution } from '../../../../packages/dotnet/src/utilities/appendProjectLinesToSolution';

const solution = (projects: string) =>
  `Microsoft Visual Studio Solution File\r\n${projects}Global\r\n\tGlobalSection(SolutionProperties) = preSolution\r\n\tEndGlobalSection\r\nEndGlobal\r\n`;

describe('appendProjectLinesToSolution', () => {
  it("adds the project's lines before the root solution's Global section", () => {
    const root = solution(
      'Project("{A}") = "Root", "Root.csproj", "{1}"\r\nEndProject\r\n',
    );
    const project = solution(
      '\r\nProject("{A}") = "Lib", "Lib.csproj", "{2}"\r\nEndProject\r\n',
    );

    expect(appendProjectLinesToSolution(root, project)).toBe(
      solution(
        'Project("{A}") = "Root", "Root.csproj", "{1}"\r\nEndProject\r\nProject("{A}") = "Lib", "Lib.csproj", "{2}"\r\nEndProject\r\n',
      ),
    );
  });
});
