"use client";

import { useState, useEffect, useRef } from "react";

interface SearchUser {
  id: string;
  username: string;
  displayName: string;
  latitude: number | null;
  longitude: number | null;
  locationName: string | null;
  avatarColor: string | null;
}

interface UserSearchProps {
  onSelect: (userId: string) => void;
}

export default function UserSearch({ onSelect }: UserSearchProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchUser[]>([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (query.length < 2) {
      setResults([]);
      return;
    }

    debounceRef.current = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/users/search?q=${encodeURIComponent(query)}`);
        const data = await res.json();
        setResults(data.users || []);
      } catch {
        // ignore
      } finally {
        setLoading(false);
      }
    }, 300);
  }, [query]);

  return (
    <div>
      <div className="relative">
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="🔍 Search by username..."
          className="w-full px-4 py-2.5 rounded-xl border border-parchment-dark bg-parchment-light
            focus:outline-none focus:ring-2 focus:ring-feather text-sm"
        />
        {loading && (
          <span className="absolute right-3 top-3 animate-spin text-sm">🌀</span>
        )}
      </div>

      {results.length > 0 && (
        <div className="mt-2 bg-white rounded-xl border border-parchment-dark shadow-lg overflow-hidden max-h-60 overflow-y-auto">
          {results.map((u) => (
            <button
              key={u.id}
              onClick={() => onSelect(u.id)}
               className="w-full p-3 flex items-center gap-3 hover:bg-parchment transition-colors text-left border-b border-parchment/30 last:border-0 hover-lift"
            >
              <div
                className="w-9 h-9 rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0"
                style={{ backgroundColor: u.avatarColor || "#8B6914" }}
              >
                {u.displayName.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="font-medium text-ink text-sm">{u.displayName}</p>
                <p className="text-xs text-ink-light">@{u.username}</p>
                {u.locationName && (
                  <p className="text-xs text-pigeon-light">📍 {u.locationName}</p>
                )}
                {!u.latitude && (
                  <p className="text-xs text-red-400">⚠️ No location set</p>
                )}
              </div>
            </button>
          ))}
        </div>
      )}

      {query.length >= 2 && results.length === 0 && !loading && (
        <p className="mt-2 text-sm text-ink-light text-center py-3">
          No users found for &ldquo;{query}&rdquo;
        </p>
      )}
    </div>
  );
}
