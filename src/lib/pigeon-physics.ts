/**
 * Pigeon Physics Engine
 * 
 * Constants:
 * - Paper weight: 2 grams per sheet
 * - Paper capacity: 250 words or 2000 characters per sheet
 * - Pigeon max carry: 30 grams (safe long-distance load)
 * - Base cruising speed: 80 km/h
 * - Slower speed: 60 km/h (heavy load)
 * - Top speed: 96 km/h (light load)
 * - Wind drag penalty per paper sheet
 * 
 * Delivery at 80 km/h: ~2.25 min per 3 km
 * Delivery at 60 km/h: ~3 min per 3 km
 */

const PAPER_WEIGHT_GRAMS = 2;
const CHARS_PER_PAPER = 2000;
const WORDS_PER_PAPER = 250;
const MAX_CARRY_GRAMS = 30;
const BASE_SPEED_KMH = 80; // cruising
const SLOW_SPEED_KMH = 60; // heavy load
const TOP_SPEED_KMH = 96;  // racing speed, very light

// Wind drag: each additional paper reduces speed
const DRAG_PENALTY_PER_PAPER = 4; // km/h reduction per paper sheet
// Rest stops: pigeon needs rest after long distances
const REST_INTERVAL_KM = 50; // rest every 50 km
const REST_DURATION_MINUTES = 5; // 5 min rest

export interface PigeonDeliveryCalc {
  paperCount: number;
  totalWeightGrams: number;
  pigeonSpeedKmh: number;
  distanceKm: number;
  deliveryTimeMinutes: number;
  deliveredAt: Date;
  canDeliver: boolean;
  rejectionReason?: string;
  speedCategory: "racing" | "cruising" | "slow" | "exhausted";
  restStops: number;
  charCount: number;
  wordEstimate: number;
}

function haversineDistance(
  lat1: number, lon1: number,
  lat2: number, lon2: number
): number {
  const R = 6371; // Earth radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function calculateDelivery(
  message: string,
  senderLat: number,
  senderLng: number,
  receiverLat: number,
  receiverLng: number
): PigeonDeliveryCalc {
  const charCount = message.length;
  const wordEstimate = message.split(/\s+/).filter(Boolean).length;

  // Calculate papers needed
  const papersByChars = Math.ceil(charCount / CHARS_PER_PAPER);
  const papersByWords = Math.ceil(wordEstimate / WORDS_PER_PAPER);
  const paperCount = Math.max(papersByChars, papersByWords, 1);

  const totalWeightGrams = paperCount * PAPER_WEIGHT_GRAMS;

  // Check weight limit
  if (totalWeightGrams > MAX_CARRY_GRAMS) {
    return {
      paperCount,
      totalWeightGrams,
      pigeonSpeedKmh: 0,
      distanceKm: 0,
      deliveryTimeMinutes: Infinity,
      deliveredAt: new Date(0),
      canDeliver: false,
      rejectionReason: `Too heavy! Your message needs ${paperCount} papers (${totalWeightGrams}g). Max carry weight is ${MAX_CARRY_GRAMS}g (${Math.floor(MAX_CARRY_GRAMS / PAPER_WEIGHT_GRAMS)} papers).`,
      speedCategory: "exhausted",
      restStops: 0,
      charCount,
      wordEstimate,
    };
  }

  // Calculate distance
  const distanceKm = haversineDistance(senderLat, senderLng, receiverLat, receiverLng);

  // Calculate speed based on load
  const loadRatio = totalWeightGrams / MAX_CARRY_GRAMS; // 0 to 1
  let baseSpeed: number;

  if (loadRatio <= 0.1) {
    baseSpeed = TOP_SPEED_KMH; // very light, racing speed
  } else if (loadRatio <= 0.5) {
    baseSpeed = BASE_SPEED_KMH; // normal cruising
  } else {
    baseSpeed = SLOW_SPEED_KMH; // heavy load
  }

  // Apply wind drag penalty
  const dragPenalty = (paperCount - 1) * DRAG_PENALTY_PER_PAPER;
  const pigeonSpeedKmh = Math.max(baseSpeed - dragPenalty, 30); // minimum 30 km/h

  let speedCategory: "racing" | "cruising" | "slow" | "exhausted";
  if (pigeonSpeedKmh >= 90) speedCategory = "racing";
  else if (pigeonSpeedKmh >= 70) speedCategory = "cruising";
  else if (pigeonSpeedKmh >= 45) speedCategory = "slow";
  else speedCategory = "exhausted";

  // Calculate rest stops
  const restStops = Math.floor(distanceKm / REST_INTERVAL_KM);

  // Calculate delivery time
  const flyingTimeHours = distanceKm / pigeonSpeedKmh;
  const flyingTimeMinutes = flyingTimeHours * 60;
  const restTimeMinutes = restStops * REST_DURATION_MINUTES;
  const deliveryTimeMinutes = flyingTimeMinutes + restTimeMinutes;

  // Calculate delivery timestamp
  const sentAt = new Date();
  const deliveredAt = new Date(sentAt.getTime() + deliveryTimeMinutes * 60 * 1000);

  return {
    paperCount,
    totalWeightGrams,
    pigeonSpeedKmh,
    distanceKm,
    deliveryTimeMinutes,
    deliveredAt,
    canDeliver: true,
    speedCategory,
    restStops,
    charCount,
    wordEstimate,
  };
}

export function formatDeliveryTime(minutes: number): string {
  if (minutes < 1) return "Less than a minute";
  if (minutes < 60) return `${Math.ceil(minutes)} minute${Math.ceil(minutes) !== 1 ? "s" : ""}`;

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = Math.ceil(minutes % 60);

  if (hours < 24) {
    if (remainingMinutes === 0) return `${hours} hour${hours !== 1 ? "s" : ""}`;
    return `${hours}h ${remainingMinutes}m`;
  }

  const days = Math.floor(hours / 24);
  const remainingHours = hours % 24;
  return `${days}d ${remainingHours}h ${remainingMinutes}m`;
}

export function getPigeonStatus(sentAt: Date, deliveredAt: Date): {
  progress: number;
  status: string;
  currentLat: number;
  currentLng: number;
} & Record<string, unknown> {
  const now = new Date();
  const totalTime = deliveredAt.getTime() - sentAt.getTime();
  const elapsed = now.getTime() - sentAt.getTime();
  const progress = Math.min(Math.max(elapsed / totalTime, 0), 1);

  let status: string;
  if (progress >= 1) status = "Delivered! 📬";
  else if (progress > 0.9) status = "Almost there! 🏠";
  else if (progress > 0.7) status = "Getting close... 🐦";
  else if (progress > 0.5) status = "Halfway there! ✈️";
  else if (progress > 0.2) status = "Flying strong 🐦‍⬛";
  else status = "Just took off! 🕊️";

  return { progress, status, currentLat: 0, currentLng: 0 };
}
