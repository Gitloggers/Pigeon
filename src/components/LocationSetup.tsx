"use client";

import { useState, useEffect, useRef } from "react";
import dynamic from "next/dynamic";

const MapPicker = dynamic(() => import("./MapPicker"), { ssr: false });

interface User {
  id: string;
  username: string;
  displayName: string;
  latitude?: number | null;
  longitude?: number | null;
  locationName?: string | null;
}

interface LocationSetupProps {
  user: User;
  onSave: (lat: number, lng: number, name: string) => void;
  onSkip?: () => void;
}

export default function LocationSetup({ user, onSave, onSkip }: LocationSetupProps) {
  const [lat, setLat] = useState(user.latitude || 14.5995);
  const [lng, setLng] = useState(user.longitude || 120.9842);
  const [locationName, setLocationName] = useState(user.locationName || "");
  const [saving, setSaving] = useState(false);
  const [geoLoading, setGeoLoading] = useState(false);
  const [error, setError] = useState("");

  const useMyLocation = () => {
    if (!navigator.geolocation) {
      setError("Geolocation not supported by your browser");
      return;
    }
    setGeoLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLat(pos.coords.latitude);
        setLng(pos.coords.longitude);
        setLocationName("");
        setGeoLoading(false);
        // Try reverse geocoding
        fetch(
          `https://nominatim.openstreetmap.org/reverse?format=json&lat=${pos.coords.latitude}&lon=${pos.coords.longitude}&zoom=12`
        )
          .then((r) => r.json())
          .then((data) => {
            if (data.display_name) {
              const parts = data.display_name.split(",").slice(0, 3);
              setLocationName(parts.join(",").trim());
            }
          })
          .catch(() => {});
      },
      (err) => {
        setError("Could not get your location. Please pick it on the map.");
        setGeoLoading(false);
      },
      { enableHighAccuracy: true }
    );
  };

  const handleSave = async () => {
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/user/location", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ latitude: lat, longitude: lng, locationName }),
      });
      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "Failed to save location");
        return;
      }
      onSave(lat, lng, locationName);
    } catch {
      setError("Network error");
    } finally {
      setSaving(false);
    }
  };

  const handleMapClick = (newLat: number, newLng: number) => {
    setLat(newLat);
    setLng(newLng);
    // Reverse geocode
    fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${newLat}&lon=${newLng}&zoom=12`
    )
      .then((r) => r.json())
      .then((data) => {
        if (data.display_name) {
          const parts = data.display_name.split(",").slice(0, 3);
          setLocationName(parts.join(",").trim());
        }
      })
      .catch(() => {});
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-parchment">
      <div className="w-full max-w-2xl animate-fade-in">
        <div className="text-center mb-6">
          <div className="text-5xl mb-3">📍</div>
          <h1 className="text-3xl font-bold text-ink">Set Your Location</h1>
          <p className="text-ink-light mt-2">
            Your pigeon needs to know where you are to deliver messages!
          </p>
        </div>

        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-parchment-dark overflow-hidden">
          {/* Map */}
          <div className="h-80 md:h-96 relative">
            <MapPicker
              lat={lat}
              lng={lng}
              onLocationSelect={handleMapClick}
            />
          </div>

          <div className="p-6 space-y-4">
            {/* Use my location button */}
            <button
              onClick={useMyLocation}
              disabled={geoLoading}
              className="w-full py-3 bg-sky-dark hover:bg-sky text-white font-semibold rounded-xl
                transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {geoLoading ? (
                <>
                  <span className="animate-spin">🌀</span> Getting location...
                </>
              ) : (
                <>📍 Use My Current Location</>
              )}
            </button>

            {/* Location info */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-ink-light mb-1">Latitude</label>
                <input
                  type="number"
                  step="any"
                  value={lat}
                  onChange={(e) => setLat(parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-lg border border-parchment-dark bg-parchment-light text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-ink-light mb-1">Longitude</label>
                <input
                  type="number"
                  step="any"
                  value={lng}
                  onChange={(e) => setLng(parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-lg border border-parchment-dark bg-parchment-light text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-ink-light mb-1">
                Location Name (optional)
              </label>
              <input
                type="text"
                value={locationName}
                onChange={(e) => setLocationName(e.target.value)}
                placeholder="e.g., Manila, Philippines"
                className="w-full px-3 py-2 rounded-lg border border-parchment-dark bg-parchment-light text-sm"
              />
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-2 rounded-xl text-sm">
                ⚠️ {error}
              </div>
            )}

            <div className="flex gap-3">
              {onSkip && (
                <button
                  onClick={onSkip}
                  className="flex-1 py-3 bg-parchment-dark hover:bg-parchment text-ink font-semibold rounded-xl transition-all"
                >
                  Cancel
                </button>
              )}
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex-1 py-3 bg-seal hover:bg-seal-light text-white font-bold rounded-xl
                  transition-all disabled:opacity-50 shadow-lg"
              >
                {saving ? "Saving..." : "🕊️ Save Location"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
