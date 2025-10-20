import { useEffect, useRef, useState } from 'react';
import maplibregl, { Map as MapLibreMap, Popup } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import type { FeatureCollection } from 'geojson';

interface MapProps {
  /**
   * GeoJSON FeatureCollection of protected areas to display
   */
  features?: FeatureCollection;

  /**
   * Initial center coordinates [longitude, latitude]
   * Default: [-111, 45] (centered on Yellowstone area)
   */
  center?: [number, number];

  /**
   * Initial zoom level
   * Default: 6
   */
  zoom?: number;

  /**
   * Map container CSS class
   */
  className?: string;
}

/**
 * Map component using MapLibre GL JS
 * Displays protected areas on an interactive map with OpenStreetMap base layer
 */
export function Map({
  features,
  center = [-111, 45],
  zoom = 6,
  className = 'h-full w-full',
}: MapProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<MapLibreMap | null>(null);
  const popup = useRef<Popup | null>(null);
  const [mapLoaded, setMapLoaded] = useState(false);

  // Initialize map
  useEffect(() => {
    if (!mapContainer.current || map.current) return;

    map.current = new maplibregl.Map({
      container: mapContainer.current,
      style: {
        version: 8,
        sources: {
          osm: {
            type: 'raster',
            tiles: [
              'https://a.tile.openstreetmap.org/{z}/{x}/{y}.png',
              'https://b.tile.openstreetmap.org/{z}/{x}/{y}.png',
              'https://c.tile.openstreetmap.org/{z}/{x}/{y}.png',
            ],
            tileSize: 256,
            attribution:
              '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
          },
        },
        layers: [
          {
            id: 'osm',
            type: 'raster',
            source: 'osm',
            minzoom: 0,
            maxzoom: 19,
          },
        ],
      },
      center,
      zoom,
    });

    // Add navigation controls
    map.current.addControl(new maplibregl.NavigationControl(), 'top-right');

    // Add scale control
    map.current.addControl(
      new maplibregl.ScaleControl({
        maxWidth: 100,
        unit: 'metric',
      }),
      'bottom-left',
    );

    // Initialize popup
    popup.current = new maplibregl.Popup({
      closeButton: true,
      closeOnClick: false,
    });

    map.current.on('load', () => {
      setMapLoaded(true);
    });

    return () => {
      map.current?.remove();
      map.current = null;
    };
  }, [center, zoom]);

  // Add GeoJSON source and layer when features are loaded
  useEffect(() => {
    if (!map.current || !mapLoaded || !features) return;

    const mapInstance = map.current;

    // Remove existing source and layers
    if (mapInstance.getLayer('protected-areas-fill')) {
      mapInstance.removeLayer('protected-areas-fill');
    }
    if (mapInstance.getLayer('protected-areas-outline')) {
      mapInstance.removeLayer('protected-areas-outline');
    }
    if (mapInstance.getSource('protected-areas')) {
      mapInstance.removeSource('protected-areas');
    }

    // Add GeoJSON source
    mapInstance.addSource('protected-areas', {
      type: 'geojson',
      data: features,
    });

    // Add fill layer
    mapInstance.addLayer({
      id: 'protected-areas-fill',
      type: 'fill',
      source: 'protected-areas',
      paint: {
        'fill-color': [
          'match',
          ['get', 'protectionType'],
          'NATIONAL_PARK',
          '#2E7D32',
          'WILDLIFE_REFUGE',
          '#1565C0',
          'WILDERNESS_AREA',
          '#6A1B9A',
          'MARINE_PROTECTED_AREA',
          '#00838F',
          'CONSERVATION_AREA',
          '#558B2F',
          '#757575', // default
        ],
        'fill-opacity': 0.6,
      },
    });

    // Add outline layer
    mapInstance.addLayer({
      id: 'protected-areas-outline',
      type: 'line',
      source: 'protected-areas',
      paint: {
        'line-color': '#000000',
        'line-width': 1,
        'line-opacity': 0.8,
      },
    });

    // Add click handler for popups
    const handleClick = (e: maplibregl.MapLayerMouseEvent) => {
      if (!e.features || e.features.length === 0 || !popup.current) return;

      const feature = e.features[0];
      const { name, protectionType, protectionStatus, areaSqKm } = feature.properties as {
        name: string;
        protectionType: string;
        protectionStatus: string;
        areaSqKm: number | null;
      };

      const popupHtml = `
        <div class="p-3 min-w-[200px]">
          <h3 class="text-lg font-semibold mb-2">${name}</h3>
          <p class="text-sm text-gray-700 mb-1">
            <strong>Type:</strong> ${protectionType.replace(/_/g, ' ')}
          </p>
          <p class="text-sm text-gray-700 mb-1">
            <strong>Status:</strong> ${protectionStatus}
          </p>
          ${areaSqKm ? `<p class="text-sm text-gray-700"><strong>Area:</strong> ${areaSqKm.toFixed(2)} km²</p>` : ''}
        </div>
      `;

      popup.current.setLngLat(e.lngLat).setHTML(popupHtml).addTo(mapInstance);
    };

    mapInstance.on('click', 'protected-areas-fill', handleClick);

    // Change cursor on hover
    const handleMouseEnter = () => {
      mapInstance.getCanvas().style.cursor = 'pointer';
    };

    const handleMouseLeave = () => {
      mapInstance.getCanvas().style.cursor = '';
    };

    mapInstance.on('mouseenter', 'protected-areas-fill', handleMouseEnter);
    mapInstance.on('mouseleave', 'protected-areas-fill', handleMouseLeave);

    return () => {
      mapInstance.off('click', 'protected-areas-fill', handleClick);
      mapInstance.off('mouseenter', 'protected-areas-fill', handleMouseEnter);
      mapInstance.off('mouseleave', 'protected-areas-fill', handleMouseLeave);
    };
  }, [mapLoaded, features]);

  return (
    <div
      ref={mapContainer}
      className={className}
      role="application"
      aria-label="Interactive map of protected areas"
    />
  );
}
