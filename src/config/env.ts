import { config } from "dotenv";

let loaded = false;

type DotenvError = Error & { code?: string };

const isMissingEnvFileError = (err: unknown): boolean => {
  return (
    typeof err === "object" &&
    err !== null &&
    "code" in err &&
    (err as DotenvError).code === "ENOENT"
  );
};

/** Charge une seule fois le fichier .env (optionnel s'il est absent). */
export const loadEnv = (): void => {
  if (loaded) return;

  const result = config();

  if (result.error) {
    if (!isMissingEnvFileError(result.error)) {
      throw result.error;
    }
  }

  loaded = true;
};
