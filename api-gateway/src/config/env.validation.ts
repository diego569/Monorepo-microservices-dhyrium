type EnvRecord = Record<string, unknown>;

function readString(env: EnvRecord, key: string, fallback?: string): string {
  const raw = env[key];
  if (typeof raw === "string" && raw.trim().length > 0) {
    return raw.trim();
  }

  if (fallback !== undefined) {
    return fallback;
  }

  throw new Error(`Missing required environment variable: ${key}`);
}

function readNumber(env: EnvRecord, key: string, fallback: number): number {
  const raw = env[key];
  if (raw === undefined || raw === null || raw === "") {
    return fallback;
  }

  const value = Number(raw);
  if (!Number.isFinite(value) || value <= 0) {
    throw new Error(`Invalid positive numeric environment variable: ${key}`);
  }

  return value;
}

export type GatewayEnv = {
  PORT: number;
  LEGACY_BASE_URL: string;
  LEGACY_JWT_SECRET: string;
  LEGACY_USER_TIMEOUT_MS: number;
  ORGCORE_BASE_URL: string;
  MEETINGS_BASE_URL: string;
  GATEWAY_PROXY_TIMEOUT_MS: number;
  GATEWAY_SHARED_SECRET: string;
};

export function validateEnv(config: EnvRecord): GatewayEnv {
  return {
    PORT: readNumber(config, "PORT", 3001),
    LEGACY_BASE_URL: readString(config, "LEGACY_BASE_URL"),
    LEGACY_JWT_SECRET: readString(config, "LEGACY_JWT_SECRET"),
    LEGACY_USER_TIMEOUT_MS: readNumber(config, "LEGACY_USER_TIMEOUT_MS", 3500),
    ORGCORE_BASE_URL: readString(config, "ORGCORE_BASE_URL"),
    MEETINGS_BASE_URL: readString(config, "MEETINGS_BASE_URL"),
    GATEWAY_PROXY_TIMEOUT_MS: readNumber(config, "GATEWAY_PROXY_TIMEOUT_MS", 15000),
    GATEWAY_SHARED_SECRET: readString(config, "GATEWAY_SHARED_SECRET", ""),
  };
}
