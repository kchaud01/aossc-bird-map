"use client";

import React, { useMemo } from "react";
import { EBirdObservation } from "@/lib/types";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, AreaChart, Area } from "recharts";
import { MapPin, Bird, Calendar, TrendingUp, Hash } from "lucide-react";

interface Props {
  data: EBirdObservation[];
}

export default function Dashboard({ data }: Props) {
  const stats = useMemo(() => {
    const uniqueSpecies = new Set(data.map((d) => d.scientificName));
    const uniqueLocations = new Set(data.map((d) => d.location));
    
    // Process top locations
    const locationCounts: Record<string, number> = {};
    let totalIndividualBirds = 0;
    const yearCounts: Record<string, number> = {};
    const speciesCounts: Record<string, number> = {};

    data.forEach((d) => {
      locationCounts[d.location] = (locationCounts[d.location] || 0) + 1;
      
      const countNum = parseInt(d.count, 10);
      if (!isNaN(countNum)) {
        totalIndividualBirds += countNum;
      }

      const yearMatch = d.date.match(/\b(20\d{2}|19\d{2})\b/);
      if (yearMatch) {
        const year = yearMatch[0];
        yearCounts[year] = (yearCounts[year] || 0) + 1;
      }

      speciesCounts[d.commonName] = (speciesCounts[d.commonName] || 0) + 1;
    });
    
    const topLocations = Object.entries(locationCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, value]) => ({ name: name.length > 15 ? name.substring(0, 15) + "..." : name, value }));

    const sightingsTimeline = Object.entries(yearCounts)
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([name, value]) => ({ name, value }));

    const topSpecies = Object.entries(speciesCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, value]) => ({ name: name.length > 15 ? name.substring(0, 15) + "..." : name, value }));

    return {
      speciesCount: uniqueSpecies.size,
      locationCount: uniqueLocations.size,
      topLocations,
      totalSightings: data.length,
      totalIndividualBirds,
      sightingsTimeline,
      topSpecies,
      recentSightings: [...data].sort((a, b) => {
        const dateA = new Date(a.date).getTime();
        const dateB = new Date(b.date).getTime();
        return dateB - dateA;
      }).slice(0, 20)
    };
  }, [data]);

  if (data.length === 0) return null;

  return (
    <div className="glass-panel animate-fade-in" style={{ padding: "1.5rem", display: "flex", flexDirection: "column", gap: "1.5rem" }}>
      <div>
        <h2 style={{ fontSize: "1.5rem", marginBottom: "1rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <Bird color="var(--accent-primary)" /> Dashboard
        </h2>
        
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "1rem" }}>
          <div style={{ background: "rgba(0,0,0,0.03)", padding: "1rem", borderRadius: "var(--radius-md)", border: "1px solid var(--border-color)" }}>
            <p style={{ color: "var(--text-secondary)", fontSize: "0.75rem", marginBottom: "0.25rem" }}>Unique Species</p>
            <p style={{ fontSize: "1.5rem", fontWeight: 700, fontFamily: "Outfit", margin: 0, color: "var(--accent-primary)" }}>{stats.speciesCount}</p>
          </div>
          <div style={{ background: "rgba(0,0,0,0.03)", padding: "1rem", borderRadius: "var(--radius-md)", border: "1px solid var(--border-color)" }}>
            <p style={{ color: "var(--text-secondary)", fontSize: "0.75rem", marginBottom: "0.25rem" }}>Total Birds</p>
            <p style={{ fontSize: "1.5rem", fontWeight: 700, fontFamily: "Outfit", margin: 0, color: "var(--accent-secondary)" }}>{stats.totalIndividualBirds.toLocaleString()}</p>
          </div>
          <div style={{ background: "rgba(0,0,0,0.03)", padding: "1rem", borderRadius: "var(--radius-md)", border: "1px solid var(--border-color)" }}>
            <p style={{ color: "var(--text-secondary)", fontSize: "0.75rem", marginBottom: "0.25rem" }}>Total Sightings</p>
            <p style={{ fontSize: "1.5rem", fontWeight: 700, fontFamily: "Outfit", margin: 0, color: "var(--accent-primary)" }}>{stats.totalSightings.toLocaleString()}</p>
          </div>
        </div>
      </div>

      <div>
        <h3 style={{ fontSize: "1.1rem", marginBottom: "1rem", display: "flex", alignItems: "center", gap: "0.5rem", color: "var(--text-primary)" }}>
          <TrendingUp size={18} /> Sightings Timeline
        </h3>
        <div style={{ width: "100%", height: 160 }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={stats.sightingsTimeline} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--glass-border)" vertical={false} />
              <XAxis dataKey="name" tick={{ fill: "var(--text-secondary)", fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "var(--text-secondary)", fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip 
                contentStyle={{ backgroundColor: "var(--bg-secondary)", borderColor: "var(--glass-border)", borderRadius: "8px", color: "#fff" }}
                itemStyle={{ color: "var(--accent-secondary)" }}
              />
              <Area type="monotone" dataKey="value" stroke="var(--accent-secondary)" fill="var(--accent-secondary)" fillOpacity={0.3} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
        <div>
          <h3 style={{ fontSize: "1.1rem", marginBottom: "1rem", display: "flex", alignItems: "center", gap: "0.5rem", color: "var(--text-primary)" }}>
            <MapPin size={18} /> Top Locations
          </h3>
          <div style={{ width: "100%", height: 160 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.topLocations} layout="vertical" margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--glass-border)" horizontal={false} />
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" width={80} tick={{ fill: "var(--text-secondary)", fontSize: 10 }} axisLine={false} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: "var(--bg-secondary)", borderColor: "var(--border-color)", borderRadius: "8px", color: "var(--text-primary)" }}
                  itemStyle={{ color: "var(--accent-primary)" }}
                />
                <Bar dataKey="value" fill="var(--accent-primary)" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div>
          <h3 style={{ fontSize: "1.1rem", marginBottom: "1rem", display: "flex", alignItems: "center", gap: "0.5rem", color: "var(--text-primary)" }}>
            <Hash size={18} /> Top Species
          </h3>
          <div style={{ width: "100%", height: 160 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.topSpecies} layout="vertical" margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--glass-border)" horizontal={false} />
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" width={80} tick={{ fill: "var(--text-secondary)", fontSize: 10 }} axisLine={false} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: "var(--bg-secondary)", borderColor: "var(--border-color)", borderRadius: "8px", color: "var(--text-primary)" }}
                  itemStyle={{ color: "var(--accent-secondary)" }}
                />
                <Bar dataKey="value" fill="var(--accent-secondary)" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
      
      <div style={{ overflow: "hidden", display: "flex", flexDirection: "column", gap: "0.5rem" }}>
         <h3 style={{ fontSize: "1.1rem", marginBottom: "0.5rem", display: "flex", alignItems: "center", gap: "0.5rem", color: "var(--text-primary)" }}>
          <Calendar size={18} /> Recent Sightings
        </h3>
        <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", maxHeight: "200px", overflowY: "auto", paddingRight: "0.5rem" }}>
          {stats.recentSightings.map((obs, idx) => (
            <div key={idx} style={{ padding: "0.75rem", background: "rgba(0,0,0,0.02)", borderRadius: "var(--radius-md)", border: "1px solid var(--border-color)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <p style={{ fontWeight: 600, fontSize: "0.95rem", margin: "0 0 0.2rem 0" }}>{obs.commonName}</p>
                <p style={{ fontSize: "0.75rem", color: "var(--text-secondary)", margin: 0 }}>{obs.location}</p>
              </div>
              <div style={{ textAlign: "right" }}>
                <p style={{ fontSize: "0.8rem", color: "var(--accent-primary)", margin: "0 0 0.2rem 0" }}>{obs.date}</p>
                <p style={{ fontSize: "0.75rem", color: "var(--text-secondary)", margin: 0 }}>Count: {obs.count}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
