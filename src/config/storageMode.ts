export type StorageMode = "RAM" | "MARIADB";

const DEFAULT_STORAGE_MODE: StorageMode = "RAM";

export const readStorageMode = (): StorageMode => {
  const raw = process.env.STORAGE_MODE;

  if (raw === undefined || raw.trim().length === 0) {
    return DEFAULT_STORAGE_MODE;
  }

  const normalized = raw.trim().toUpperCase();

  if (normalized === "RAM") return "RAM";
  if (normalized === "MARIADB") return "MARIADB";

  throw new Error(
    `Invalid STORAGE_MODE: ${raw}. Allowed values: RAM | MARIADB.`
  );
};
