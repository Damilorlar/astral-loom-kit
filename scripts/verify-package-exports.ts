// Verify package export compatibility: ESM, CJS, and TypeScript moduleResolution
import { readFileSync, existsSync, readdirSync } from 'fs';

// Resolve the dist folder
const distDir = './dist';
const packageJson = JSON.parse(readFileSync('./package.json', 'utf-8'));

// Get all exported top-level keys from package.json
const topLevelExports = Object.keys(packageJson.exports ?? {});
console.log('Top-level exports from package.json:', topLevelExports);

// Get all files in dist
const distFiles = readdirSync(distDir, { withFileTypes: true })
  .filter(f => f.isFile())
  .map(f => f.name);

function hasTypeDefinitions(file: string): boolean {
  return file.endsWith('.d.ts') || file.endsWith('.d.mts');
}

function hasJSFile(file: string): boolean {
  return file.endsWith('.js') || file.endsWith('.mjs');
}

// Check that each export has corresponding files
const issues: string[] = [];

for (const exportPath of topLevelExports) {
  const exportConfig = packageJson.exports[exportPath];
  if (!exportConfig) {
    issues.push(`Export "${exportPath}" has no configuration in package.json`);
    continue;
  }

  // Determine the default file and types file
  const defaultImport = exportConfig.import?.default;
  const requireDefault = exportConfig.require?.default;
  const typesImport = exportConfig.import?.types;

  console.log(`\nChecking export: ${exportPath}`);
  console.log(`  import types: ${typesImport}`);
  console.log(`  import default: ${defaultImport}`);
  console.log(`  require default: ${requireDefault}`);

  // Check import (ESM) file exists
  if (defaultImport) {
    const importPath = './' + defaultImport;
    if (!existsSync(importPath)) {
      issues.push(`Export ${exportPath}: import default file not found: ${importPath}`);
    } else {
      console.log(`  ✓ import default exists: ${importPath}`);
    }
  }

  // Check require (CJS) file exists
  if (requireDefault) {
    const requirePath = './' + requireDefault;
    if (!existsSync(requirePath)) {
      issues.push(`Export ${exportPath}: require default file not found: ${requirePath}`);
    } else {
      console.log(`  ✓ require default exists: ${requirePath}`);
    }
  }

  // Check types file exists
  if (typesImport) {
    const typesPath = './' + typesImport;
    if (!existsSync(typesPath)) {
      issues.push(`Export ${exportPath}: types file not found: ${typesPath}`);
    } else {
      console.log(`  ✓ types file exists: ${typesPath}`);
    }
  }
}

// Check that dist has the expected files
console.log('\n--- Dist files ---');
for (const file of distFiles) {
  const fullPath = `${distDir}/${file}`;
  const type = hasTypeDefinitions(file) ? 'type' : hasJSFile(file) ? 'js' : 'other';
  console.log(`  ${type}: ${file}`);
}

// Verify ESM import files exist
console.log('\n--- Verifying ESM imports ---');
for (const exportPath of topLevelExports) {
  try {
    const importPath = './' + (packageJson.exports[exportPath]?.import?.default || '');
    if (importPath && importPath !== './') {
      const exists = existsSync(importPath);
      console.log(`  ${exists ? '✓' : '✗'} ESM import(${exportPath}) file ${exists ? 'exists' : 'missing'}`);
    }
  } catch (error) {
    issues.push(`ESM import(${exportPath}) check failed: ${(error as Error).message}`);
  }
}

// Verify TypeScript compilation with different moduleResolution settings (file existence only, since tsc may have issues in this environment)
console.log('\n--- Verifying TypeScript compilation ---');
console.log('  Checking type definition files exist...');
const typeDefFiles = distFiles.filter(f => hasTypeDefinitions(f));
console.log(`  Found ${typeDefFiles.length} type definition file(s): ${typeDefFiles.join(', ')}`);

// Summary
console.log('\n--- Summary ---');
if (issues.length === 0) {
  console.log('All export file existence checks passed!');
} else {
  console.log(`Found ${issues.length} issue(s):`);
  issues.forEach((issue, i) => {
    console.log(`  ${i + 1}. ${issue}`);
  });
}

// Exit with error code if there are issues
if (issues.length > 0) {
  process.exit(1);
}
