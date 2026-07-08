"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { login } from "@/lib/auth";
import Field from "@/components/ui/Field";

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const ok = login(username, password);
    if (!ok) {
      setError("Incorrect username or password.");
      return;
    }
    router.push("/dashboard");
  }

  return (
    <main className="max-w-[1180px] mx-auto px-8 py-16">
      <div className="font-mono text-xs uppercase tracking-[0.15em] text-stamp-red mb-3">
        MP office login
      </div>
      <h1 className="font-serif font-semibold text-[30px] mb-8">Sign in</h1>

      <form onSubmit={handleSubmit} className="max-w-[380px]">
        <Field label="Username" required>
          <input
            className="input"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="username"
          />
        </Field>
        <Field label="Password" required>
          <input
            type="password"
            className="input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
          />
        </Field>

        {error && <p className="text-sm text-stamp-red mb-4">{error}</p>}

        <button type="submit" className="btn btn-primary w-full">
          Sign in
        </button>

        <p className="mt-5 text-xs text-[#6a6a5f] font-mono">
          Demo credentials — username: <b>mp_office</b>, password:{" "}
          <b>constituency2026</b>. Replace with real auth before going live.
        </p>
      </form>
    </main>
  );
}
