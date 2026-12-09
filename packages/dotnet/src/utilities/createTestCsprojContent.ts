export function createTestCsprojContent(
  packageRefs?: Array<string>,
  projectRefs?: Array<string>,
): string {
  packageRefs ??= [];
  projectRefs ??= [];

  packageRefs = packageRefs.map((ref) => {
    return `
    <PackageReference Include="${ref}" Version="1.0.0" />`;
  });
  projectRefs = projectRefs.map((ref) => {
    return `
    <ProjectReference Include="${ref}" />`;
  });

  const packageRefGroup = !packageRefs?.some(Boolean)
    ? ''
    : `
  <ItemGroup>${packageRefs.join('')}
  </ItemGroup>`;
  const projectRefGroup = !projectRefs?.some(Boolean)
    ? ''
    : `
  <ItemGroup>${projectRefs.join('')}
  </ItemGroup>`;

  return `
<Project Sdk="Microsoft.NET.Sdk">

  <PropertyGroup>
    <TargetFramework>net5.0</TargetFramework>
  </PropertyGroup>
  ${packageRefGroup}
  ${projectRefGroup}

</Project>
    `;
}
