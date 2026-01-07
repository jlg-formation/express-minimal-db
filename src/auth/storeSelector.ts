import { readStorageMode } from "../config/storageMode.js";

// RAM implementations
import {
  createUserAccount as createUserAccountRAM,
  getUserAccountByEmail as getUserAccountByEmailRAM,
  getUserAccountById as getUserAccountByIdRAM,
  verifyPassword as verifyPasswordRAM,
} from "./userStore.js";
import {
  createSession as createSessionRAM,
  getSession as getSessionRAM,
  deleteSession as deleteSessionRAM,
} from "./sessionStore.js";

// MariaDB implementations
import {
  createUserAccount as createUserAccountDB,
  getUserAccountByEmail as getUserAccountByEmailDB,
  getUserAccountById as getUserAccountByIdDB,
  verifyPassword as verifyPasswordDB,
} from "./userStore.db.js";
import {
  createSession as createSessionDB,
  getSession as getSessionDB,
  deleteSession as deleteSessionDB,
} from "./sessionStore.db.js";

const mode = readStorageMode();
const useDb = mode === "MARIADB";

export const createUserAccount = useDb
  ? createUserAccountDB
  : createUserAccountRAM;

export const getUserAccountByEmail = (email: string) =>
  useDb
    ? getUserAccountByEmailDB(email)
    : Promise.resolve(getUserAccountByEmailRAM(email));

export const getUserAccountById = (id: string) =>
  useDb ? getUserAccountByIdDB(id) : Promise.resolve(getUserAccountByIdRAM(id));

export const verifyPassword = useDb ? verifyPasswordDB : verifyPasswordRAM;

export const createSession = useDb ? createSessionDB : createSessionRAM;

export const getSession = (sessionId: string) =>
  useDb ? getSessionDB(sessionId) : Promise.resolve(getSessionRAM(sessionId));

export const deleteSession = (sessionId: string) =>
  useDb
    ? deleteSessionDB(sessionId)
    : Promise.resolve(deleteSessionRAM(sessionId));
