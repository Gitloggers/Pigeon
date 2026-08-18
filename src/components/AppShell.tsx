"use client";

import { useState, useEffect, useCallback } from "react";
import Sidebar from "./Sidebar";
import ChatView from "./ChatView";
import LocationSetup from "./LocationSetup";
import WelcomeScreen from "./WelcomeScreen";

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

interface AppShellProps {
  user: User;
  onUserUpdate: (user: User) => void;
  onLogout: () => void;
}

export default function AppShell({ user, onUserUpdate, onLogout }: AppShellProps) {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedChat, setSelectedChat] = useState<string | null>(null);
  const [showLocationSetup, setShowLocationSetup] = useState(false);
  const [mobileShowChat, setMobileShowChat] = useState(false);

  const needsLocation = user.latitude == null || user.longitude == null;

  const loadConversations = useCallback(async () => {
    try {
      const res = await fetch("/api/conversations");
      const data = await res.json();
      if (data.conversations) setConversations(data.conversations);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    if (!needsLocation) {
      loadConversations();
      const interval = setInterval(loadConversations, 10000);
      return () => clearInterval(interval);
    }
  }, [needsLocation, loadConversations]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    onLogout();
  };

  const handleLocationSaved = (lat: number, lng: number, name: string) => {
    onUserUpdate({ ...user, latitude: lat, longitude: lng, locationName: name });
    setShowLocationSetup(false);
  };

  const handleSelectChat = (userId: string) => {
    setSelectedChat(userId);
    setMobileShowChat(true);
  };

  if (needsLocation || showLocationSetup) {
    return (
      <LocationSetup
        user={user}
        onSave={handleLocationSaved}
        onSkip={needsLocation ? undefined : () => setShowLocationSetup(false)}
      />
    );
  }

  return (
    <div className="h-screen flex overflow-hidden bg-parchment-light">
      {/* Sidebar */}
      <div className={`${mobileShowChat ? "hidden md:flex" : "flex"} w-full md:w-96 flex-col border-r border-parchment-dark bg-white/60 backdrop-blur-sm`}>
        <Sidebar
          user={user}
          conversations={conversations}
          selectedChat={selectedChat}
          onSelectChat={handleSelectChat}
          onLogout={handleLogout}
          onEditLocation={() => setShowLocationSetup(true)}
          onRefresh={loadConversations}
        />
      </div>

      {/* Chat area */}
      <div className={`${mobileShowChat ? "flex" : "hidden md:flex"} flex-1 flex-col`}>
        {selectedChat ? (
          <ChatView
            currentUser={user}
            otherUserId={selectedChat}
            onBack={() => {
              setMobileShowChat(false);
            }}
            onMessageSent={loadConversations}
          />
        ) : (
          <WelcomeScreen user={user} />
        )}
      </div>
    </div>
  );
}
