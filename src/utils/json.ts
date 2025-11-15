import { IncomingMessage } from 'node:http';

export class InvalidJsonError extends Error {
  constructor(message = 'Invalid JSON payload.') {
    super(message);
    this.name = 'InvalidJsonError';
  }
}

export async function json(req: IncomingMessage): Promise<void> {
  const buffers: Uint8Array[] = [];

  for await (const chunk of req) {
    buffers.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  }

  if (buffers.length === 0) {
    req.body = null;
    return;
  }

  const data = Buffer.concat(buffers).toString();

  if (!data) {
    req.body = null;
    return;
  }

  try {
    req.body = JSON.parse(data);
  } catch {
    throw new InvalidJsonError();
  }
}
