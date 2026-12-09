import { describe, expect, it } from 'vitest';
import { appendGlobalSectionToSolution } from '../../../../packages/dotnet/src/utilities/appendGlobalSectionToSolution';

const solution = (configurations: string) =>
  `Global\r\n\tGlobalSection(ProjectConfigurationPlatforms) = postSolution${configurations}\r\n\tEndGlobalSection\r\nEndGlobal\r\n`;

describe('appendGlobalSectionToSolution', () => {
  it("adds the project's configuration platforms after the root's", () => {
    const root = solution(
      '\r\n\t\t{1}.Debug|Any CPU.ActiveCfg = Debug|Any CPU',
    );
    const project = solution(
      '\r\n\t\t{2}.Debug|Any CPU.ActiveCfg = Debug|Any CPU',
    );

    expect(appendGlobalSectionToSolution(root, project)).toBe(
      solution(
        '\r\n\t\t{1}.Debug|Any CPU.ActiveCfg = Debug|Any CPU\r\n\t\t{2}.Debug|Any CPU.ActiveCfg = Debug|Any CPU',
      ),
    );
  });

  it('fails where either solution has no configuration platforms section', () => {
    expect(() =>
      appendGlobalSectionToSolution('Global\r\nEndGlobal', solution('')),
    ).toThrow(
      'Both solutions need a ProjectConfigurationPlatforms global section.',
    );
  });
});
