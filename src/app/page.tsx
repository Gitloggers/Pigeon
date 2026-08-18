"use client";

import { useState, useEffect } from "react";
import AuthScreen from "@/components/AuthScreen";
import AppShell from "@/components/AppShell";

interface User {
  id: string;
  username: string;
  displayName: string;
  email: string;
  latitude?: number | null;
  longitude?: number | null;
  locationName?: string | null;
  avatarColor?: string | null;
}

export default function Home() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((data) => {
        if (data.user) setUser(data.user);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-parchment">
        <div className="text-center animate-fade-in">
          <div className="text-6xl mb-4 animate-fly">🕊️</div>
          <h1 className="text-2xl font-bold text-ink">PigeonPost</h1>
          <p className="text-ink-light mt-2">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <AuthScreen onAuth={(u) => setUser(u)} />;
  }

  return <AppShell user={user} onUserUpdate={setUser} onLogout={() => setUser(null)} />;
}
