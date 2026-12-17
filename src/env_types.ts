export interface AppEnv {
  GEMINI_API_KEY?: string;
  CREATOR_HMAC_SECRET?: string;
  RAINY_ADMIN_PASSCODE?: string;
  HYDROGEN_MODEL?: string;
  HYDROGEN_MODELS?: string;
  NEON_MODEL?: string;
  FALLBACK_MODEL?: string;
  MINIGAME_MODEL?: string;
  WORLD_STATE_PATH?: string;
}

function sanitizeSecretApiKey(raw?: string | null): string {
  const trimmed = (raw ?? "").trim();
  if (!trimmed) return "";
  if (
    trimmed === "MY_GEMINI_API_KEY" ||
    trimmed === "YOUR_GEMINI_API_KEY" ||
    trimmed.startsWith("TODO") ||
    trimmed.startsWith("PLACEHOLDER")
  ) {
    return "";
  }
  return trimmed;
}

export function resolveRuntimeEnv(source: AppEnv = process.env): AppEnv {
  const resolvedApiKey = sanitizeSecretApiKey(source.GEMINI_API_KEY);

  return {
    GEMINI_API_KEY: resolvedApiKey || undefined,
    CREATOR_HMAC_SECRET: source.CREATOR_HMAC_SECRET?.trim() || undefined,
    RAINY_ADMIN_PASSCODE: source.RAINY_ADMIN_PASSCODE?.trim() || undefined,
    HYDROGEN_MODEL: source.HYDROGEN_MODEL?.trim() || "gemini-4-hydrogen",
    HYDROGEN_MODELS: source.HYDROGEN_MODELS?.trim() || undefined,
    NEON_MODEL: source.NEON_MODEL?.trim() || "gemini-4-neon",
    FALLBACK_MODEL: source.FALLBACK_MODEL?.trim() || "gemini-3.8-flash",
    MINIGAME_MODEL: source.MINIGAME_MODEL?.trim() || undefined,
    WORLD_STATE_PATH: source.WORLD_STATE_PATH?.trim() || undefined,
  };
}
