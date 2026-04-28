"use client";

import { UploadCloud } from "lucide-react";
import React, { useCallback, useState } from "react";
import { parseEbirdCsv } from "@/lib/parseEbirdCsv";
import { EBirdObservation } from "@/lib/types";

interface Props {
  onDataLoaded: (data: EBirdObservation[]) => void;
}

export default function DataImporter({ onDataLoaded }: Props) {
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragging(true);
    } else if (e.type === "dragleave") {
      setIsDragging(false);
    }
  }, []);

  const handleDrop = useCallback(
    async (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);

      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
        await processFile(e.dataTransfer.files[0]);
      }
    },
    []
  );

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      await processFile(e.target.files[0]);
    }
  };

  const processFile = async (file: File) => {
    setIsLoading(true);
    setError(null);
    try {
      if (!file.name.endsWith(".csv")) {
        throw new Error("Please upload a valid CSV file.");
      }
      const data = await parseEbirdCsv(file);
      if (data.length === 0) {
        throw new Error("No valid observations found in the file.");
      }
      onDataLoaded(data);
    } catch (err: any) {
      setError(err.message || "Error processing file.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      className={`glass-panel p-6 border-dashed border-2 rounded-xl transition-all duration-300 flex flex-col items-center justify-center text-center p-8
        ${isDragging ? "border-emerald-500 bg-emerald-500/10" : "border-slate-600 hover:border-slate-500"}
      `}
      onDragEnter={handleDrag}
      onDragLeave={handleDrag}
      onDragOver={handleDrag}
      onDrop={handleDrop}
      style={{ padding: "2rem", borderStyle: "dashed", borderWidth: "2px", borderColor: isDragging ? "var(--accent-primary)" : "var(--border-color)", borderRadius: "var(--radius-md)", display: "flex", flexDirection: "column", alignItems: "center", gap: "1rem", cursor: "pointer", transition: "all 0.3s ease", position: "relative" }}
    >
      <input
        type="file"
        accept=".csv"
        onChange={handleFileChange}
        style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", opacity: 0, cursor: "pointer" }}
        title="Upload your MyEBirdData.csv"
      />
      <UploadCloud size={48} color={isDragging ? "var(--accent-primary)" : "var(--text-secondary)"} />
      <h3 style={{ margin: 0, color: "var(--text-primary)" }}>Upload eBird Data</h3>
      <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", margin: 0 }}>
        {isLoading ? "Processing..." : "Drag & drop your MyEBirdData.csv here, or click to select."}
      </p>
      {error && <p style={{ color: "var(--accent-secondary)", fontSize: "0.85rem", marginTop: "0.5rem" }}>{error}</p>}
    </div>
  );
}
