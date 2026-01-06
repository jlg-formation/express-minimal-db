export interface User {
  id: string;
  displayName: string;
  email: string;
  isAdmin?: boolean;
  level: number;
  birthday: string;
}
