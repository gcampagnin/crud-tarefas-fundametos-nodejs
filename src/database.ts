import { randomUUID } from 'node:crypto';
import { promises as fs } from 'node:fs';
import type { Task, TaskFilters } from './types/task.js';

interface TaskPayload {
  title: string;
  description: string;
}

export class Database {
  private tasks: Task[] = [];
  private readonly databasePath: URL;

  constructor(databasePath: URL = new URL('../db.json', import.meta.url)) {
    this.databasePath = databasePath;
  }

  async init(): Promise<void> {
    await this.load();
  }

  async all(filters?: TaskFilters): Promise<Task[]> {
    if (!filters || (Object.keys(filters).length === 0)) {
      return [...this.tasks];
    }

    return this.tasks.filter((task) => {
      return Object.entries(filters).every(([key, value]) => {
        if (!value) {
          return true;
        }

        const normalizedFilter = value.toLowerCase();

        if (key === 'title') {
          return task.title.toLowerCase().includes(normalizedFilter);
        }

        if (key === 'description') {
          return task.description.toLowerCase().includes(normalizedFilter);
        }

        return true;
      });
    });
  }

  async create(payload: TaskPayload): Promise<Task> {
    const timestamp = new Date().toISOString();
    const task: Task = {
      id: randomUUID(),
      title: payload.title,
      description: payload.description,
      completed_at: null,
      created_at: timestamp,
      updated_at: timestamp,
    };

    this.tasks.push(task);
    await this.persist();

    return task;
  }

  async update(id: string, payload: Partial<TaskPayload>): Promise<Task | null> {
    const taskIndex = this.tasks.findIndex((task) => task.id === id);

    if (taskIndex < 0) {
      return null;
    }

    const task = this.tasks[taskIndex];

    if (!task) {
      return null;
    }

    if (typeof payload.title === 'string') {
      task.title = payload.title;
    }

    if (typeof payload.description === 'string') {
      task.description = payload.description;
    }

    task.updated_at = new Date().toISOString();
    this.tasks[taskIndex] = task;

    await this.persist();
    return task;
  }

  async delete(id: string): Promise<boolean> {
    const taskIndex = this.tasks.findIndex((task) => task.id === id);

    if (taskIndex < 0) {
      return false;
    }

    this.tasks.splice(taskIndex, 1);
    await this.persist();
    return true;
  }

  async toggleCompletion(id: string): Promise<Task | null> {
    const task = this.tasks.find((currentTask) => currentTask.id === id);

    if (!task) {
      return null;
    }

    task.completed_at = task.completed_at ? null : new Date().toISOString();
    task.updated_at = new Date().toISOString();

    await this.persist();
    return task;
  }

  private async load(): Promise<void> {
    try {
      const data = await fs.readFile(this.databasePath, 'utf-8');
      const parsed = JSON.parse(data) as { tasks?: Task[] };
      this.tasks = parsed.tasks ?? [];
    } catch (error) {
      const castedError = error as NodeJS.ErrnoException;
      if (castedError.code === 'ENOENT') {
        await this.persist();
        return;
      }

      throw error;
    }
  }

  private async persist(): Promise<void> {
    await fs.writeFile(
      this.databasePath,
      JSON.stringify({ tasks: this.tasks }, null, 2),
      'utf-8'
    );
  }
}
