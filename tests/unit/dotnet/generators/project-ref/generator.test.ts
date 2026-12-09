import { Console } from 'console';
import * as path from 'path';
import {
  addProjectConfiguration,
  ProjectConfiguration,
  readJson,
  Tree,
  writeJson,
} from '@nrwl/devkit';
import { createTreeWithEmptyWorkspace } from '@nrwl/devkit/testing';
import { createTargetConfig, defuse } from '@nx-boat-tools/common';
import mockFs from 'mock-fs';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { create } from 'xmlbuilder2';
import generator from '../../../../../packages/dotnet/src/generators/project-ref/generator';
import { ProjectRefGeneratorSchema } from '../../../../../packages/dotnet/src/generators/project-ref/schema';
import { createTestCsprojContent } from '../../../../../packages/dotnet/src/utilities/createTestCsprojContent';
import { createTestSlnContent } from '../../../../../packages/dotnet/src/utilities/createTestSlnContent';
import type { CsprojDocument } from '../../../../../packages/dotnet/src/utilities/CsprojDocument';

globalThis.console = new Console(process.stdout, process.stderr); //mockFs messes with the console. Adding this before the fs is mocked fixes it

describe('dotnet project-ref generator', () => {
  let appTree: Tree;

  beforeEach(() => {
    appTree = createTreeWithEmptyWorkspace();

    console.log(`\nRunning Test '${expect.getState().currentTestName}'...\n`);
  });

  afterEach(() => {
    mockFs.restore();

    console.log(`\nTest '${expect.getState().currentTestName}' Complete!\n`);
  });

  it('fails when target project does not exist', async () => {
    const options: ProjectRefGeneratorSchema = {
      project: 'test',
      reference: 'my-lib',
    };

    addProjectConfiguration(appTree, 'my-project', {
      root: 'apps/my-project',
      sourceRoot: 'apps/my-project/src',
      projectType: 'application',
      targets: createTargetConfig([
        { name: 'build', echo: 'Hello from build' },
      ]),
    });

    addProjectConfiguration(appTree, 'my-lib', {
      root: 'libs/my-lib',
      sourceRoot: 'libs/my-lib/src',
      projectType: 'library',
      targets: createTargetConfig([
        { name: 'build', echo: 'Hello from build' },
      ]),
    });

    await expect(defuse(generator(appTree, options))).rejects.toThrow(
      `Cannot find configuration for '${options.project}' in /workspace.json.`,
    );
  });

  it('fails when reference project does not exist', async () => {
    const options: ProjectRefGeneratorSchema = {
      project: 'my-project',
      reference: 'my-lib',
    };

    addProjectConfiguration(appTree, 'my-project', {
      root: 'apps/my-project',
      sourceRoot: 'apps/my-project/src',
      projectType: 'application',
      targets: createTargetConfig([
        { name: 'build', echo: 'Hello from build' },
      ]),
    });

    addProjectConfiguration(appTree, 'test', {
      root: 'libs/my-lib',
      sourceRoot: 'libs/my-lib/src',
      projectType: 'library',
      targets: createTargetConfig([
        { name: 'build', echo: 'Hello from build' },
      ]),
    });

    await expect(defuse(generator(appTree, options))).rejects.toThrow(
      `Cannot find configuration for '${options.reference}' in /workspace.json.`,
    );
  });

  it('fails when target project has own solution', async () => {
    const options: ProjectRefGeneratorSchema = {
      project: 'my-project',
      reference: 'my-lib',
    };

    const targetConfig: ProjectConfiguration = {
      root: 'apps/my-project',
      sourceRoot: 'apps/my-project/src',
      projectType: 'application',
      targets: createTargetConfig([
        { name: 'build', echo: 'Hello from build' },
      ]),
    };
    const referenceConfig: ProjectConfiguration = {
      root: 'libs/my-lib',
      sourceRoot: 'libs/my-lib/src',
      projectType: 'library',
      targets: createTargetConfig([
        { name: 'build', echo: 'Hello from build' },
      ]),
    };

    addProjectConfiguration(appTree, 'my-project', targetConfig);
    addProjectConfiguration(appTree, 'my-lib', referenceConfig);

    const targetPath = path.join(targetConfig.sourceRoot!, `MyProject.sln`);

    appTree.write(
      targetPath,
      createTestSlnContent([{ name: 'MyProject', root: 'MyProject' }]),
    );

    await expect(defuse(generator(appTree, options))).rejects.toThrow(
      `Unable to determine the csproj to reference for project ${options.project} because it has its own solution file.`,
    );
  });

  it('fails when reference project has own solution', async () => {
    const options: ProjectRefGeneratorSchema = {
      project: 'my-project',
      reference: 'my-lib',
    };

    const targetConfig: ProjectConfiguration = {
      root: 'apps/my-project',
      sourceRoot: 'apps/my-project/src',
      projectType: 'application',
      targets: createTargetConfig([
        { name: 'build', echo: 'Hello from build' },
      ]),
    };
    const referenceConfig: ProjectConfiguration = {
      root: 'libs/my-lib',
      sourceRoot: 'libs/my-lib/src',
      projectType: 'library',
      targets: createTargetConfig([
        { name: 'build', echo: 'Hello from build' },
      ]),
    };

    addProjectConfiguration(appTree, 'my-project', targetConfig);
    addProjectConfiguration(appTree, 'my-lib', referenceConfig);

    const targetPath = path.join(targetConfig.sourceRoot!, `MyProject.csproj`);
    const referencePath = path.join(referenceConfig.sourceRoot!, `MyLib.sln`);

    appTree.write(targetPath, createTestCsprojContent());
    appTree.write(
      referencePath,
      createTestSlnContent([{ name: 'MyLib', root: 'MyLib' }]),
    );

    await expect(defuse(generator(appTree, options))).rejects.toThrow(
      `Unable to determine the csproj to reference for project ${options.reference} because it has its own solution file.`,
    );
  });

  it('fails when reference project has own solution', async () => {
    const options: ProjectRefGeneratorSchema = {
      project: 'my-project',
      reference: 'my-lib',
    };

    const targetConfig: ProjectConfiguration = {
      root: 'apps/my-project',
      sourceRoot: 'apps/my-project/src',
      projectType: 'application',
      targets: createTargetConfig([
        { name: 'build', echo: 'Hello from build' },
      ]),
    };
    const referenceConfig: ProjectConfiguration = {
      root: 'libs/my-lib',
      sourceRoot: 'libs/my-lib/src',
      projectType: 'library',
      targets: createTargetConfig([
        { name: 'build', echo: 'Hello from build' },
      ]),
    };

    addProjectConfiguration(appTree, 'my-project', targetConfig);
    addProjectConfiguration(appTree, 'my-lib', referenceConfig);

    const targetPath = path.join(
      targetConfig.sourceRoot!,
      `RandomlyNamed.csproj`,
    );
    const referencePath = path.join(
      referenceConfig.sourceRoot!,
      `MyLib.csproj`,
    );

    appTree.write(targetPath, createTestCsprojContent());
    appTree.write(referencePath, createTestCsprojContent());

    const expectedPath = path.join(
      targetConfig.sourceRoot!,
      `MyProject.csproj`,
    );

    await expect(defuse(generator(appTree, options))).rejects.toThrow(
      `Cannot find the csproj to reference for project ${options.project}. File does not exist: ${expectedPath}`,
    );
  });

  it('fails when reference project has own solution', async () => {
    const options: ProjectRefGeneratorSchema = {
      project: 'my-project',
      reference: 'my-lib',
    };

    const targetConfig: ProjectConfiguration = {
      root: 'apps/my-project',
      sourceRoot: 'apps/my-project/src',
      projectType: 'application',
      targets: createTargetConfig([
        { name: 'build', echo: 'Hello from build' },
      ]),
    };
    const referenceConfig: ProjectConfiguration = {
      root: 'libs/my-lib',
      sourceRoot: 'libs/my-lib/src',
      projectType: 'library',
      targets: createTargetConfig([
        { name: 'build', echo: 'Hello from build' },
      ]),
    };

    addProjectConfiguration(appTree, 'my-project', targetConfig);
    addProjectConfiguration(appTree, 'my-lib', referenceConfig);

    const targetPath = path.join(targetConfig.sourceRoot!, `MyProject.csproj`);
    const referencePath = path.join(
      referenceConfig.sourceRoot!,
      `RandomlyNamed.csproj`,
    );

    appTree.write(targetPath, createTestCsprojContent());
    appTree.write(referencePath, createTestCsprojContent());

    const expectedPath = path.join(referenceConfig.sourceRoot!, `MyLib.csproj`);

    await expect(defuse(generator(appTree, options))).rejects.toThrow(
      `Cannot find the csproj to reference for project ${options.reference}. File does not exist: ${expectedPath}`,
    );
  });

  it('does not fail when no target package.json exists', async () => {
    const options: ProjectRefGeneratorSchema = {
      project: 'my-project',
      reference: 'my-lib',
    };

    const targetConfig: ProjectConfiguration = {
      root: 'apps/my-project',
      sourceRoot: 'apps/my-project/src',
      projectType: 'application',
      targets: createTargetConfig([
        { name: 'build', echo: 'Hello from build' },
      ]),
    };
    const referenceConfig: ProjectConfiguration = {
      root: 'libs/my-lib',
      sourceRoot: 'libs/my-lib/src',
      projectType: 'library',
      targets: createTargetConfig([
        { name: 'build', echo: 'Hello from build' },
      ]),
    };

    addProjectConfiguration(appTree, 'my-project', targetConfig);
    addProjectConfiguration(appTree, 'my-lib', referenceConfig);

    const targetPath = path.join(targetConfig.sourceRoot!, `MyProject.csproj`);
    const referencePath = path.join(
      referenceConfig.sourceRoot!,
      `MyLib.csproj`,
    );

    appTree.write(targetPath, createTestCsprojContent());
    appTree.write(referencePath, createTestCsprojContent());

    await generator(appTree, options);
  });

  it('adds target package.json dependencies (reference project package.json does not exist)', async () => {
    const options: ProjectRefGeneratorSchema = {
      project: 'my-project',
      reference: 'my-lib',
    };

    const targetConfig: ProjectConfiguration = {
      root: 'apps/my-project',
      sourceRoot: 'apps/my-project/src',
      projectType: 'application',
      targets: createTargetConfig([
        { name: 'build', echo: 'Hello from build' },
      ]),
    };
    const referenceConfig: ProjectConfiguration = {
      root: 'libs/my-lib',
      sourceRoot: 'libs/my-lib/src',
      projectType: 'library',
      targets: createTargetConfig([
        { name: 'build', echo: 'Hello from build' },
      ]),
    };

    addProjectConfiguration(appTree, 'my-project', targetConfig);
    addProjectConfiguration(appTree, 'my-lib', referenceConfig);

    const targetPackageJsonPath = path.join(targetConfig.root, `package.json`);

    writeJson(appTree, targetPackageJsonPath, { name: options.project });

    const targetPath = path.join(targetConfig.sourceRoot!, `MyProject.csproj`);
    const referencePath = path.join(
      referenceConfig.sourceRoot!,
      `MyLib.csproj`,
    );

    appTree.write(targetPath, createTestCsprojContent());
    appTree.write(referencePath, createTestCsprojContent());

    await generator(appTree, options);

    const packageJson = readJson(appTree, targetPackageJsonPath);

    expect(packageJson?.dependencies).toBeDefined();
    expect(packageJson?.dependencies[options.reference]).toBeDefined();
    expect(packageJson?.dependencies[options.reference]).toBe('^0.0.0');
  });

  it('updates target package.json dependencies (reference project package.json does not exist)', async () => {
    const options: ProjectRefGeneratorSchema = {
      project: 'my-project',
      reference: 'my-lib',
    };

    const targetConfig: ProjectConfiguration = {
      root: 'apps/my-project',
      sourceRoot: 'apps/my-project/src',
      projectType: 'application',
      targets: createTargetConfig([
        { name: 'build', echo: 'Hello from build' },
      ]),
    };
    const referenceConfig: ProjectConfiguration = {
      root: 'libs/my-lib',
      sourceRoot: 'libs/my-lib/src',
      projectType: 'library',
      targets: createTargetConfig([
        { name: 'build', echo: 'Hello from build' },
      ]),
    };

    addProjectConfiguration(appTree, 'my-project', targetConfig);
    addProjectConfiguration(appTree, 'my-lib', referenceConfig);

    const targetPackageJsonPath = path.join(targetConfig.root, `package.json`);

    writeJson(appTree, targetPackageJsonPath, {
      name: options.project,
      dependencies: { someDep: '^1.0.0' },
    });

    const targetPath = path.join(targetConfig.sourceRoot!, `MyProject.csproj`);
    const referencePath = path.join(
      referenceConfig.sourceRoot!,
      `MyLib.csproj`,
    );

    appTree.write(targetPath, createTestCsprojContent());
    appTree.write(referencePath, createTestCsprojContent());

    await generator(appTree, options);

    const packageJson = readJson(appTree, targetPackageJsonPath);

    expect(packageJson?.dependencies).toBeDefined();
    expect(packageJson?.dependencies.someDep).toBe('^1.0.0');
    expect(packageJson?.dependencies[options.reference]).toBeDefined();
    expect(packageJson?.dependencies[options.reference]).toBe('^0.0.0');
  });

  it('adds target package.json dependencies (reference project package.json exists)', async () => {
    const options: ProjectRefGeneratorSchema = {
      project: 'my-project',
      reference: 'my-lib',
    };

    const targetConfig: ProjectConfiguration = {
      root: 'apps/my-project',
      sourceRoot: 'apps/my-project/src',
      projectType: 'application',
      targets: createTargetConfig([
        { name: 'build', echo: 'Hello from build' },
      ]),
    };
    const referenceConfig: ProjectConfiguration = {
      root: 'libs/my-lib',
      sourceRoot: 'libs/my-lib/src',
      projectType: 'library',
      targets: createTargetConfig([
        { name: 'build', echo: 'Hello from build' },
      ]),
    };

    addProjectConfiguration(appTree, 'my-project', targetConfig);
    addProjectConfiguration(appTree, 'my-lib', referenceConfig);

    const targetPackageJsonPath = path.join(targetConfig.root, `package.json`);
    const referencePackageJsonPath = path.join(
      referenceConfig.root,
      `package.json`,
    );

    writeJson(appTree, targetPackageJsonPath, { name: options.project });
    writeJson(appTree, referencePackageJsonPath, {
      name: options.reference,
      version: '2.0.0',
    });

    const targetPath = path.join(targetConfig.sourceRoot!, `MyProject.csproj`);
    const referencePath = path.join(
      referenceConfig.sourceRoot!,
      `MyLib.csproj`,
    );

    appTree.write(targetPath, createTestCsprojContent());
    appTree.write(referencePath, createTestCsprojContent());

    await generator(appTree, options);

    const packageJson = readJson(appTree, targetPackageJsonPath);

    expect(packageJson?.dependencies).toBeDefined();
    expect(packageJson?.dependencies[options.reference]).toBeDefined();
    expect(packageJson?.dependencies[options.reference]).toBe('^2.0.0');
  });

  it('updates target package.json dependencies (reference project package.json exists)', async () => {
    const options: ProjectRefGeneratorSchema = {
      project: 'my-project',
      reference: 'my-lib',
    };

    const targetConfig: ProjectConfiguration = {
      root: 'apps/my-project',
      sourceRoot: 'apps/my-project/src',
      projectType: 'application',
      targets: createTargetConfig([
        { name: 'build', echo: 'Hello from build' },
      ]),
    };
    const referenceConfig: ProjectConfiguration = {
      root: 'libs/my-lib',
      sourceRoot: 'libs/my-lib/src',
      projectType: 'library',
      targets: createTargetConfig([
        { name: 'build', echo: 'Hello from build' },
      ]),
    };

    addProjectConfiguration(appTree, 'my-project', targetConfig);
    addProjectConfiguration(appTree, 'my-lib', referenceConfig);

    const targetPackageJsonPath = path.join(targetConfig.root, `package.json`);
    const referencePackageJsonPath = path.join(
      referenceConfig.root,
      `package.json`,
    );

    writeJson(appTree, targetPackageJsonPath, {
      name: options.project,
      dependencies: { someDep: '^1.0.0' },
    });
    writeJson(appTree, referencePackageJsonPath, {
      name: options.reference,
      version: '2.0.0',
    });

    const targetPath = path.join(targetConfig.sourceRoot!, `MyProject.csproj`);
    const referencePath = path.join(
      referenceConfig.sourceRoot!,
      `MyLib.csproj`,
    );

    appTree.write(targetPath, createTestCsprojContent());
    appTree.write(referencePath, createTestCsprojContent());

    await generator(appTree, options);

    const packageJson = readJson(appTree, targetPackageJsonPath);

    expect(packageJson?.dependencies).toBeDefined();
    expect(packageJson?.dependencies.someDep).toBe('^1.0.0');
    expect(packageJson?.dependencies[options.reference]).toBeDefined();
    expect(packageJson?.dependencies[options.reference]).toBe('^2.0.0');
  });

  it('adds ProjectReference to target csproj (no existing references)', async () => {
    const options: ProjectRefGeneratorSchema = {
      project: 'my-project',
      reference: 'my-lib',
    };

    const targetConfig: ProjectConfiguration = {
      root: 'apps/my-project',
      sourceRoot: 'apps/my-project/src',
      projectType: 'application',
      targets: createTargetConfig([
        { name: 'build', echo: 'Hello from build' },
      ]),
    };
    const referenceConfig: ProjectConfiguration = {
      root: 'libs/my-lib',
      sourceRoot: 'libs/my-lib/src',
      projectType: 'library',
      targets: createTargetConfig([
        { name: 'build', echo: 'Hello from build' },
      ]),
    };

    addProjectConfiguration(appTree, 'my-project', targetConfig);
    addProjectConfiguration(appTree, 'my-lib', referenceConfig);

    const targetPath = path.join(targetConfig.sourceRoot!, `MyProject.csproj`);
    const referencePath = path.join(
      referenceConfig.sourceRoot!,
      `MyLib.csproj`,
    );

    appTree.write(targetPath, createTestCsprojContent());
    appTree.write(referencePath, createTestCsprojContent());

    await generator(appTree, options);

    const xmlString = appTree.read(targetPath)!.toString();
    const xmlDoc = create(xmlString);

    const doc = xmlDoc.end({ format: 'object' }) as unknown as CsprojDocument;

    expect(doc?.Project?.ItemGroup).toBeDefined();
    expect(Array.isArray(doc.Project.ItemGroup)).toBe(false);

    expect(doc.Project.ItemGroup).toMatchObject({
      ProjectReference: {
        '@Include': `..\\..\\..\\${referenceConfig
          .sourceRoot!.split(path.sep)
          .join('\\')}\\MyLib.csproj`,
      },
    });
  });

  it('adds ProjectReference to target csproj (existing project reference)', async () => {
    const options: ProjectRefGeneratorSchema = {
      project: 'my-project',
      reference: 'my-lib',
    };

    const targetConfig: ProjectConfiguration = {
      root: 'apps/my-project',
      sourceRoot: 'apps/my-project/src',
      projectType: 'application',
      targets: createTargetConfig([
        { name: 'build', echo: 'Hello from build' },
      ]),
    };
    const referenceConfig: ProjectConfiguration = {
      root: 'libs/my-lib',
      sourceRoot: 'libs/my-lib/src',
      projectType: 'library',
      targets: createTargetConfig([
        { name: 'build', echo: 'Hello from build' },
      ]),
    };

    addProjectConfiguration(appTree, 'my-project', targetConfig);
    addProjectConfiguration(appTree, 'my-lib', referenceConfig);

    const targetPath = path.join(targetConfig.sourceRoot!, `MyProject.csproj`);
    const referencePath = path.join(
      referenceConfig.sourceRoot!,
      `MyLib.csproj`,
    );

    appTree.write(
      targetPath,
      createTestCsprojContent([], ['ExistingRef.csproj']),
    );
    appTree.write(referencePath, createTestCsprojContent());

    await generator(appTree, options);

    const xmlString = appTree.read(targetPath)!.toString();
    const xmlDoc = create(xmlString);

    const doc = xmlDoc.end({ format: 'object' }) as unknown as CsprojDocument;

    expect(doc?.Project?.ItemGroup).toBeDefined();
    expect(Array.isArray(doc.Project.ItemGroup)).toBe(false);

    expect(doc.Project.ItemGroup).toMatchObject({
      ProjectReference: [
        { '@Include': 'ExistingRef.csproj' },
        {
          '@Include': `..\\..\\..\\${referenceConfig
            .sourceRoot!.split(path.sep)
            .join('\\')}\\MyLib.csproj`,
        },
      ],
    });
  });

  it('adds ProjectReference to target csproj (existing package reference)', async () => {
    const options: ProjectRefGeneratorSchema = {
      project: 'my-project',
      reference: 'my-lib',
    };

    const targetConfig: ProjectConfiguration = {
      root: 'apps/my-project',
      sourceRoot: 'apps/my-project/src',
      projectType: 'application',
      targets: createTargetConfig([
        { name: 'build', echo: 'Hello from build' },
      ]),
    };
    const referenceConfig: ProjectConfiguration = {
      root: 'libs/my-lib',
      sourceRoot: 'libs/my-lib/src',
      projectType: 'library',
      targets: createTargetConfig([
        { name: 'build', echo: 'Hello from build' },
      ]),
    };

    addProjectConfiguration(appTree, 'my-project', targetConfig);
    addProjectConfiguration(appTree, 'my-lib', referenceConfig);

    const targetPath = path.join(targetConfig.sourceRoot!, `MyProject.csproj`);
    const referencePath = path.join(
      referenceConfig.sourceRoot!,
      `MyLib.csproj`,
    );

    appTree.write(targetPath, createTestCsprojContent(['SomePackage']));
    appTree.write(referencePath, createTestCsprojContent());

    await generator(appTree, options);

    const xmlString = appTree.read(targetPath)!.toString();
    const xmlDoc = create(xmlString);

    const doc = xmlDoc.end({ format: 'object' }) as unknown as CsprojDocument;

    expect(doc?.Project?.ItemGroup).toBeDefined();
    expect(Array.isArray(doc.Project.ItemGroup)).toBe(true);
    expect(doc.Project.ItemGroup).toMatchObject([
      { PackageReference: { '@Include': 'SomePackage', '@Version': '1.0.0' } },
      {
        ProjectReference: {
          '@Include': `..\\..\\..\\${referenceConfig
            .sourceRoot!.split(path.sep)
            .join('\\')}\\MyLib.csproj`,
        },
      },
    ]);
  });
});
