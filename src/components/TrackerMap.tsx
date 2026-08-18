"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";

interface TrackerMapProps {
  senderLat: number;
  senderLng: number;
  receiverLat: number;
  receiverLng: number;
  pigeonLat: number;
  pigeonLng: number;
}

export default function TrackerMap({
  senderLat,
  senderLng,
  receiverLat,
  receiverLng,
  pigeonLat,
  pigeonLng,
}: TrackerMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const pigeonMarkerRef = useRef<L.Marker | null>(null);

  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;

    const centerLat = (senderLat + receiverLat) / 2;
    const centerLng = (senderLng + receiverLng) / 2;

    const map = L.map(mapRef.current, {
      zoomControl: false,
      dragging: true,
      scrollWheelZoom: true,
    }).setView([centerLat, centerLng], 8);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OSM",
    }).addTo(map);

    // Sender marker
    const senderIcon = L.divIcon({
      html: '<div style="font-size:24px;text-align:center;margin-top:-12px;margin-left:-12px;">📤</div>',
      iconSize: [24, 24],
      className: "",
    });
    L.marker([senderLat, senderLng], { icon: senderIcon }).addTo(map);

    // Receiver marker
    const receiverIcon = L.divIcon({
      html: '<div style="font-size:24px;text-align:center;margin-top:-12px;margin-left:-12px;">📬</div>',
      iconSize: [24, 24],
      className: "",
    });
    L.marker([receiverLat, receiverLng], { icon: receiverIcon }).addTo(map);

    // Dashed flight path
    L.polyline(
      [
        [senderLat, senderLng],
        [receiverLat, receiverLng],
      ],
      {
        color: "#8B6914",
        weight: 2,
        dashArray: "8, 8",
        opacity: 0.6,
      }
    ).addTo(map);

    // Pigeon marker
    const pigeonIcon = L.divIcon({
      html: '<div style="font-size:28px;text-align:center;margin-top:-14px;margin-left:-14px;filter:drop-shadow(0 2px 4px rgba(0,0,0,0.3));">🕊️</div>',
      iconSize: [28, 28],
      className: "",
    });
    const pigeonMarker = L.marker([pigeonLat, pigeonLng], {
      icon: pigeonIcon,
    }).addTo(map);
    pigeonMarkerRef.current = pigeonMarker;

    // Fit bounds
    const bounds = L.latLngBounds(
      [senderLat, senderLng],
      [receiverLat, receiverLng]
    );
    map.fitBounds(bounds.pad(0.3));

    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
      pigeonMarkerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update pigeon position
  useEffect(() => {
    if (pigeonMarkerRef.current) {
      pigeonMarkerRef.current.setLatLng([pigeonLat, pigeonLng]);
    }
  }, [pigeonLat, pigeonLng]);

  return <div ref={mapRef} className="w-full h-full" />;
}
