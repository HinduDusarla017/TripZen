import { useEffect, useRef } from 'react';
import L from 'leaflet';

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (character) => {
    const entities = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    };
    return entities[character];
  });
}

export default function ItineraryMap({
  destinationName,
  center,
  stops,
  activeStopTitle,
  onSelectStop,
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const layerGroupRef = useRef(null);
  const initialCenterRef = useRef(center || [15.335, 76.46]);

  useEffect(() => {
    if (!containerRef.current) return;

    const map = L.map(containerRef.current, {
      center: initialCenterRef.current,
      zoom: 12,
      scrollWheelZoom: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 18,
    }).addTo(map);

    const layerGroup = L.layerGroup().addTo(map);
    mapRef.current = map;
    layerGroupRef.current = layerGroup;

    return () => {
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const group = layerGroupRef.current;
    if (!map || !group || !stops?.length) return;

    group.clearLayers();

    const latLngs = stops.map((stop) => stop.coords);

    if (latLngs.length > 1) {
      L.polyline(latLngs, {
        color: '#0EA5E9',
        weight: 3.5,
        opacity: 0.85,
        dashArray: '8 6',
      }).addTo(group);
    }

    stops.forEach((stop, index) => {
      const isSelected = activeStopTitle === stop.title;
      const icon = L.divIcon({
        className: 'tripzen-marker',
        html: `
          <div style="
            width: ${isSelected ? '34px' : '28px'};
            height: ${isSelected ? '34px' : '28px'};
            border-radius: 9999px;
            background: ${isSelected ? '#0EA5E9' : '#0B1F3A'};
            color: #FFFFFF;
            border: 2.5px solid #FFFFFF;
            box-shadow: 0 6px 14px rgba(11, 31, 58, 0.35);
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: 700;
            font-size: 12px;
            font-family: 'Plus Jakarta Sans', sans-serif;
            transition: all 0.2s ease;
          ">${index + 1}</div>
        `,
        iconSize: [isSelected ? 34 : 28, isSelected ? 34 : 28],
        iconAnchor: [isSelected ? 17 : 14, isSelected ? 17 : 14],
      });

      const marker = L.marker(stop.coords, { icon }).addTo(group);
      marker.bindPopup(
        `<div style="font-family: Inter, sans-serif; min-width: 170px;">
          <p style="font-size: 11px; font-weight: 700; color: #0EA5E9; margin: 0 0 2px 0;">${escapeHtml(stop.time)}</p>
          <p style="font-size: 13px; font-weight: 700; color: #0B1F3A; margin: 0 0 4px 0;">${escapeHtml(stop.title)}</p>
          <p style="font-size: 11px; color: #475569; margin: 0;">${escapeHtml(stop.type)} · ${escapeHtml(stop.duration)}</p>
        </div>`
      );

      marker.on('click', () => {
        onSelectStop?.(stop.title);
      });

      if (isSelected) {
        marker.openPopup();
      }
    });

    if (activeStopTitle) {
      const target = stops.find((s) => s.title === activeStopTitle);
      if (target) {
        map.flyTo(target.coords, 13, { duration: 0.7 });
        return;
      }
    }

    if (latLngs.length === 1) {
      map.flyTo(latLngs[0], 13, { duration: 0.6 });
    } else {
      const bounds = L.latLngBounds(latLngs);
      map.fitBounds(bounds, { padding: [45, 45], maxZoom: 13 });
    }
  }, [stops, activeStopTitle, destinationName, onSelectStop]);

  return (
    <div className="relative w-full h-[360px] sm:h-[420px] rounded-2xl overflow-hidden border border-slate-200/90 shadow-inner bg-slate-100">
      <div ref={containerRef} className="w-full h-full" />
      <div className="absolute bottom-3 left-3 z-[20] px-3 py-1.5 rounded-full bg-white/95 backdrop-blur-md shadow-sm border border-slate-200/80 text-[11px] font-semibold text-[#0B1F3A]">
        {destinationName} · OpenStreetMap waypoints
      </div>
    </div>
  );
}
