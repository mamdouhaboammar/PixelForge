/**
 * PixelForge - Add Copyright Headers Script
 * 
 * Adds the OpenOps Studio copyright header to all source files.
 * Usage: npx tsx scripts/add-copyright.ts
 * 
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import { readdirSync, readFileSync, writeFileSync, statSync } from 'fs';
import { join, extname } from 'path';

const COPYRIGHT_HEADER = `/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

`;

const CSS_COPYRIGHT_HEADER = `/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

`;

// Extensions to process
const EXTENSIONS = ['.ts', '.tsx', '.js', '.jsx'];
const CSS_EXTENSIONS = ['.css'];

// Directories to skip
const SKIP_DIRS = ['node_modules', 'dist', '.git', '.github', '.gemini'];

// Patterns indicating third-party code (don't add header)
const THIRD_PARTY_INDICATORS = [
    'MIT License',
    'Apache License',
    'BSD License',
    'ISC License',
    'Copyright (c)',
    '@license',
];

function shouldSkipDir(dirName: string): boolean {
    return SKIP_DIRS.includes(dirName) || dirName.startsWith('.');
}

function hasExistingHeader(content: string): boolean {
    return content.includes('© OpenOps Studio');
}

function isThirdPartyCode(content: string): boolean {
    return THIRD_PARTY_INDICATORS.some(indicator =>
        content.substring(0, 500).includes(indicator)
    );
}

function addHeaderToFile(filePath: string, extension: string): boolean {
    const content = readFileSync(filePath, 'utf-8');

    // Skip if already has header
    if (hasExistingHeader(content)) {
        return false;
    }

    // Skip third-party code
    if (isThirdPartyCode(content)) {
        console.log(`Skipping third-party: ${filePath}`);
        return false;
    }

    const header = CSS_EXTENSIONS.includes(extension) ? CSS_COPYRIGHT_HEADER : COPYRIGHT_HEADER;

    // Handle shebang lines
    if (content.startsWith('#!')) {
        const firstNewline = content.indexOf('\n');
        const shebang = content.substring(0, firstNewline + 1);
        const rest = content.substring(firstNewline + 1);
        writeFileSync(filePath, shebang + header + rest);
    } else {
        writeFileSync(filePath, header + content);
    }

    return true;
}

function processDirectory(dirPath: string, stats: { processed: number; skipped: number }): void {
    const entries = readdirSync(dirPath);

    for (const entry of entries) {
        const fullPath = join(dirPath, entry);
        const stat = statSync(fullPath);

        if (stat.isDirectory()) {
            if (!shouldSkipDir(entry)) {
                processDirectory(fullPath, stats);
            }
        } else if (stat.isFile()) {
            const ext = extname(entry);
            if (EXTENSIONS.includes(ext) || CSS_EXTENSIONS.includes(ext)) {
                if (addHeaderToFile(fullPath, ext)) {
                    console.log(`Added header: ${fullPath}`);
                    stats.processed++;
                } else {
                    stats.skipped++;
                }
            }
        }
    }
}

function main(): void {
    console.log('\n=== PixelForge Copyright Header Script ===\n');

    const stats = { processed: 0, skipped: 0 };
    /* Fix: Explicitly cast process to any to avoid property 'cwd' error */
    const rootDir = (process as any).cwd();

    processDirectory(rootDir, stats);

    console.log('\n=== Summary ===');
    console.log(`Processed: ${stats.processed} files`);
    console.log(`Skipped: ${stats.skipped} files (already had header or third-party)`);
    console.log('\nDone!\n');
}

main();