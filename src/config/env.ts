import { config } from "dotenv";

let loaded = false;

/** Charge une seule fois le fichier .env (optionnel s'il est absent). */
export const loadEnv = (): void => {
  if (loaded) return;

  const result = config();

  if (result.error) {
    throw result.error;
  }

  loaded = true;
};
