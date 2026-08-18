"use client";

import { useState } from "react";

interface User {
  id: string;
  username: string;
  displayName: string;
  email: string;
}

interface AuthScreenProps {
  onAuth: (user: User) => void;
}

export default function AuthScreen({ onAuth }: AuthScreenProps) {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/signup";
      const body =
        mode === "login"
          ? { username, password }
          : { username, email, password, displayName };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Something went wrong");
        return;
      }

      onAuth(data.user);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-10 left-0 w-full animate-pigeon-fly opacity-20 animate-sway">
          <span className="text-4xl">🐦</span>
        </div>
        <div
          className="absolute top-32 left-0 w-full opacity-10 animate-sway"
          style={{ animation: "pigeonFly 12s linear infinite 3s, sway 12s ease-in-out infinite 3s" }}
        >
          <span className="text-3xl">🕊️</span>
        </div>
      </div>

      {/* Hero section */}
      <div className="text-center mb-8 animate-fade-in relative z-10">
        <div className="relative inline-block mb-4">
          <img
            src="/images/pigeon-hero.png"
            alt="Carrier Pigeon"
            className="w-48 h-48 object-cover rounded-full border-4 border-feather shadow-xl"
          />
          <div className="absolute -bottom-2 -right-2 text-4xl animate-float animate-paper-flutter" style={{ animation: "float 3s ease-in-out infinite, paperFlutter 4s ease-in-out infinite" }}>✉️</div>
        </div>
        <h1 className="text-4xl md:text-5xl font-bold text-ink mb-2">
          Pigeon<span className="text-seal">Post</span>
        </h1>
        <p className="text-ink-light text-lg max-w-md mx-auto">
          Send messages carried by virtual pigeons across the Philippines.
          The farther apart, the longer the delivery! 🐦
        </p>
      </div>

      {/* Auth form */}
      <div className="w-full max-w-md relative z-10 animate-fade-in" style={{ animationDelay: "0.3s" }}>
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-parchment-dark p-8">
          {/* Mode toggle */}
          <div className="flex mb-6 bg-parchment rounded-xl p-1">
            <button
              onClick={() => { setMode("login"); setError(""); }}
              className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                mode === "login"
                  ? "bg-white text-seal shadow-sm"
                  : "text-ink-light hover:text-ink"
              }`}
            >
              🔑 Log In
            </button>
            <button
              onClick={() => { setMode("signup"); setError(""); }}
              className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                mode === "signup"
                  ? "bg-white text-seal shadow-sm"
                  : "text-ink-light hover:text-ink"
              }`}
            >
              🐦 Sign Up
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "signup" && (
              <div>
                <label className="block text-sm font-medium text-ink-light mb-1">
                  Display Name
                </label>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Juan dela Cruz"
                  className="w-full px-4 py-3 rounded-xl border border-parchment-dark bg-parchment-light
                    focus:outline-none focus:ring-2 focus:ring-feather focus:border-transparent
                    text-ink placeholder-pigeon-light transition-all"
                  required
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-ink-light mb-1">
                Username
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="juanpigeon"
                className="w-full px-4 py-3 rounded-xl border border-parchment-dark bg-parchment-light
                  focus:outline-none focus:ring-2 focus:ring-feather focus:border-transparent
                  text-ink placeholder-pigeon-light transition-all"
                required
              />
            </div>

            {mode === "signup" && (
              <div>
                <label className="block text-sm font-medium text-ink-light mb-1">
                  Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="juan@pigeonpost.ph"
                  className="w-full px-4 py-3 rounded-xl border border-parchment-dark bg-parchment-light
                    focus:outline-none focus:ring-2 focus:ring-feather focus:border-transparent
                    text-ink placeholder-pigeon-light transition-all"
                  required
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-ink-light mb-1">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-3 rounded-xl border border-parchment-dark bg-parchment-light
                  focus:outline-none focus:ring-2 focus:ring-feather focus:border-transparent
                  text-ink placeholder-pigeon-light transition-all"
                required
              />
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
                ⚠️ {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-seal hover:bg-seal-light text-white font-bold rounded-xl
                transition-all transform hover:scale-[1.02] active:scale-[0.98] transition-pigeon
                disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="animate-spin">🕊️</span> Processing...
                </span>
              ) : mode === "login" ? (
                "🔓 Log In"
              ) : (
                "🐦 Create Account"
              )}
            </button>
          </form>

          {/* Pigeon facts */}
          <div className="mt-6 p-4 bg-parchment/50 rounded-xl">
            <p className="text-xs text-ink-light text-center italic">
              📜 Did you know? Carrier pigeons can fly at speeds up to 96 km/h
              and carry messages up to 30 grams!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
