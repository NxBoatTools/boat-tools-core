import { readFileSync, writeFileSync } from 'fs';
import { create } from 'xmlbuilder2';
import type { CsprojDocument } from './CsprojDocument';

export async function updateCsprojFile(
  dotnetProjectPath: string,
  editFunction: (doc: CsprojDocument) => void,
): Promise<void> {
  if (editFunction === undefined) {
    throw new Error(
      `No edit function was provided for updating the csproj file.`,
    );
  }

  console.log(`📝 Updating csproj file '${dotnetProjectPath}'...`);

  const csprojBuffer = readFileSync(dotnetProjectPath);

  if (csprojBuffer === null) {
    throw new Error(
      `Unable to read the csproj file specified, '${dotnetProjectPath}'`,
    );
  }

  let xmlString = csprojBuffer.toString();
  let xmlDoc = create(xmlString);
  const doc = xmlDoc.end({ format: 'object' }) as unknown as CsprojDocument;

  editFunction(doc);

  xmlDoc = create(doc);
  xmlString = xmlDoc.end({ prettyPrint: true, headless: true });

  writeFileSync(dotnetProjectPath, xmlString);

  console.log('');
}
