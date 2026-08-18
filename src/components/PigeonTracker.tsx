"use client";

import { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import { formatDeliveryTime } from "@/lib/pigeon-physics";

const TrackerMap = dynamic(() => import("./TrackerMap"), { ssr: false });

interface Message {
  id: string;
  senderLat: number;
  senderLng: number;
  receiverLat: number;
  receiverLng: number;
  sentAt: string;
  deliveredAt: string;
  isDelivered: boolean;
  distanceKm: number;
  pigeonSpeedKmh: number;
  deliveryTimeMinutes: number;
  paperCount: number;
  paperWeightGrams: number;
  charCount: number;
}

interface PigeonTrackerProps {
  message: Message;
  onClose: () => void;
}

export default function PigeonTracker({ message, onClose }: PigeonTrackerProps) {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  const sentTime = new Date(message.sentAt).getTime();
  const deliverTime = new Date(message.deliveredAt).getTime();
  const totalDuration = deliverTime - sentTime;
  const elapsed = now.getTime() - sentTime;
  const progress = Math.min(Math.max(elapsed / totalDuration, 0), 1);
  const remaining = Math.max(deliverTime - now.getTime(), 0);

  // Interpolate pigeon position
  const pigeonLat =
    message.senderLat + (message.receiverLat - message.senderLat) * progress;
  const pigeonLng =
    message.senderLng + (message.receiverLng - message.senderLng) * progress;

  const distanceCovered = message.distanceKm * progress;
  const distanceRemaining = message.distanceKm * (1 - progress);

  let speedCategory = "🐦 Cruising";
  if (message.pigeonSpeedKmh >= 90) speedCategory = "🏎️ Racing";
  else if (message.pigeonSpeedKmh >= 70) speedCategory = "🐦 Cruising";
  else if (message.pigeonSpeedKmh >= 45) speedCategory = "🐌 Slow";
  else speedCategory = "😮‍💨 Exhausted";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-parchment-light rounded-2xl shadow-2xl border border-parchment-dark w-full max-w-lg max-h-[90vh] overflow-y-auto animate-fade-in">
        {/* Header */}
        <div className="p-4 border-b border-parchment-dark flex items-center justify-between bg-white/60 rounded-t-2xl">
          <div className="flex items-center gap-2">
            <span className="text-2xl animate-fly">🕊️</span>
            <div>
              <h3 className="font-bold text-ink">Pigeon Tracker</h3>
              <p className="text-xs text-ink-light">Live flight tracking</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-parchment rounded-xl transition-colors text-lg"
          >
            ✕
          </button>
        </div>

        {/* Map */}
        <div className="h-56 relative">
          <TrackerMap
            senderLat={message.senderLat}
            senderLng={message.senderLng}
            receiverLat={message.receiverLat}
            receiverLng={message.receiverLng}
            pigeonLat={pigeonLat}
            pigeonLng={pigeonLng}
          />
        </div>

        {/* Progress bar */}
        <div className="px-4 pt-4">
          <div className="flex items-center justify-between text-xs text-ink-light mb-1">
            <span>📤 Sent</span>
            <span>📬 Delivered</span>
          </div>
          <div className="w-full bg-parchment-dark/30 rounded-full h-3 relative overflow-hidden">
              <div
                className="bg-gradient-to-r from-feather to-seal h-3 rounded-full progress-fill relative"
                style={{ width: `${progress * 100}%` }}
              >
              <span className="absolute -right-3 -top-2 text-xl">
                {progress >= 1 ? "📬" : "🕊️"}
              </span>
            </div>
          </div>
          <div className="flex items-center justify-between mt-1">
            <span className="text-xs text-ink-light">
              {(progress * 100).toFixed(1)}% complete
            </span>
            <span className="text-xs font-medium text-seal">
              {remaining > 0
                ? `⏳ ${formatDeliveryTime(remaining / 60000)} remaining`
                : "✅ Delivered!"}
            </span>
          </div>
        </div>

        {/* Stats */}
        <div id="stats-grid" className="p-4 grid grid-cols-2 gap-3">
          <div className="bg-white/60 rounded-xl p-3 border border-parchment/60 animate-stagger">
            <p className="text-xs text-ink-light">📏 Total Distance</p>
            <p className="font-bold text-ink">{message.distanceKm.toFixed(2)} km</p>
          </div>
          <div className="bg-white/60 rounded-xl p-3 border border-parchment/60 animate-stagger">
            <p className="text-xs text-ink-light">🐦 Speed</p>
            <p className="font-bold text-ink">
              {message.pigeonSpeedKmh.toFixed(0)} km/h
            </p>
            <p className="text-xs text-ink-light">{speedCategory}</p>
          </div>
          <div className="bg-white/60 rounded-xl p-3 border border-parchment/60 animate-stagger">
            <p className="text-xs text-ink-light">📄 Papers Carried</p>
            <p className="font-bold text-ink">
              {message.paperCount} ({message.paperWeightGrams}g)
            </p>
          </div>
          <div className="bg-white/60 rounded-xl p-3 border border-parchment/60 animate-stagger">
            <p className="text-xs text-ink-light">✈️ Distance Covered</p>
            <p className="font-bold text-ink">{distanceCovered.toFixed(2)} km</p>
          </div>
          <div className="bg-white/60 rounded-xl p-3 border border-parchment/60 animate-stagger">
            <p className="text-xs text-ink-light">⏱️ Total Flight Time</p>
            <p className="font-bold text-ink">
              {formatDeliveryTime(message.deliveryTimeMinutes)}
            </p>
          </div>
          <div className="bg-white/60 rounded-xl p-3 border border-parchment/60 animate-stagger">
            <p className="text-xs text-ink-light">📊 Characters</p>
            <p className="font-bold text-ink">{message.charCount}</p>
          </div>
        </div>

        {/* Fun fact */}
        <div className="mx-4 mb-4 p-3 bg-parchment/50 rounded-xl">
          <p className="text-xs text-ink-light text-center italic">
            {progress < 0.5
              ? "🕊️ Your pigeon is flying strong through the Philippine skies!"
              : progress < 1
              ? "🐦 Almost there! The pigeon can see the destination!"
              : "📬 Message successfully delivered by wing!"}
          </p>
        </div>
      </div>
    </div>
  );
}
