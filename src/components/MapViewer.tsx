"use client";

import React, { useState, useMemo, useEffect } from "react";
import { APIProvider, Map as GoogleMap, AdvancedMarker, Pin, InfoWindow } from "@vis.gl/react-google-maps";
import { EBirdObservation } from "@/lib/types";
import { getBirdImage } from "@/lib/getBirdImage";

interface Props {
  data: EBirdObservation[];
  apiKey: string;
  onLocationSelect?: (location: string, lat?: number, lng?: number) => void;
  onShowLive?: (location: string, lat: number, lng: number) => void;
}

// Subcomponent to handle lazy-loading the bird image
function BirdListItem({ obs, totalSightings, latestDate, maxCount, onImageClick }: { obs: EBirdObservation, totalSightings: number, latestDate: string, maxCount: number | string, onImageClick: (url: string) => void }) {
  const [imgUrl, setImgUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    getBirdImage(obs.commonName, obs.scientificName).then((url) => {
      if (isMounted) {
        setImgUrl(url);
        setLoading(false);
      }
    });
    return () => { isMounted = false; };
  }, [obs.commonName, obs.scientificName]);

  return (
    <div style={{ 
      display: "flex", 
      gap: "12px", 
      padding: "12px", 
      borderBottom: "1px solid rgba(0,0,0,0.1)",
      alignItems: "center"
    }}>
      <div style={{ 
        width: "60px", 
        height: "60px", 
        borderRadius: "8px", 
        backgroundColor: "#f0f0f0",
        overflow: "hidden",
        flexShrink: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center"
      }}>
        {loading ? (
          <span style={{ fontSize: "10px", color: "#888" }}>Loading...</span>
        ) : imgUrl ? (
          <img 
            src={imgUrl} 
            alt={obs.commonName} 
            style={{ width: "100%", height: "100%", objectFit: "cover", cursor: "zoom-in" }} 
            onClick={() => onImageClick(imgUrl)}
          />
        ) : (
          <span style={{ fontSize: "20px" }}>🐦</span>
        )}
      </div>
      <div style={{ flex: 1 }}>
        <h4 style={{ margin: "0 0 4px 0", fontWeight: "bold", fontSize: "14px", color: "#111" }}>{obs.commonName}</h4>
        <p style={{ margin: 0, fontSize: "12px", color: "#555", fontStyle: "italic" }}>{obs.scientificName}</p>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: "6px" }}>
          <span style={{ fontSize: "11px", color: "#666" }}>
            {totalSightings > 1 ? `Seen ${totalSightings} times (Last: ${latestDate})` : latestDate}
          </span>
          <span style={{ fontSize: "11px", color: "#059669", fontWeight: "bold" }}>
            {totalSightings > 1 ? `Max Count: ${maxCount}` : `Count: ${obs.count}`}
          </span>
        </div>
      </div>
    </div>
  );
}

export default function MapViewer({ data, apiKey, onLocationSelect, onShowLive }: Props) {
  const [selectedCluster, setSelectedCluster] = useState<any | null>(null);
  const [zoomedImage, setZoomedImage] = useState<string | null>(null);

  // Group sightings by location to avoid rendering thousands of overlapping markers
  const clusteredData = useMemo(() => {
    const map = new Map<string, { lat: number; lng: number; count: number; name: string; obs: EBirdObservation[] }>();
    
    data.forEach((obs) => {
      const key = `${obs.latitude.toFixed(4)},${obs.longitude.toFixed(4)}`;
      if (!map.has(key)) {
        map.set(key, { lat: obs.latitude, lng: obs.longitude, count: 0, name: obs.location, obs: [] });
      }
      const entry = map.get(key)!;
      entry.count += 1;
      entry.obs.push(obs);
    });

    return Array.from(map.values());
  }, [data]);

  // Center on US by default if no data, else center on first data point
  const defaultCenter = useMemo(() => {
    if (clusteredData.length > 0) {
      return { lat: clusteredData[0].lat, lng: clusteredData[0].lng };
    }
    return { lat: 39.8283, lng: -98.5795 };
  }, [clusteredData]);

  const uniqueSpeciesAtLocation = useMemo(() => {
    if (!selectedCluster) return [];
    
    const speciesMap = new Map<string, { latestDate: string; maxCount: number | string; totalSightings: number; repObs: EBirdObservation }>();
    
    selectedCluster.obs.forEach((obs: EBirdObservation) => {
      if (!speciesMap.has(obs.commonName)) {
        speciesMap.set(obs.commonName, { 
          latestDate: obs.date, 
          maxCount: obs.count === 'X' ? 'X' : (parseInt(obs.count) || 0), 
          totalSightings: 1,
          repObs: obs 
        });
      } else {
        const entry = speciesMap.get(obs.commonName)!;
        entry.totalSightings += 1;
        
        // Update max count
        if (obs.count !== 'X') {
          const countNum = parseInt(obs.count) || 0;
          if (entry.maxCount === 'X' || countNum > (entry.maxCount as number)) {
            entry.maxCount = countNum;
          }
        }
        
        // Update latest date 
        if (new Date(obs.date) > new Date(entry.latestDate)) {
            entry.latestDate = obs.date;
        }
      }
    });
    
    return Array.from(speciesMap.values()).sort((a,b) => a.repObs.commonName.localeCompare(b.repObs.commonName));
  }, [selectedCluster]);

  if (!apiKey) {
    return (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--bg-secondary)", color: "var(--text-secondary)" }}>
        <p>Please configure NEXT_PUBLIC_GOOGLE_MAPS_API_KEY in .env.local to view the map.</p>
      </div>
    );
  }

  return (
    <div style={{ width: "100%", height: "100%" }}>
        <GoogleMap
          defaultCenter={defaultCenter}
          defaultZoom={4}
          mapId="birdmapping_map_id"
          disableDefaultUI={true}
          style={{ width: "100%", height: "100%" }}
        >
          {clusteredData.map((cluster, idx) => (
            <AdvancedMarker
              key={idx}
              position={{ lat: cluster.lat, lng: cluster.lng }}
              onClick={() => {
                setSelectedCluster(cluster);
                if (onLocationSelect) onLocationSelect(cluster.name, cluster.lat, cluster.lng);
              }}
              zIndex={selectedCluster?.name === cluster.name ? 100 : 1}
            >
              <div style={{
                width: `${Math.min(30 + (cluster.count * 0.5), 50)}px`,
                height: `${Math.min(30 + (cluster.count * 0.5), 50)}px`,
                background: "var(--accent-primary)",
                border: "2px solid rgba(255, 255, 255, 0.9)",
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "white",
                fontWeight: "bold",
                fontSize: "13px",
                boxShadow: "0 4px 6px rgba(0,0,0,0.3)",
                backdropFilter: "blur(4px)",
                transition: "all 0.2s ease-in-out",
                cursor: "pointer",
                transform: selectedCluster?.name === cluster.name ? "scale(1.2)" : "scale(1)",
              }}>
                {cluster.count}
              </div>
            </AdvancedMarker>
          ))}

          {selectedCluster && (
            <InfoWindow
              position={{ lat: selectedCluster.lat, lng: selectedCluster.lng }}
              onCloseClick={() => {
                setSelectedCluster(null);
                if (onLocationSelect) onLocationSelect("", undefined, undefined);
              }}
              headerContent={selectedCluster.name}
              maxWidth={320}
            >
              <div style={{ color: "black", maxHeight: "350px", overflowY: "auto", margin: "-12px", background: "#fff" }}>
                <div style={{ padding: "12px", background: "#f8fafc", borderBottom: "1px solid #e2e8f0", position: "sticky", top: 0, zIndex: 10, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <h3 style={{ margin: 0, fontSize: "14px", color: "#334155" }}>{uniqueSpeciesAtLocation.length} Unique Species</h3>
                  <button 
                    onClick={() => onShowLive && onShowLive(selectedCluster.name, selectedCluster.lat, selectedCluster.lng)}
                    style={{ 
                      fontSize: "11px", 
                      padding: "4px 8px", 
                      borderRadius: "12px", 
                      background: "rgba(16, 185, 129, 0.1)", 
                      color: "#059669", 
                      border: "1px solid rgba(16, 185, 129, 0.3)",
                      fontWeight: 600,
                      cursor: "pointer"
                    }}
                  >
                    Live Nearby 📡
                  </button>
                </div>
                {uniqueSpeciesAtLocation.map((item, i: number) => (
                  <BirdListItem 
                    key={i} 
                    obs={item.repObs} 
                    totalSightings={item.totalSightings}
                    latestDate={item.latestDate}
                    maxCount={item.maxCount}
                    onImageClick={setZoomedImage} 
                  />
                ))}
              </div>
            </InfoWindow>
          )}
        </GoogleMap>

        {zoomedImage && (
          <div 
            onClick={() => setZoomedImage(null)}
            style={{
              position: "fixed",
              top: 0, left: 0, right: 0, bottom: 0,
              backgroundColor: "rgba(0,0,0,0.85)",
              zIndex: 9999,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "zoom-out"
            }}
          >
            <img 
              src={zoomedImage} 
              alt="Zoomed Bird" 
              style={{
                maxWidth: "90vw",
                maxHeight: "90vh",
                borderRadius: "8px",
                boxShadow: "0 10px 25px rgba(0,0,0,0.5)"
              }} 
            />
          </div>
        )}
      </div>
  );
}
