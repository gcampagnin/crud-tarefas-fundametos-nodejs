import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { parse } from 'csv-parse';
const DEFAULT_CSV_PATH = fileURLToPath(new URL('../examples/tasks.csv', import.meta.url));
const API_BASE_URL = process.env.API_URL ?? 'http://localhost:3333';
const TASKS_ENDPOINT = new URL('/tasks', API_BASE_URL).toString();
function resolveCsvPath(cliPath) {
    if (!cliPath) {
        return DEFAULT_CSV_PATH;
    }
    return path.isAbsolute(cliPath) ? cliPath : path.resolve(process.cwd(), cliPath);
}
async function importTasksFromCsv(filePath) {
    const parser = fs
        .createReadStream(filePath)
        .pipe(parse({
        columns: true,
        skip_empty_lines: true,
        trim: true,
    }));
    let imported = 0;
    let failed = 0;
    try {
        for await (const record of parser) {
            const title = record.title?.trim();
            const description = record.description?.trim();
            if (!title || !description) {
                console.warn('Skipping row due to missing title or description.', record);
                continue;
            }
            try {
                const response = await fetch(TASKS_ENDPOINT, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ title, description }),
                });
                if (!response.ok) {
                    failed += 1;
                    const message = await response.text();
                    console.error(`Failed to import "${title}": ${response.status} ${response.statusText} - ${message}`);
                    continue;
                }
                imported += 1;
                console.log(`Imported task "${title}".`);
            }
            catch (error) {
                failed += 1;
                console.error(`Request failed for task "${title}":`, error);
            }
        }
    }
    catch (error) {
        console.error('Failed to parse CSV file:', error);
        throw error;
    }
    console.log(`Finished import. Success: ${imported}, Failed: ${failed}`);
}
async function main() {
    const cliPath = process.argv[2];
    const filePath = resolveCsvPath(cliPath);
    console.log(`Importing tasks from ${filePath} to ${TASKS_ENDPOINT}`);
    try {
        await importTasksFromCsv(filePath);
    }
    catch (error) {
        process.exitCode = 1;
    }
}
await main();
//# sourceMappingURL=import-csv.js.map