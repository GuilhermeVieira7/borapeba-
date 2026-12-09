"use client";

import { useEffect, useRef } from "react";
import type { Map as LeafletMapInstance, LayerGroup } from "leaflet";
import { PARAUAPEBAS_CENTER } from "@/lib/geo";

export interface MapPoint {
  id: string;
  lat: number;
  lng: number;
  accuracy: number;
  label: string;
  simulado: boolean;
  selected?: boolean;
}

/**
 * Mapa interativo (OpenStreetMap via Leaflet) para o painel do professor.
 *
 * Carregado só no navegador, via import dinâmico, e só nesta rota autenticada e não
 * indexável. Os blocos do mapa vêm do OpenStreetMap; apenas as coordenadas já compartilhadas
 * pelos participantes são desenhadas.
 */
export function LeafletMap({ points, selectedId, onSelect }: { points: MapPoint[]; selectedId: string | null; onSelect?: (id: string) => void }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LeafletMapInstance | null>(null);
  const layerRef = useRef<LayerGroup | null>(null);
  const selectRef = useRef(onSelect);
  useEffect(() => {
    selectRef.current = onSelect;
  }, [onSelect]);

  // Inicializa o mapa uma vez.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const L = (await import("leaflet")).default;
      await import("leaflet/dist/leaflet.css");
      if (cancelled || !containerRef.current || mapRef.current) return;
      const map = L.map(containerRef.current, { attributionControl: true, zoomControl: true }).setView(
        [PARAUAPEBAS_CENTER.lat, PARAUAPEBAS_CENTER.lng],
        12,
      );
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: "© OpenStreetMap",
      }).addTo(map);
      layerRef.current = L.layerGroup().addTo(map);
      mapRef.current = map;
      // Pequeno atraso para o container ganhar tamanho.
      setTimeout(() => map.invalidateSize(), 60);
    })();
    return () => {
      cancelled = true;
      mapRef.current?.remove();
      mapRef.current = null;
      layerRef.current = null;
    };
  }, []);

  // Redesenha os marcadores quando os pontos mudam.
  useEffect(() => {
    (async () => {
      const L = (await import("leaflet")).default;
      const layer = layerRef.current;
      const map = mapRef.current;
      if (!layer || !map) return;
      layer.clearLayers();
      const bounds: [number, number][] = [];
      for (const p of points) {
        const color = p.simulado ? "#2dd4bf" : "#f59e0b";
        const active = p.id === selectedId;
        L.circle([p.lat, p.lng], {
          radius: Math.max(20, p.accuracy),
          color,
          weight: 1,
          fillColor: color,
          fillOpacity: 0.12,
        }).addTo(layer);
        const marker = L.circleMarker([p.lat, p.lng], {
          radius: active ? 9 : 6,
          color: "#09090b",
          weight: 2,
          fillColor: color,
          fillOpacity: 1,
        })
          .addTo(layer)
          .bindPopup(`<b>${escapeHtml(p.label)}</b><br>± ${Math.round(p.accuracy)} m${p.simulado ? " · simulado" : ""}`);
        marker.on("click", () => selectRef.current?.(p.id));
        if (active) marker.openPopup();
        bounds.push([p.lat, p.lng]);
      }
      if (bounds.length === 1) map.setView(bounds[0], 15);
      else if (bounds.length > 1) map.fitBounds(bounds, { padding: [40, 40], maxZoom: 15 });
    })();
  }, [points, selectedId]);

  return <div ref={containerRef} className="h-full w-full" role="application" aria-label="Mapa interativo das localizações compartilhadas" />;
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] ?? c);
}
