export type ServerConfig = {
  port: number;
  host?: string;
};

const DEFAULT_PORT = 3000;

export const readServerConfig = (): ServerConfig => {
  const rawPort = process.env.PORT;

  let port = DEFAULT_PORT;

  if (rawPort !== undefined && rawPort.trim().length > 0) {
    const normalized = rawPort.trim();
    const parsed = Number.parseInt(normalized, 10);

    if (!Number.isFinite(parsed) || parsed < 1 || parsed > 65535) {
      throw new Error(`Invalid PORT: ${rawPort}`);
    }

    port = parsed;
  }

  const rawHost = process.env.HOST;
  const host = rawHost === undefined ? undefined : rawHost.trim();

  if (host !== undefined && host.length === 0) {
    return { port };
  }

  return host === undefined ? { port } : { port, host };
};
