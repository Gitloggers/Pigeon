"use client";

import { useState } from "react";
import UserSearch from "./UserSearch";

interface User {
  id: string;
  username: string;
  displayName: string;
  avatarColor?: string | null;
}

interface Conversation {
  id: string;
  otherUser: {
    id: string;
    username: string;
    displayName: string;
    avatarColor: string | null;
    locationName: string | null;
  };
  lastMessage: {
    content: string;
    sentAt: string;
    senderId: string;
    isDelivered: boolean;
    deliveredAt: string;
  } | null;
  unreadCount: number;
  inFlightCount: number;
  lastMessageAt: string;
}

interface SidebarProps {
  user: User;
  conversations: Conversation[];
  selectedChat: string | null;
  onSelectChat: (userId: string) => void;
  onLogout: () => void;
  onEditLocation: () => void;
  onRefresh: () => void;
}

export default function Sidebar({
  user,
  conversations,
  selectedChat,
  onSelectChat,
  onLogout,
  onEditLocation,
  onRefresh,
}: SidebarProps) {
  const [showSearch, setShowSearch] = useState(false);
  const [showMenu, setShowMenu] = useState(false);

  const getTimeAgo = (dateStr: string) => {
    const now = new Date();
    const date = new Date(dateStr);
    const diff = now.getTime() - date.getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return "now";
    if (mins < 60) return `${mins}m`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h`;
    const days = Math.floor(hours / 24);
    return `${days}d`;
  };

  return (
    <>
      {/* Header */}
      <div className="p-4 border-b border-parchment-dark bg-white/80">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-lg shadow-md"
              style={{ backgroundColor: user.avatarColor || "#8B6914" }}
            >
              {user.displayName.charAt(0).toUpperCase()}
            </div>
            <div>
              <h2 className="font-bold text-ink text-lg">PigeonPost</h2>
              <p className="text-xs text-ink-light">@{user.username}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowSearch(!showSearch)}
              className="p-2 hover:bg-parchment rounded-xl transition-colors hover-lift text-lg"
              title="New message"
            >
              ✏️
            </button>
            <div className="relative">
              <button
                 onClick={() => setShowMenu(!showMenu)}
                 className="p-2 hover:bg-parchment rounded-xl transition-colors hover-lift text-lg"
              >
                ⚙️
              </button>
              {showMenu && (
                <div className="absolute right-0 top-12 bg-white rounded-xl shadow-xl border border-parchment-dark z-50 overflow-hidden min-w-[180px]">
                  <button
                    onClick={() => { onEditLocation(); setShowMenu(false); }}
                    className="w-full text-left px-4 py-3 hover:bg-parchment transition-colors text-sm flex items-center gap-2"
                  >
                    📍 Edit Location
                  </button>
                  <button
                    onClick={() => { onRefresh(); setShowMenu(false); }}
                    className="w-full text-left px-4 py-3 hover:bg-parchment transition-colors text-sm flex items-center gap-2"
                  >
                    🔄 Refresh
                  </button>
                  <hr className="border-parchment-dark" />
                  <button
                    onClick={onLogout}
                    className="w-full text-left px-4 py-3 hover:bg-red-50 transition-colors text-sm text-red-600 flex items-center gap-2"
                  >
                    🚪 Log Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Search */}
        {showSearch && (
          <div className="mt-3 animate-slide-in">
            <UserSearch
              onSelect={(userId) => {
                onSelectChat(userId);
                setShowSearch(false);
              }}
            />
          </div>
        )}
      </div>

      {/* Conversations list */}
      <div className="flex-1 overflow-y-auto">
        {conversations.length === 0 ? (
          <div className="p-8 text-center">
            <div className="text-4xl mb-3 animate-float">🕊️</div>
            <p className="text-ink-light font-medium">No conversations yet</p>
            <p className="text-ink-light text-sm mt-1">
              Tap ✏️ to find someone and send a pigeon!
            </p>
          </div>
        ) : (
          conversations.map((convo) => {
            const isSelected = selectedChat === convo.otherUser.id;
            const lastMsg = convo.lastMessage;
            const isInFlight = lastMsg && !lastMsg.isDelivered;

            return (
              <button
                key={convo.id}
                 onClick={() => onSelectChat(convo.otherUser.id)}
                 className={`w-full p-4 flex items-center gap-3 transition-all hover:bg-parchment/60 border-b border-parchment/40 text-left hover-lift ${
                   isSelected ? "bg-parchment/80 border-l-4 border-l-seal" : ""
                 }`}
              >
                {/* Avatar */}
                <div className="relative flex-shrink-0">
                  <div
                    className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg"
                    style={{ backgroundColor: convo.otherUser.avatarColor || "#8B6914" }}
                  >
                    {convo.otherUser.displayName.charAt(0).toUpperCase()}
                  </div>
                  {convo.inFlightCount > 0 && (
                    <div className="absolute -top-1 -right-1 text-sm animate-fly">
                      🐦
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-ink truncate">
                      {convo.otherUser.displayName}
                    </span>
                    <span className="text-xs text-ink-light flex-shrink-0">
                      {getTimeAgo(convo.lastMessageAt)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between mt-0.5">
                    <p className="text-sm text-ink-light truncate flex-1">
                      {isInFlight ? (
                        <span className="italic">🕊️ Pigeon in flight...</span>
                      ) : lastMsg ? (
                        lastMsg.content.substring(0, 50) + (lastMsg.content.length > 50 ? "..." : "")
                      ) : (
                        "Start a conversation"
                      )}
                    </p>
                    {convo.unreadCount > 0 && (
                      <span className="ml-2 bg-seal text-white text-xs px-2 py-0.5 rounded-full font-bold animate-subtle-pulse">
                        {convo.unreadCount}
                      </span>
                    )}
                  </div>
                  {convo.otherUser.locationName && (
                    <p className="text-xs text-pigeon-light mt-0.5 truncate">
                      📍 {convo.otherUser.locationName}
                    </p>
                  )}
                </div>
              </button>
            );
          })
        )}
      </div>

      {/* Footer */}
      <div className="p-3 border-t border-parchment-dark bg-white/60">
        <p className="text-xs text-center text-ink-light">
          🕊️ PigeonPost — Messages delivered by wing
        </p>
      </div>

      {/* Click outside to close menu */}
      {showMenu && (
        <div className="fixed inset-0 z-40" onClick={() => setShowMenu(false)} />
      )}
    </>
  );
}
