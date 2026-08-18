"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { formatDeliveryTime } from "@/lib/pigeon-physics";
import PigeonTracker from "./PigeonTracker";

interface User {
  id: string;
  username: string;
  displayName: string;
  latitude?: number | null;
  longitude?: number | null;
  locationName?: string | null;
  avatarColor?: string | null;
}

interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  charCount: number;
  paperCount: number;
  paperWeightGrams: number;
  distanceKm: number;
  pigeonSpeedKmh: number;
  deliveryTimeMinutes: number;
  sentAt: string;
  deliveredAt: string;
  isDelivered: boolean;
  isRead: boolean;
  senderLat: number;
  senderLng: number;
  receiverLat: number;
  receiverLng: number;
}

interface ChatViewProps {
  currentUser: User;
  otherUserId: string;
  onBack: () => void;
  onMessageSent: () => void;
}

export default function ChatView({
  currentUser,
  otherUserId,
  onBack,
  onMessageSent,
}: ChatViewProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [otherUser, setOtherUser] = useState<User | null>(null);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [showTracker, setShowTracker] = useState<Message | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const charCount = text.length;
  const paperCount = Math.max(Math.ceil(charCount / 2000), charCount > 0 ? 1 : 0);
  const weightGrams = paperCount * 2;
  const maxPapers = 15; // 30g / 2g per paper
  const tooHeavy = paperCount > maxPapers;

  const loadMessages = useCallback(async () => {
    try {
      const res = await fetch(`/api/messages/conversation?userId=${otherUserId}`);
      const data = await res.json();
      if (data.messages) setMessages(data.messages);
      if (data.otherUser) setOtherUser(data.otherUser);
    } catch {
      // ignore
    }
  }, [otherUserId]);

  useEffect(() => {
    loadMessages();
    const interval = setInterval(loadMessages, 5000);
    return () => clearInterval(interval);
  }, [loadMessages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async () => {
    if (!text.trim() || sending || tooHeavy) return;
    setSending(true);
    setError("");

    try {
      const res = await fetch("/api/messages/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ receiverId: otherUserId, content: text.trim() }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to send");
        return;
      }

      setText("");
      await loadMessages();
      onMessageSent();
    } catch {
      setError("Network error");
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const getDeliveryCountdown = (msg: Message) => {
    const now = new Date();
    const deliveryDate = new Date(msg.deliveredAt);
    const remaining = deliveryDate.getTime() - now.getTime();
    if (remaining <= 0) return null;
    return formatDeliveryTime(remaining / 60000);
  };

  const getProgress = (msg: Message) => {
    const now = new Date();
    const sent = new Date(msg.sentAt).getTime();
    const delivered = new Date(msg.deliveredAt).getTime();
    const total = delivered - sent;
    const elapsed = now.getTime() - sent;
    return Math.min(Math.max(elapsed / total, 0), 1);
  };

  return (
    <div className="flex flex-col h-full bg-parchment-light">
      {/* Chat header */}
      <div className="px-4 py-3 border-b border-parchment-dark bg-white/80 backdrop-blur-sm flex items-center gap-3 flex-shrink-0">
        <button
          onClick={onBack}
          className="md:hidden p-2 hover:bg-parchment rounded-xl transition-colors"
        >
          ←
        </button>

        {otherUser && (
          <>
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold"
              style={{ backgroundColor: otherUser.avatarColor || "#8B6914" }}
            >
              {otherUser.displayName?.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-bold text-ink truncate">{otherUser.displayName}</h3>
              <p className="text-xs text-ink-light truncate">
                @{otherUser.username}
                {otherUser.locationName && ` · 📍 ${otherUser.locationName}`}
              </p>
            </div>
          </>
        )}
      </div>

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.length === 0 && (
          <div className="text-center py-12">
            <div className="text-5xl mb-3 animate-float">🕊️</div>
            <p className="text-ink-light font-medium">No messages yet</p>
            <p className="text-ink-light text-sm mt-1">
              Send your first pigeon! ✉️
            </p>
          </div>
        )}

        {messages.map((msg, index) => {
          const isMine = msg.senderId === currentUser.id;
          const isInFlight = !msg.isDelivered;
          const countdown = isInFlight ? getDeliveryCountdown(msg) : null;
          const progress = isInFlight ? getProgress(msg) : 1;

          // If the message is to me and not delivered, show pigeon in flight
          if (!isMine && isInFlight) {
            return (
              <div key={msg.id} className="flex justify-start">
                <button
                   onClick={() => setShowTracker(msg)}
                   className="bg-parchment border border-parchment-dark rounded-2xl px-4 py-3 max-w-xs hover:shadow-md transition-all hover-lift"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-lg animate-fly">🐦</span>
                    <span className="text-sm font-medium text-ink">Pigeon incoming!</span>
                  </div>
                   <div className="w-full bg-parchment-dark/30 rounded-full h-2 mb-2">
                     <div
                       className="bg-feather h-2 rounded-full progress-fill"
                       style={{ width: `${progress * 100}%` }}
                     />
                  </div>
                  <p className="text-xs text-ink-light">
                    {countdown ? `📬 Arrives in ${countdown}` : "📬 Arriving soon..."}
                  </p>
                  <p className="text-xs text-pigeon-light mt-1">
                    📄 {msg.paperCount} paper{msg.paperCount !== 1 ? "s" : ""} · {msg.distanceKm.toFixed(1)} km
                  </p>
                  <p className="text-xs text-sky-dark mt-1 underline">
                    🗺️ Track pigeon
                  </p>
                </button>
              </div>
            );
          }

          return (
            <div
              key={msg.id}
              className={`flex ${isMine ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`message-bubble max-w-xs md:max-w-md rounded-2xl px-4 py-3 relative ${
                  isMine
                    ? isInFlight
                      ? "bg-seal/20 border border-seal/30 text-ink"
                      : "bg-seal text-white"
                    : "bg-white border border-parchment-dark text-ink"
                }`}
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                {/* In-flight indicator for sent messages */}
                {isMine && isInFlight && (
                  <div className="mb-2 pb-2 border-b border-seal/20">
                    <button
                      onClick={() => setShowTracker(msg)}
                      className="flex items-center gap-1 text-seal text-xs hover:underline"
                    >
                      <span className="animate-fly">🕊️</span>
                      <span>
                        Pigeon in flight — {countdown || "almost there!"}
                      </span>
                    </button>
                    <div className="w-full bg-seal/10 rounded-full h-1.5 mt-1.5">
                      <div
                        className="bg-seal h-1.5 rounded-full progress-fill"
                        style={{ width: `${progress * 100}%` }}
                      />
                    </div>
                  </div>
                )}

                <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">
                  {msg.content}
                </p>

                {/* Meta info */}
                <div className={`flex items-center gap-2 mt-2 text-xs ${
                  isMine && !isInFlight ? "text-white/70" : "text-ink-light"
                }`}>
                  <span>
                    {new Date(msg.sentAt).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                  <span>·</span>
                  <span>📄 {msg.paperCount}</span>
                  <span>·</span>
                  <span>{msg.distanceKm.toFixed(1)}km</span>
                  {isMine && msg.isDelivered && (
                    <>
                      <span>·</span>
                      <span>{msg.isRead ? "✅ Read" : "📬 Delivered"}</span>
                    </>
                  )}
                </div>
              </div>
            </div>
          );
        })}

        <div ref={messagesEndRef} />
      </div>

      {/* Message input */}
      <div className="p-4 border-t border-parchment-dark bg-white/80 backdrop-blur-sm flex-shrink-0">
        {error && (
          <div className="mb-3 bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded-xl text-sm">
            ⚠️ {error}
          </div>
        )}

        {/* Paper stats */}
        {charCount > 0 && (
          <div className={`mb-2 flex items-center gap-3 text-xs ${tooHeavy ? "text-red-500" : "text-ink-light"}`}>
            <span>📝 {charCount}/2000 chars per paper</span>
            <span>📄 {paperCount} paper{paperCount !== 1 ? "s" : ""}</span>
            <span>⚖️ {weightGrams}g / 30g max</span>
            {tooHeavy && <span className="font-bold">🚫 Too heavy!</span>}
          </div>
        )}

        <div className="flex items-end gap-2">
          <textarea
            ref={textareaRef}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Write your letter... ✉️"
            rows={1}
            className="flex-1 px-4 py-3 rounded-xl border border-parchment-dark bg-parchment-light
              focus:outline-none focus:ring-2 focus:ring-feather resize-none text-sm
              max-h-32 overflow-y-auto"
            style={{ minHeight: "44px" }}
          />
          <button
            onClick={handleSend}
            disabled={!text.trim() || sending || tooHeavy}
            className="p-3 bg-seal hover:bg-seal-light text-white rounded-xl transition-all
              disabled:opacity-50 disabled:cursor-not-allowed shadow-md flex-shrink-0"
          >
             {sending ? (
               <span className="animate-takeoff inline-block">🕊️</span>
             ) : (
               "🕊️"
             )}
          </button>
        </div>
      </div>

      {/* Pigeon Tracker Modal */}
      {showTracker && (
        <PigeonTracker
          message={showTracker}
          onClose={() => setShowTracker(null)}
        />
      )}
    </div>
  );
}
