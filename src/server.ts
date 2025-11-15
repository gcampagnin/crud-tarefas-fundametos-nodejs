import http from 'node:http';
import process from 'node:process';
import { Database } from './database.js';
import { matchRoute, registerRoutes } from './routes.js';
import { InvalidJsonError, json } from './utils/json.js';

const database = new Database();
await database.init();
const routes = registerRoutes(database);

const server = http.createServer(async (req, res) => {
  const { method, url } = req;

  if (!method || !url) {
    res
      .writeHead(400, { 'Content-Type': 'application/json' })
      .end(JSON.stringify({ message: 'Invalid request.' }));
    return;
  }

  try {
    await json(req);
  } catch (error) {
    if (error instanceof InvalidJsonError) {
      res
        .writeHead(400, { 'Content-Type': 'application/json' })
        .end(JSON.stringify({ message: error.message }));
      return;
    }

    console.error(error);
    res
      .writeHead(500, { 'Content-Type': 'application/json' })
      .end(JSON.stringify({ message: 'Could not parse request body.' }));
    return;
  }

  const matchedRoute = matchRoute(routes, method, url);

  if (!matchedRoute) {
    res
      .writeHead(404, { 'Content-Type': 'application/json' })
      .end(JSON.stringify({ message: 'Route not found.' }));
    return;
  }

  try {
    await matchedRoute.route.handler(req, res, matchedRoute.params);
  } catch (error) {
    console.error(error);
    res
      .writeHead(500, { 'Content-Type': 'application/json' })
      .end(JSON.stringify({ message: 'Internal server error.' }));
  }
});

const PORT = Number(process.env.PORT ?? 3333);
const HOST = process.env.HOST ?? '0.0.0.0';

server.listen(PORT, HOST, () => {
  console.log(`🚀 Server running on http://${HOST}:${PORT}`);
});
