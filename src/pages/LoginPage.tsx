import { Eye, EyeOff, Mail, X } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Logo } from "../components/Logo";
import { useAuth } from "../contexts/AuthContext";

export function LoginPage(): JSX.Element {
  const { login, token } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (token) {
      navigate("/products", { replace: true });
    }
  }, [token, navigate]);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{
    email?: string;
    password?: string;
  }>({});

  const validate = (): boolean => {
    const next: { email?: string; password?: string } = {};
    if (!email.trim()) next.email = "Обязательное поле";
    if (!password.trim()) next.password = "Обязательное поле";
    setFieldErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: FormEvent): Promise<void> => {
    e.preventDefault();
    setApiError(null);
    if (!validate()) return;
    setLoading(true);
    try {
      await login(email.trim(), password, remember);
      /* Переход после обновления token в контексте — см. useEffect ниже (избегаем гонки с RequireAuth). */
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Ошибка входа";
      setApiError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-logo">
          <Logo />
        </div>
        <h1>Добро пожаловать!</h1>
        <p className="login-sub">Пожалуйста, авторизируйтесь</p>
        {apiError ? (
          <div className="form-api-error" role="alert">
            {apiError}
          </div>
        ) : null}
        <form onSubmit={(e) => void handleSubmit(e)} noValidate>
          <div className="field-group">
            <label className="field-label" htmlFor="login-email">
              Почта
            </label>
            <div className="field-wrap">
              <span className="field-icon">
                <Mail size={18} strokeWidth={1.8} />
              </span>
              <input
                id="login-email"
                name="username"
                type="text"
                autoComplete="username"
                placeholder="emilys"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-invalid={Boolean(fieldErrors.email)}
                aria-describedby={fieldErrors.email ? "err-email" : undefined}
              />
              {email ? (
                <button
                  type="button"
                  className="field-clear"
                  onClick={() => setEmail("")}
                  aria-label="Очистить"
                >
                  <X size={18} />
                </button>
              ) : null}
            </div>
            {fieldErrors.email ? (
              <p id="err-email" className="field-error">
                {fieldErrors.email}
              </p>
            ) : null}
          </div>
          <div className="field-group">
            <label className="field-label" htmlFor="login-password">
              Пароль
            </label>
            <div className="field-wrap">
              <span className="field-icon" style={{ left: 14 }}>
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                >
                  <rect x="5" y="11" width="14" height="10" rx="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
              </span>
              <input
                id="login-password"
                type={showPass ? "text" : "password"}
                autoComplete="current-password"
                placeholder="••••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{ paddingRight: 44 }}
                aria-invalid={Boolean(fieldErrors.password)}
                aria-describedby={
                  fieldErrors.password ? "err-password" : undefined
                }
              />
              <button
                type="button"
                className="field-toggle"
                onClick={() => setShowPass((v) => !v)}
                aria-label={showPass ? "Скрыть пароль" : "Показать пароль"}
              >
                {showPass ? (
                  <EyeOff size={18} strokeWidth={1.8} />
                ) : (
                  <Eye size={18} strokeWidth={1.8} />
                )}
              </button>
            </div>
            {fieldErrors.password ? (
              <p id="err-password" className="field-error">
                {fieldErrors.password}
              </p>
            ) : null}
          </div>
          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
            />
            Запомнить данные
          </label>
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? "Вход…" : "Войти"}
          </button>
        </form>
        <p className="login-divider">или</p>
        <p className="login-footer">
          Нет аккаунта? <span className="stub-link">Создать</span>
        </p>
      </div>
    </div>
  );
}
