"use client";

import React from "react";
import { Radio, X } from "lucide-react";
import LiveSightingList from "./LiveSightingList";

interface Props {
  lat: number;
  lng: number;
  locationName: string;
  onClose: () => void;
}

export default function NearbyBirds({ lat, lng, locationName, onClose }: Props) {
  return (
    <div
      style={{
        position: "fixed",
        bottom: "1.5rem",
        left: "50%",
        transform: "translateX(-50%)",
        width: "min(480px, calc(100vw - 2rem))",
        maxHeight: "55vh",
        background: "var(--bg-secondary)",
        border: "1px solid var(--glass-border)",
        borderRadius: "var(--radius-lg)",
        boxShadow: "0 16px 48px rgba(0,0,0,0.4)",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        zIndex: 1000,
        animation: "slideUp 0.3s ease",
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: "1rem 1.25rem",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          borderBottom: "1px solid var(--glass-border)",
          background: "rgba(83, 43, 136, 0.08)",
          flexShrink: 0,
        }}
      >
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.2rem" }}>
            <Radio size={16} color="var(--accent-primary)" />
            <span style={{ fontWeight: 700, fontSize: "0.95rem", color: "var(--text-primary)" }}>
              Live Nearby Sightings
            </span>
          </div>
          <p style={{ margin: 0, fontSize: "0.75rem", color: "var(--text-secondary)" }}>
            Within 25 km · last 14 days
          </p>
          <p
            style={{
              margin: "0.25rem 0 0 0",
              fontSize: "0.8rem",
              color: "var(--accent-primary)",
              fontWeight: 600,
              maxWidth: "300px",
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            📍 {locationName}
          </p>
        </div>
        <button
          onClick={onClose}
          aria-label="Close nearby sightings"
          style={{
            background: "none",
            border: "none",
            cursor: "pointer",
            color: "var(--text-secondary)",
            padding: "4px",
            borderRadius: "50%",
            display: "flex",
            alignItems: "center",
            flexShrink: 0,
          }}
        >
          <X size={18} />
        </button>
      </div>

      {/* Body */}
      <div style={{ overflowY: "auto", flex: 1, padding: "0.75rem" }}>
        <LiveSightingList lat={lat} lng={lng} maxResults={20} daysBack={14} />
      </div>

      <style>{`
        @keyframes slideUp {
          from { transform: translateX(-50%) translateY(20px); opacity: 0; }
          to   { transform: translateX(-50%) translateY(0);    opacity: 1; }
        }
      `}</style>
    </div>
  );
}
