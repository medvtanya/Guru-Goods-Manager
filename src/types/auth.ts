export interface LoginRequest {
  username: string;
  password: string;
}

/** Ответ DummyJSON: в актуальной версии приходит `accessToken`, раньше мог быть `token`. */
export interface LoginSuccessResponse {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  gender: string;
  image: string;
  accessToken?: string;
  token?: string;
  refreshToken?: string;
}

export function getLoginToken(res: LoginSuccessResponse): string | null {
  const t = res.accessToken ?? res.token;
  return typeof t === "string" && t.length > 0 ? t : null;
}

export interface LoginErrorResponse {
  message: string;
}
