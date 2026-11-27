import "server-only";
import Typesense from "typesense";

export function isTypesenseConfigured(): boolean {
  return Boolean(process.env.TYPESENSE_HOST && process.env.TYPESENSE_ADMIN_KEY);
}

export function getTypesenseClient() {
  const host = process.env.TYPESENSE_HOST;
  const apiKey = process.env.TYPESENSE_ADMIN_KEY;
  if (!host || !apiKey) return null;

  return new Typesense.Client({
    nodes: [
      {
        host,
        port: Number(process.env.TYPESENSE_PORT ?? 443),
        protocol: (process.env.TYPESENSE_PROTOCOL as "http" | "https") ?? "https",
      },
    ],
    apiKey,
    connectionTimeoutSeconds: 3,
  });
}
