import type { IncomingMessage, ServerResponse } from 'node:http';
import { Database } from './database.js';
import { buildRoutePath } from './utils/build-route-path.js';
import type { QueryParams } from './utils/extract-query-params.js';
import { extractQueryParams } from './utils/extract-query-params.js';
import type { TaskFilters } from './types/task.js';

interface RouteContext {
  params: Record<string, string>;
  query: QueryParams;
}

type RouteHandler = (
  request: IncomingMessage,
  response: ServerResponse,
  context: RouteContext
) => Promise<void> | void;

interface RouteDefinition {
  method: IncomingMessage['method'];
  path: RegExp;
  handler: RouteHandler;
}

interface BodyPayload {
  title?: string;
  description?: string;
}

function sendJson(response: ServerResponse, statusCode: number, payload?: unknown): void {
  if (payload === undefined) {
    response.writeHead(statusCode).end();
    return;
  }

  response.writeHead(statusCode, { 'Content-Type': 'application/json' });
  response.end(JSON.stringify(payload));
}

function sanitizeText(value?: string): string | undefined {
  if (typeof value !== 'string') {
    return undefined;
  }

  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

export function registerRoutes(database: Database): RouteDefinition[] {
  return [
    {
      method: 'GET',
      path: buildRoutePath('/tasks'),
      handler: async (_req, res, { query }) => {
        const filters: TaskFilters = {};

        if (query.title) {
          filters.title = query.title;
        }

        if (query.description) {
          filters.description = query.description;
        }

        const tasks = await database.all(filters);
        sendJson(res, 200, tasks);
      },
    },
    {
      method: 'POST',
      path: buildRoutePath('/tasks'),
      handler: async (req, res) => {
        const { title, description } = (req.body ?? {}) as BodyPayload;

        const sanitizedTitle = sanitizeText(title);
        const sanitizedDescription = sanitizeText(description);

        if (!sanitizedTitle || !sanitizedDescription) {
          sendJson(res, 400, {
            message: 'title and description are required.',
          });
          return;
        }

        const task = await database.create({
          title: sanitizedTitle,
          description: sanitizedDescription,
        });

        sendJson(res, 201, task);
      },
    },
    {
      method: 'PUT',
      path: buildRoutePath('/tasks/:id'),
      handler: async (req, res, { params }) => {
        const { id } = params;

        if (!id) {
          sendJson(res, 400, { message: 'Task id is required.' });
          return;
        }

        const { title, description } = (req.body ?? {}) as BodyPayload;
        const sanitizedTitle = sanitizeText(title);
        const sanitizedDescription = sanitizeText(description);

        if (!sanitizedTitle && !sanitizedDescription) {
          sendJson(res, 400, {
            message: 'Provide at least one field to update (title or description).',
          });
          return;
        }

        const updatedTask = await database.update(id, {
          ...(sanitizedTitle ? { title: sanitizedTitle } : {}),
          ...(sanitizedDescription ? { description: sanitizedDescription } : {}),
        });

        if (!updatedTask) {
          sendJson(res, 404, { message: 'Task not found.' });
          return;
        }

        sendJson(res, 200, updatedTask);
      },
    },
    {
      method: 'DELETE',
      path: buildRoutePath('/tasks/:id'),
      handler: async (_req, res, { params }) => {
        const { id } = params;

        if (!id) {
          sendJson(res, 400, { message: 'Task id is required.' });
          return;
        }

        const wasDeleted = await database.delete(id);

        if (!wasDeleted) {
          sendJson(res, 404, { message: 'Task not found.' });
          return;
        }

        sendJson(res, 204);
      },
    },
    {
      method: 'PATCH',
      path: buildRoutePath('/tasks/:id/complete'),
      handler: async (_req, res, { params }) => {
        const { id } = params;

        if (!id) {
          sendJson(res, 400, { message: 'Task id is required.' });
          return;
        }

        const task = await database.toggleCompletion(id);

        if (!task) {
          sendJson(res, 404, { message: 'Task not found.' });
          return;
        }

        sendJson(res, 200, task);
      },
    },
  ];
}

export function matchRoute(
  routes: RouteDefinition[],
  method: IncomingMessage['method'],
  url: string
): { route: RouteDefinition; params: RouteContext } | null {
  const route = routes.find((currentRoute) => {
    return currentRoute.method === method && currentRoute.path.test(url);
  });

  if (!route) {
    return null;
  }

  const routeParams = url.match(route.path);
  const { query, ...params } = (routeParams?.groups ?? { query: '' }) as Record<string, string>;
  const queryParams = extractQueryParams(query ?? '');

  return {
    route,
    params: {
      params,
      query: queryParams,
    },
  };
}
