"use client";

import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { validateLogin } from "@/lib/validation";
import { users } from "@/lib/mock-data";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);

    const v = validateLogin({ email, password });
    if (!v.ok) {
      setFieldErrors(v.errors);
      return;
    }
    setFieldErrors({});
    setLoading(true);
    const result = await signIn("credentials", {
      email: v.value.email,
      password: v.value.password,
      redirect: false,
    });
    setLoading(false);
    if (!result || result.error) {
      setFormError("Invalid email or password");
      return;
    }
    router.push("/timesheets");
    router.refresh();
  }

  return (
    <div className="flex-1 flex flex-col">
      <header className="px-4 sm:px-8 py-5 text-sm text-gray-500">Login</header>
      <main className="flex-1 grid grid-cols-1 lg:grid-cols-2">
        <section className="flex items-center justify-center bg-white px-6 sm:px-8 py-12 sm:py-16">
          <div className="w-full max-w-sm">
            <h1 className="text-2xl font-bold mb-8">Welcome back</h1>
            <form onSubmit={onSubmit} noValidate className="space-y-5">
              <Field
                id="email"
                label="Email"
                type="email"
                value={email}
                onChange={setEmail}
                placeholder="name@example.com"
                error={fieldErrors.email}
                autoComplete="email"
              />
              <Field
                id="password"
                label="Password"
                type="password"
                value={password}
                onChange={setPassword}
                error={fieldErrors.password}
                autoComplete="current-password"
              />
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="h-4 w-4 rounded border-gray-300"
                />
                Remember me
              </label>
              {formError && (
                <p role="alert" className="text-sm text-red-600">
                  {formError}
                </p>
              )}
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-md bg-primary py-2.5 text-sm font-medium text-white hover:bg-primary-hover disabled:opacity-60"
              >
                {loading ? "Signing in…" : "Sign in"}
              </button>
              <p className="text-xs text-gray-500 pt-2">
                Try{" "}
                <code className="bg-gray-100 rounded px-1">
                  {users[0].email}
                </code>{" "}
                /{" "}
                <code className="bg-gray-100 rounded px-1">
                  {users[0].password}
                </code>
              </p>
            </form>
          </div>
        </section>
        <section className="hidden lg:flex flex-col justify-center bg-primary px-16 py-16 text-white">
          <h2 className="text-4xl font-bold mb-6">Timesheet Management</h2>
        </section>
      </main>
    </div>
  );
}

function Field({
  id,
  label,
  type,
  value,
  onChange,
  placeholder,
  error,
  autoComplete,
}: {
  id: string;
  label: string;
  type: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  error?: string;
  autoComplete?: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium mb-1.5">
        {label}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoComplete={autoComplete}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`w-full rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-1 ${
          error
            ? "border-red-400 focus:border-red-500 focus:ring-red-500"
            : "border-gray-300 focus:border-primary focus:ring-primary"
        }`}
      />
      {error && (
        <p id={`${id}-error`} className="mt-1 text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
