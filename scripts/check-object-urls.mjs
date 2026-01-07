#!/usr/bin/env node
// @ts-nocheck

/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 * 
 * Object URL Lint Script
 * 
 * Scans the codebase for direct URL.createObjectURL usage that bypasses
 * the ObjectURLManager. This should be run as part of CI/pre-commit hooks.
 * 
 * Usage: node scripts/check-object-urls.mjs
 * Exit code: 1 if violations found, 0 otherwise
 */

import { readdir, readFile } from 'fs/promises';
import { join, relative } from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const ROOT = join(__dirname, '..');

// Files/directories to exclude from scanning
const EXCLUDE_PATTERNS = [
    'node_modules',
    'dist',
    '.git',
    'ObjectURLManager.ts', // The manager itself is allowed
    '.d.ts', // Type definitions
];

// Pattern to detect direct createObjectURL usage
const CREATE_OBJECT_URL_REGEX = /URL\.createObjectURL\s*\(/g;
const REVOKE_OBJECT_URL_REGEX = /URL\.revokeObjectURL\s*\(/g;

async function* walkDir(dir) {
    const entries = await readdir(dir, { withFileTypes: true });

    for (const entry of entries) {
        const fullPath = join(dir, entry.name);
        const relativePath = relative(ROOT, fullPath);

        // Skip excluded patterns
        if (EXCLUDE_PATTERNS.some(pattern => relativePath.includes(pattern))) {
            continue;
        }

        if (entry.isDirectory()) {
            yield* walkDir(fullPath);
        } else if (entry.name.endsWith('.ts') || entry.name.endsWith('.tsx')) {
            yield fullPath;
        }
    }
}

async function scanFile(filePath) {
    const content = await readFile(filePath, 'utf-8');
    const lines = content.split('\n');
    const violations = [];

    lines.forEach((line, index) => {
        const lineNum = index + 1;

        // Check for direct createObjectURL
        if (CREATE_OBJECT_URL_REGEX.test(line)) {
            CREATE_OBJECT_URL_REGEX.lastIndex = 0; // Reset regex state
            violations.push({
                file: relative(ROOT, filePath),
                line: lineNum,
                type: 'createObjectURL',
                content: line.trim(),
            });
        }

        // Check for direct revokeObjectURL
        if (REVOKE_OBJECT_URL_REGEX.test(line)) {
            REVOKE_OBJECT_URL_REGEX.lastIndex = 0;
            violations.push({
                file: relative(ROOT, filePath),
                line: lineNum,
                type: 'revokeObjectURL',
                content: line.trim(),
            });
        }
    });

    return violations;
}

async function main() {
    console.log('🔍 Scanning for direct URL.createObjectURL usage...\n');

    const allViolations = [];
    let filesScanned = 0;

    for await (const filePath of walkDir(ROOT)) {
        filesScanned++;
        const violations = await scanFile(filePath);
        allViolations.push(...violations);
    }

    console.log(`📁 Scanned ${filesScanned} files\n`);

    if (allViolations.length === 0) {
        console.log('✅ No direct URL.createObjectURL/revokeObjectURL usage found!');
        console.log('   All Object URLs are managed via ObjectURLManager.\n');
        process.exit(0);
    }

    console.log(`❌ Found ${allViolations.length} violation(s):\n`);

    // Group by file
    const byFile = {};
    for (const v of allViolations) {
        if (!byFile[v.file]) byFile[v.file] = [];
        byFile[v.file].push(v);
    }

    for (const [file, violations] of Object.entries(byFile)) {
        console.log(`📄 ${file}`);
        for (const v of violations) {
            console.log(`   L${v.line}: ${v.type}`);
            console.log(`       ${v.content.substring(0, 80)}${v.content.length > 80 ? '...' : ''}`);
        }
        console.log();
    }

    console.log('💡 Fix: Use ObjectURLManager.create() and ObjectURLManager.release() instead.');
    console.log('   Import: import { ObjectURLManager } from "@/utils/ObjectURLManager";\n');

    process.exit(1);
}

main().catch(err => {
    console.error('Script error:', err);
    process.exit(1);
});