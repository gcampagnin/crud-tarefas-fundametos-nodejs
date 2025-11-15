import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { parse } from 'csv-parse';

const DEFAULT_CSV_FILENAME = 'tasks.csv';
const API_BASE_URL = process.env.API_URL ?? 'http://localhost:3333';
const TASKS_ENDPOINT = new URL('/tasks', API_BASE_URL).toString();

interface CsvRecord {
  title?: string;
  description?: string;
  [key: string]: string | undefined;
}

function resolveCsvPath(cliPath?: string): string {
  const targetPath = cliPath ?? DEFAULT_CSV_FILENAME;
  return path.isAbsolute(targetPath) ? targetPath : path.resolve(process.cwd(), targetPath);
}

interface ImportResult {
  imported: number;
  failed: number;
}

async function importTasksFromCsv(filePath: string): Promise<ImportResult> {
  const parser = fs
    .createReadStream(filePath)
    .pipe(
      parse({
        columns: true,
        skip_empty_lines: true,
        trim: true,
      })
    );

  let imported = 0;
  let failed = 0;

  try {
    for await (const record of parser as AsyncIterable<CsvRecord>) {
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
          console.error(
            `Failed to import "${title}": ${response.status} ${response.statusText} - ${message}`
          );
          continue;
        }

        imported += 1;
        console.log(`Imported task "${title}".`);
      } catch (error) {
        failed += 1;
        console.error(`Request failed for task "${title}":`, error);
      }
    }
  } catch (error) {
    console.error('Failed to parse CSV file:', error);
    throw error;
  }

  console.log(`Finished import. Success: ${imported}, Failed: ${failed}`);
  return { imported, failed };
}

async function main(): Promise<void> {
  const cliPath = process.argv[2];
  const filePath = resolveCsvPath(cliPath);

  console.log(`Importing tasks from ${filePath} to ${TASKS_ENDPOINT}`);

  try {
    const { failed } = await importTasksFromCsv(filePath);

    if (failed > 0) {
      process.exitCode = 1;
    }
  } catch (error) {
    process.exitCode = 1;
  }
}

await main();
