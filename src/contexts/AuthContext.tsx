/* eslint-disable react-refresh/only-export-components -- hook colocated with provider */
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { login as loginRequest } from "../api/auth";
import { getLoginToken } from "../types/auth";
import { clearStoredToken, getStoredToken, saveToken } from "../lib/storage";

interface AuthContextValue {
  token: string | null;
  login: (username: string, password: string, remember: boolean) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }): JSX.Element {
  const [token, setToken] = useState<string | null>(() => getStoredToken());

  const login = useCallback(
    async (username: string, password: string, remember: boolean) => {
      const trimmedUser = username.trim();
      const trimmedPass = password.trim();
      const res = await loginRequest({
        username: trimmedUser,
        password: trimmedPass,
      });
      const authToken = getLoginToken(res);
      if (!authToken) {
        throw new Error("Сервер не вернул токен авторизации");
      }
      saveToken(authToken, remember);
      setToken(authToken);
    },
    []
  );

  const logout = useCallback(() => {
    clearStoredToken();
    setToken(null);
  }, []);

  const value = useMemo(
    () => ({ token, login, logout }),
    [token, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}
