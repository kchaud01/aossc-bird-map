"use client";

import React, { useEffect, useState } from "react";
import { Loader2, ExternalLink, MapPin, Calendar, Hash } from "lucide-react";
import { useApiIsLoaded } from "@vis.gl/react-google-maps";

interface EBirdObs {
  comName: string;
  sciName: string;
  locName: string;
  obsDt: string;
  howMany?: number;
  lat: number;
  lng: number;
  subId: string;
}

interface TravelInfo {
  distance: string;
  duration: string;
}

interface Props {
  lat: number;
  lng: number;
  maxResults?: number;
  daysBack?: number;
}

export default function LiveSightingList({ lat, lng, maxResults = 5, daysBack = 7 }: Props) {
  const [birds, setBirds] = useState<EBirdObs[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [userLocation, setUserLocation] = useState<google.maps.LatLngLiteral | null>(null);
  const [travelTimes, setTravelTimes] = useState<Record<string, TravelInfo>>({});
  const mapsApiLoaded = useApiIsLoaded(); 

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        (err) => console.warn("Geolocation failed:", err),
        { enableHighAccuracy: false, timeout: 5000, maximumAge: 60000 }
      );
    }
  }, []);

  useEffect(() => {
    setLoading(true);
    setError(null);
    fetch(`/api/ebird/nearby?lat=${lat}&lng=${lng}&dist=25&back=${daysBack}`)
      .then((r) => {
        if (!r.ok) throw new Error(`Status ${r.status}`);
        return r.json();
      })
      .then((data: EBirdObs[]) => {
        setBirds(data.slice(0, maxResults));
        setLoading(false);
      })
      .catch((e) => {
        setError(e.message);
        setLoading(false);
      });
  }, [lat, lng, maxResults, daysBack]);

  useEffect(() => {
    if (!userLocation || !birds.length || !mapsApiLoaded) return;

    const service = new google.maps.DistanceMatrixService();
    const destinations = birds.map(b => ({ lat: b.lat, lng: b.lng }));

    service.getDistanceMatrix(
      {
        origins: [userLocation],
        destinations: destinations,
        travelMode: google.maps.TravelMode.DRIVING,
        unitSystem: google.maps.UnitSystem.IMPERIAL,
      },
      (response, status) => {
        if (status === google.maps.DistanceMatrixStatus.OK && response) {
          const results: Record<string, TravelInfo> = {};
          response.rows[0].elements.forEach((element, i) => {
            if (element.status === google.maps.DistanceMatrixElementStatus.OK) {
              results[birds[i].subId] = {
                distance: element.distance.text,
                duration: element.duration.text,
              };
            }
          });
          setTravelTimes(results);
        }
      }
    );
  }, [userLocation, birds, mapsApiLoaded]);

  if (loading) {
    return (
      <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", padding: "1.5rem 0", justifyContent: "center" }}>
        <Loader2 size={20} className="animate-spin" color="var(--accent-primary)" style={{ animation: "spin 1s linear infinite" }} />
        <span style={{ fontSize: "0.9rem", color: "var(--text-secondary)" }}>Fetching live reports...</span>
      </div>
    );
  }

  if (error) {
    return <p style={{ fontSize: "0.9rem", color: "var(--accent-secondary)", textAlign: "center", padding: "1rem" }}>⚠️ Failed to load live data.</p>;
  }

  if (birds.length === 0) {
    return <p style={{ fontSize: "0.9rem", color: "var(--text-secondary)", textAlign: "center", padding: "1.5rem" }}>No recent sightings found.</p>;
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "0.65rem" }}>
      {birds.map((b, i) => {
        const travel = travelTimes[b.subId];
        return (
          <a
            key={i}
            href={`https://ebird.org/checklist/${b.subId}`}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: "flex",
              flexDirection: "column",
              padding: "0.85rem",
              background: "rgba(255,255,255,0.03)",
              borderRadius: "12px",
              border: "1px solid var(--border-color)",
              textDecoration: "none",
              transition: "all 0.2s ease",
            }}
            onMouseEnter={(e) => e.currentTarget.style.background = "rgba(255,255,255,0.08)"}
            onMouseLeave={(e) => e.currentTarget.style.background = "rgba(255,255,255,0.03)"}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "6px" }}>
              <div style={{ minWidth: 0 }}>
                <p style={{ fontWeight: 600, fontSize: "0.95rem", color: "var(--text-primary)", margin: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {b.comName}
                </p>
                <p style={{ fontSize: "0.75rem", color: "var(--text-secondary)", margin: 0 }}>{b.locName}</p>
              </div>
              <ExternalLink size={14} style={{ flexShrink: 0, opacity: 0.4 }} />
            </div>
            
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", marginTop: "6px" }}>
              {travel && userLocation && (
                <a
                  href={`https://www.google.com/maps/dir/?api=1&origin=${userLocation.lat},${userLocation.lng}&destination=${b.lat},${b.lng}&travelmode=driving`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.3rem",
                    textDecoration: "none",
                    background: "rgba(83,43,136,0.15)",
                    border: "1px solid rgba(83,43,136,0.35)",
                    borderRadius: "20px",
                    padding: "2px 8px",
                    transition: "background 0.15s",
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(83,43,136,0.3)")}
                  onMouseLeave={(e) => (e.currentTarget.style.background = "rgba(83,43,136,0.15)")}
                >
                  <MapPin size={11} color="var(--accent-primary)" />
                  <span style={{ fontSize: "0.72rem", fontWeight: 600, color: "var(--accent-primary)" }}>
                    {travel.distance} · {travel.duration}
                  </span>
                </a>
              )}
              <div style={{ display: "flex", alignItems: "center", gap: "0.3rem" }}>
                <Calendar size={12} color="var(--text-secondary)" />
                <span style={{ fontSize: "0.72rem", color: "var(--text-secondary)" }}>{b.obsDt.split(" ")[0]}</span>
              </div>
              {b.howMany != null && (
                <div style={{ display: "flex", alignItems: "center", gap: "0.3rem" }}>
                  <Hash size={12} color="var(--accent-secondary)" />
                  <span style={{ fontSize: "0.72rem", color: "var(--text-secondary)" }}>Count: {b.howMany}</span>
                </div>
              )}
            </div>
          </a>
        );
      })}
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

