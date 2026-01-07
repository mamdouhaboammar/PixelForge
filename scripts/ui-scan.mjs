#!/usr/bin/env node
// @ts-nocheck

/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * PixelForge UI Scan Script
 * 
 * Guardrail script that fails if:
 * 1. Duplicate primitive filenames exist outside /ui/components/
 * 2. Corrupted className="..." patterns exist
 * 3. Dead imports from deleted files exist
 * 
 * Run: npm run ui:scan
 */

import { readdir, readFile, stat } from 'fs/promises';
import { join, basename, relative } from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const ROOT = join(__dirname, '..');

// Canonical primitives that should only exist in /ui/components/
const CANONICAL_PRIMITIVES = [
    'Button.tsx',
    'Input.tsx',
    'Select.tsx',
    'Textarea.tsx',
    'Tooltip.tsx',
    'Modal.tsx',
];

// Deleted files that should not be imported
const DELETED_FILES = [
    'components/Button',
    'components/InfoTooltip',
    'components/tooltip/SmartTooltip',
    'components/tooltip/TooltipProvider',
    'components/tooltip/useTooltip',
    'modules/iconsmith/ui/components/Tooltip',
    'modules/stage/ui/Tooltip',
];

// Directories to scan
const SCAN_DIRS = ['components', 'modules', 'pages', 'ui', 'hooks', 'core'];
const EXCLUDE_DIRS = ['node_modules', 'dist', '.git', '__tests__'];

let errors = [];
let warnings = [];

/**
 * Recursively find all .tsx and .ts files
 */
async function findFiles(dir, files = []) {
    try {
        const entries = await readdir(dir, { withFileTypes: true });

        for (const entry of entries) {
            const fullPath = join(dir, entry.name);

            if (entry.isDirectory()) {
                if (!EXCLUDE_DIRS.includes(entry.name)) {
                    await findFiles(fullPath, files);
                }
            } else if (entry.name.endsWith('.tsx') || entry.name.endsWith('.ts')) {
                files.push(fullPath);
            }
        }
    } catch (err) {
        // Directory might not exist
    }

    return files;
}

/**
 * Check for duplicate primitives outside canonical location
 */
async function checkDuplicatePrimitives(files) {
    console.log('\n[1/3] Checking for duplicate primitives...');

    const canonicalDir = join(ROOT, 'ui', 'components');

    for (const file of files) {
        const fileName = basename(file);
        const relPath = relative(ROOT, file);

        if (CANONICAL_PRIMITIVES.includes(fileName)) {
            const isCanonical = file.startsWith(canonicalDir);

            if (!isCanonical) {
                errors.push(`Duplicate primitive: ${relPath} (should only exist in ui/components/)`);
            }
        }
    }
}

/**
 * Check for corrupted className patterns
 */
async function checkCorruptedClassNames(files) {
    console.log('[2/3] Checking for corrupted className patterns...');

    // Pattern: className="..." where ... is literally the ellipsis characters
    // This catches cases where someone accidentally has className="..."
    // but NOT className={`... ${var}`} which uses template literals
    const pattern = /className\s*=\s*["']\.\.\.["']/g;

    for (const file of files) {
        try {
            const content = await readFile(file, 'utf-8');
            const matches = content.match(pattern);

            if (matches) {
                const relPath = relative(ROOT, file);
                errors.push(`Corrupted className in ${relPath}: ${matches[0]}`);
            }
        } catch (err) {
            // Skip unreadable files
        }
    }
}

/**
 * Check for imports from deleted files
 */
async function checkDeadImports(files) {
    console.log('[3/3] Checking for dead imports...');

    for (const file of files) {
        try {
            const content = await readFile(file, 'utf-8');
            const relPath = relative(ROOT, file);

            for (const deleted of DELETED_FILES) {
                // Check various import patterns
                const patterns = [
                    `from './${deleted}'`,
                    `from "../${deleted}"`,
                    `from '../../${deleted}'`,
                    `from './${deleted}.tsx'`,
                    `from "../${deleted}.tsx"`,
                    `from '../../${deleted}.tsx'`,
                ];

                for (const pattern of patterns) {
                    if (content.includes(pattern)) {
                        errors.push(`Dead import in ${relPath}: importing from deleted ${deleted}`);
                    }
                }
            }
        } catch (err) {
            // Skip unreadable files
        }
    }
}

/**
 * Main scan function
 */
async function main() {
    console.log('PixelForge UI Scan');
    console.log('==================');

    // Collect all files to scan
    let allFiles = [];
    for (const dir of SCAN_DIRS) {
        const dirPath = join(ROOT, dir);
        const files = await findFiles(dirPath);
        allFiles = allFiles.concat(files);
    }

    console.log(`Found ${allFiles.length} files to scan`);

    // Run checks
    await checkDuplicatePrimitives(allFiles);
    await checkCorruptedClassNames(allFiles);
    await checkDeadImports(allFiles);

    // Report results
    console.log('\n==================');

    if (warnings.length > 0) {
        console.log(`\nWarnings (${warnings.length}):`);
        warnings.forEach(w => console.log(`  [WARN] ${w}`));
    }

    if (errors.length > 0) {
        console.log(`\nErrors (${errors.length}):`);
        errors.forEach(e => console.log(`  [ERROR] ${e}`));
        console.log('\nUI Scan FAILED');
        process.exit(1);
    }

    console.log('\nUI Scan PASSED');
    process.exit(0);
}

main().catch(err => {
    console.error('Scan failed:', err);
    process.exit(1);
});