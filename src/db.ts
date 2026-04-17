import mysql from "mysql2/promise";
import fs from "fs";
import path from "path";

const ENV_PATH = path.resolve(import.meta.dirname, "../.env");

export interface ClusterInfo {
  host: string;
  port: number;
  username: string;
  password: string;
}

export async function createZeroCluster(): Promise<ClusterInfo> {
  const res = await fetch("https://zero.tidbapi.com/v1beta1/instances", {
    method: "POST",
  });
  if (!res.ok) {
    throw new Error(`Failed to create TiDB Zero cluster: ${res.status} ${await res.text()}`);
  }
  const data = await res.json();
  const conn = data.instance.connection;
  const claimUrl: string | undefined = data.instance.claimInfo?.claimUrl;
  const info: ClusterInfo = {
    host: conn.host,
    port: conn.port,
    username: conn.username,
    password: conn.password,
  };
  // Save to .env for web app to reuse. claimUrl is not used by the web,
  // but is preserved so the user can claim the ephemeral cluster later.
  const lines = [
    `TIDB_HOST=${info.host}`,
    `TIDB_PORT=${info.port}`,
    `TIDB_USER=${info.username}`,
    `TIDB_PASSWORD=${info.password}`,
  ];
  if (claimUrl) lines.push(`TIDB_CLAIM_URL=${claimUrl}`);
  fs.writeFileSync(ENV_PATH, lines.join("\n") + "\n");
  console.log("Cluster info saved to .env");
  if (claimUrl) console.log(`Claim URL: ${claimUrl}`);
  return info;
}

export function loadClusterInfo(): ClusterInfo {
  const env = fs.readFileSync(ENV_PATH, "utf-8");
  const vars: Record<string, string> = {};
  for (const line of env.split("\n")) {
    const [k, ...rest] = line.split("=");
    if (k && rest.length) vars[k.trim()] = rest.join("=").trim();
  }
  return {
    host: vars.TIDB_HOST,
    port: parseInt(vars.TIDB_PORT, 10),
    username: vars.TIDB_USER,
    password: vars.TIDB_PASSWORD,
  };
}

export async function createConnection(info: ClusterInfo): Promise<mysql.Connection> {
  return mysql.createConnection({
    host: info.host,
    port: info.port,
    user: info.username,
    password: info.password,
    database: "test",
    ssl: { rejectUnauthorized: false },
  });
}

export function createPool(info: ClusterInfo): mysql.Pool {
  return mysql.createPool({
    host: info.host,
    port: info.port,
    user: info.username,
    password: info.password,
    database: "test",
    ssl: { rejectUnauthorized: false },
    connectionLimit: 10,
    enableKeepAlive: true,
    keepAliveInitialDelay: 10_000,
  });
}
