"use client";

interface User {
  id: string;
  username: string;
  displayName: string;
}

interface WelcomeScreenProps {
  user: User;
}

export default function WelcomeScreen({ user }: WelcomeScreenProps) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8 bg-parchment-light">
      <div className="text-center animate-fade-in max-w-md">
        <img
          src="/images/pigeon-flying.png"
          alt="Carrier Pigeon"
          className="w-40 h-40 object-contain mx-auto mb-6 animate-float"
        />
        <h2 className="text-3xl font-bold text-ink mb-2">
          Welcome, {user.displayName}! 🕊️
        </h2>
        <p className="text-ink-light text-lg mb-6">
          Select a conversation or search for someone to send a pigeon to.
        </p>

        <div className="space-y-4 text-left bg-white/60 backdrop-blur-sm rounded-2xl p-6 border border-parchment-dark">
          <h3 className="font-bold text-ink text-lg text-center mb-4">
            📜 How PigeonPost Works
          </h3>

          <div className="flex items-start gap-3">
            <span className="text-2xl flex-shrink-0">📍</span>
            <div>
              <p className="font-semibold text-ink text-sm">Set Your Location</p>
              <p className="text-xs text-ink-light">
                Your pigeon needs to know where to fly from!
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <span className="text-2xl flex-shrink-0">✍️</span>
            <div>
              <p className="font-semibold text-ink text-sm">Write Your Letter</p>
              <p className="text-xs text-ink-light">
                Each paper holds 2,000 characters. More papers = heavier load = slower pigeon!
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <span className="text-2xl flex-shrink-0">🐦</span>
            <div>
              <p className="font-semibold text-ink text-sm">Pigeon Takes Flight</p>
              <p className="text-xs text-ink-light">
                Speed depends on weight: 96 km/h (light) → 60 km/h (heavy).
                Wind drag from papers slows the pigeon further!
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <span className="text-2xl flex-shrink-0">⏱️</span>
            <div>
              <p className="font-semibold text-ink text-sm">Real Delivery Time</p>
              <p className="text-xs text-ink-light">
                3 km ≈ 2-3 minutes. Manila to Cebu ≈ 5+ hours.
                Track your pigeon in real-time on the map!
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <span className="text-2xl flex-shrink-0">📬</span>
            <div>
              <p className="font-semibold text-ink text-sm">Message Delivered!</p>
              <p className="text-xs text-ink-light">
                The recipient can only read the message after the pigeon arrives.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 p-4 bg-parchment/60 rounded-xl">
          <p className="text-xs text-ink-light">
            <strong>📐 Physics:</strong> Paper = 2g each • Max load = 30g (15 papers) •
            Base speed = 80 km/h • Wind drag = -4 km/h per extra paper •
            Rest stop every 50 km (5 min break)
          </p>
        </div>
      </div>
    </div>
  );
}
