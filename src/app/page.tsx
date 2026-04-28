"use client";

import React, { useState, useMemo, useEffect } from "react";
import MapViewer from "@/components/MapViewer";
import Dashboard from "@/components/Dashboard";
import DataImporter from "@/components/DataImporter";
import { EBirdObservation } from "@/lib/types";
import localforage from "localforage";

export default function Home() {
  const [data, setData] = useState<EBirdObservation[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [yearFilter, setYearFilter] = useState("");
  const [selectedLocation, setSelectedLocation] = useState("");
  const [isInitializing, setIsInitializing] = useState(true);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(true);

  useEffect(() => {
    localforage.getItem<EBirdObservation[]>("birdData").then((savedData) => {
      if (savedData && savedData.length > 0) {
        setData(savedData);
      }
      setIsInitializing(false);
    }).catch(() => setIsInitializing(false));
  }, []);

  const handleDataLoaded = async (newData: EBirdObservation[]) => {
    setData(newData);
    await localforage.setItem("birdData", newData);
    setIsMobileSidebarOpen(false); // Hide dashboard to show the map
  };

  const clearData = async () => {
    setData([]);
    await localforage.removeItem("birdData");
    setIsMobileSidebarOpen(true); // Open dashboard to show upload
  };

  const availableYears = useMemo(() => {
    const years = new Set<string>();
    data.forEach(d => {
      const match = d.date.match(/\b(20\d{2}|19\d{2})\b/);
      if (match) years.add(match[0]);
    });
    return Array.from(years).sort((a, b) => b.localeCompare(a));
  }, [data]);

  const filteredData = useMemo(() => {
    return data.filter(obs => {
      const q = searchQuery.toLowerCase();
      const matchQuery = q === "" || 
        obs.commonName.toLowerCase().includes(q) ||
        obs.scientificName.toLowerCase().includes(q) ||
        obs.location.toLowerCase().includes(q);
      
      const matchYear = yearFilter === "" || obs.date.includes(yearFilter);

      return matchQuery && matchYear;
    });
  }, [data, searchQuery, yearFilter]);

  const dashboardData = useMemo(() => {
    if (!selectedLocation) return filteredData;
    return filteredData.filter(obs => obs.location === selectedLocation);
  }, [filteredData, selectedLocation]);

  // The Google Maps API key from env
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "";

  return (
    <main className="app-container">
      {isInitializing ? (
        <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <p style={{ color: "var(--accent-primary)" }}>Loading your map...</p>
        </div>
      ) : (
        <>
          <div className="map-container">
            <MapViewer data={filteredData} apiKey={apiKey} onLocationSelect={setSelectedLocation} />
          </div>

      <div className={`sidebar-container ${!isMobileSidebarOpen ? 'mobile-hidden' : ''}`}>
        {data.length === 0 ? (
          <div className="animate-fade-in" style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            <div className="glass-panel" style={{ padding: "2rem", textAlign: "center" }}>
              <img src="/logo.png" alt="AOSSC Logo" style={{ height: "160px", marginBottom: "1.5rem", objectFit: "contain", display: "inline-block" }} />
              <p style={{ color: "var(--text-secondary)", marginBottom: "1.5rem" }}>
                Visualize your eBird sightings on a beautiful interactive map.
              </p>
              <DataImporter onDataLoaded={handleDataLoaded} />
            </div>
          </div>
        ) : (
          <>
            <div className="glass-panel animate-fade-in" style={{ padding: "1.5rem", display: "flex", flexDirection: "column", gap: "1rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <img src="/logo.png" alt="AOSSC Logo" style={{ height: "80px", objectFit: "contain" }} />
                <button 
                  onClick={clearData}
                  className="btn-primary"
                  style={{ padding: "8px 16px", fontSize: "0.85rem" }}
                >
                  Upload New Data
                </button>
              </div>
              <div style={{ display: "flex", gap: "0.5rem" }}>
                <input 
                  type="text" 
                  placeholder="Search species or location..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{ 
                    flex: 1, 
                    padding: "8px 12px", 
                    borderRadius: "var(--radius-md)", 
                    border: "1px solid var(--border-color)", 
                    background: "rgba(255,255,255,0.5)",
                    color: "var(--text-primary)"
                  }}
                />
                <select 
                  value={yearFilter}
                  onChange={(e) => setYearFilter(e.target.value)}
                  style={{ 
                    padding: "8px 12px", 
                    borderRadius: "var(--radius-md)", 
                    border: "1px solid var(--border-color)", 
                    background: "rgba(255,255,255,0.5)",
                    color: "var(--text-primary)",
                    minWidth: "100px"
                  }}
                >
                  <option value="">All Years</option>
                  {availableYears.map(y => (
                    <option key={y} value={y}>{y}</option>
                  ))}
                </select>
              </div>
            </div>
            <Dashboard data={dashboardData} />
          </>
        )}
      </div>

      {data.length > 0 && !isInitializing && (
        <button 
          className="btn-primary mobile-toggle-btn"
          onClick={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
          style={{ padding: "12px 24px", borderRadius: "9999px", fontWeight: "bold" }}
        >
          {isMobileSidebarOpen ? "Hide Dashboard" : "View Dashboard"}
        </button>
      )}

      </>
      )}
    </main>
  );
}
