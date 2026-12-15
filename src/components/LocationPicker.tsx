import { useEffect, useRef, useState } from 'react';
import {
  Crosshair,
  MapPin,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import {
  RESTAURANT_CONFIG,
  type Language,
} from '../config/restaurantConfig';
import { getCopy } from '../config/translations';
import {
  resolveDeliveryZone,
  type DeliveryZone,
  type PickedLocation,
} from '../utils/orderLogic';

interface LeafletMapInstance {
  setView: (center: [number, number], zoom: number) => LeafletMapInstance;
  invalidateSize?: () => void;
  on: (event: string, handler: (e: { latlng: { lat: number; lng: number } }) => void) => void;
  remove: () => void;
}

interface LeafletMarkerInstance {
  addTo: (map: LeafletMapInstance) => LeafletMarkerInstance;
  setLatLng: (coords: [number, number]) => void;
  getLatLng: () => { lat: number; lng: number };
  on: (event: string, handler: () => void) => void;
  bindPopup?: (content: string) => LeafletMarkerInstance;
}

interface LeafletCircleInstance {
  addTo: (map: LeafletMapInstance) => LeafletCircleInstance;
  remove?: () => void;
}

interface LeafletGlobal {
  map: (el: HTMLElement, options?: Record<string, unknown>) => LeafletMapInstance;
  tileLayer: (url: string, options?: Record<string, unknown>) => { addTo: (map: LeafletMapInstance) => void };
  marker: (coords: [number, number], options?: Record<string, unknown>) => LeafletMarkerInstance;
  circle?: (coords: [number, number], options?: Record<string, unknown>) => LeafletCircleInstance;
  divIcon: (options: Record<string, unknown>) => unknown;
}

declare global {
  interface Window {
    L?: LeafletGlobal;
  }
}

const LEAFLET_CSS_URL =
  'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css';
const LEAFLET_JS_URL =
  'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js';

let leafletLoadPromise: Promise<LeafletGlobal> | null = null;

function loadLeafletFromCdnjs(): Promise<LeafletGlobal> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('No window'));
  }
  if (window.L) {
    return Promise.resolve(window.L);
  }
  if (leafletLoadPromise) {
    return leafletLoadPromise;
  }

  leafletLoadPromise = new Promise<LeafletGlobal>((resolve, reject) => {
    if (!document.querySelector(`link[href="${LEAFLET_CSS_URL}"]`)) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = LEAFLET_CSS_URL;
      link.crossOrigin = 'anonymous';
      document.head.appendChild(link);
    }

    const existingScript = document.querySelector(
      `script[src="${LEAFLET_JS_URL}"]`
    ) as HTMLScriptElement | null;

    if (existingScript) {
      if (window.L) {
        resolve(window.L);
        return;
      }
      existingScript.addEventListener('load', () => {
        if (window.L) resolve(window.L);
        else reject(new Error('Leaflet failed to initialize'));
      });
      existingScript.addEventListener('error', () =>
        reject(new Error('Leaflet script failed to load'))
      );
      return;
    }

    const script = document.createElement('script');
    script.src = LEAFLET_JS_URL;
    script.async = true;
    script.crossOrigin = 'anonymous';
    script.onload = () => {
      if (window.L) resolve(window.L);
      else reject(new Error('Leaflet missing on window'));
    };
    script.onerror = () => {
      leafletLoadPromise = null;
      reject(new Error('Leaflet CDN unreachable'));
    };
    document.body.appendChild(script);
  });

  return leafletLoadPromise;
}

interface LocationPickerProps {
  lang: Language;
  pickedLocation: PickedLocation | null;
  onChangeLocation: (coords: PickedLocation) => void;
  addressText: string;
  onChangeAddressText: (text: string) => void;
  zones: DeliveryZone[];
  fallbackDeliveryFee: number;
}

export function LocationPicker({
  lang,
  pickedLocation,
  onChangeLocation,
  addressText,
  onChangeAddressText,
  zones,
  fallbackDeliveryFee,
}: LocationPickerProps) {
  const copy = getCopy(lang);
  const restaurantLoc = RESTAURANT_CONFIG.restaurantLocation;
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<LeafletMapInstance | null>(null);
  const markerRef = useRef<LeafletMarkerInstance | null>(null);
  const circlesRef = useRef<LeafletCircleInstance[]>([]);
  const onChangeLocationRef = useRef(onChangeLocation);
  onChangeLocationRef.current = onChangeLocation;

  const [mapStatus, setMapStatus] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle');
  const [geoLoading, setGeoLoading] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);

  const zoneResolution = resolveDeliveryZone({
    pickedLocation,
    restaurantLocation: restaurantLoc,
    zones,
    fallbackFeeEgp: fallbackDeliveryFee,
  });
  const isOutOfRadius = pickedLocation !== null && zoneResolution.outsideZones;

  // Initialize Leaflet map centered on the restaurant when mounted inside checkout
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    let cancelled = false;
    let resizeTimer: number | undefined;
    setMapStatus('loading');

    loadLeafletFromCdnjs()
      .then((L) => {
        if (cancelled || !mapContainerRef.current) return;

        const centerLat = restaurantLoc.lat;
        const centerLng = restaurantLoc.lng;
        const pinStartLat = pickedLocation?.lat ?? restaurantLoc.lat;
        const pinStartLng = pickedLocation?.lng ?? restaurantLoc.lng;

        const map = L.map(mapContainerRef.current, {
          center: [
            pickedLocation?.lat ?? centerLat,
            pickedLocation?.lng ?? centerLng,
          ],
          zoom: 14,
        });

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 19,
          attribution:
            '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        }).addTo(map);

        // Fixed restaurant marker
        const restaurantIcon = L.divIcon({
          className: 'moods-restaurant-pin',
          html: `<div style="padding:4px 8px;border-radius:9999px;background:#1B1B1F;color:#F5B700;border:2px solid #F5B700;font-weight:800;font-size:11px;white-space:nowrap;box-shadow:0 4px 12px rgba(0,0,0,0.35);">MOODS</div>`,
          iconSize: [64, 26],
          iconAnchor: [32, 13],
        });

        const restaurantMarker = L.marker([centerLat, centerLng], {
          draggable: false,
          icon: restaurantIcon,
          title: restaurantLoc.nameAr,
        }).addTo(map);

        if (typeof restaurantMarker.bindPopup === 'function') {
          restaurantMarker.bindPopup(
            `<div style="text-align:right;font-family:Cairo,sans-serif;"><strong>${restaurantLoc.nameAr}</strong><br/>${restaurantLoc.streetAr}<br/><span dir="ltr">${restaurantLoc.phone}</span></div>`
          );
        }

        // Draggable customer pin starting at restaurant coordinates
        const customerPinIcon = L.divIcon({
          className: 'moods-map-pin',
          html: `<div style="width:32px;height:32px;border-radius:9999px 9999px 9999px 0;background:#DF3E20;border:3px solid #FFF6E9;transform:rotate(-45deg);box-shadow:0 6px 14px rgba(0,0,0,0.35);display:flex;align-items:center;justify-content:center;"><div style="width:10px;height:10px;border-radius:9999px;background:#F5B700;transform:rotate(45deg);"></div></div>`,
          iconSize: [32, 32],
          iconAnchor: [16, 32],
        });

        const customerMarker = L.marker([pinStartLat, pinStartLng], {
          draggable: true,
          icon: customerPinIcon,
        }).addTo(map);

        customerMarker.on('dragend', () => {
          const pos = customerMarker.getLatLng();
          onChangeLocationRef.current({
            lat: Number(pos.lat.toFixed(6)),
            lng: Number(pos.lng.toFixed(6)),
          });
        });

        map.on('click', (e) => {
          const coords = {
            lat: Number(e.latlng.lat.toFixed(6)),
            lng: Number(e.latlng.lng.toFixed(6)),
          };
          customerMarker.setLatLng([coords.lat, coords.lng]);
          onChangeLocationRef.current(coords);
        });

        mapRef.current = map;
        markerRef.current = customerMarker;
        setMapStatus('ready');

        resizeTimer = window.setTimeout(() => {
          map.invalidateSize?.();
        }, 150);
      })
      .catch(() => {
        if (!cancelled) {
          setMapStatus('error');
        }
      });

    return () => {
      cancelled = true;
      if (resizeTimer) window.clearTimeout(resizeTimer);
    };
  }, [restaurantLoc]);

  // Render active zone boundary circles around MOODS Restaurant when zones exist
  useEffect(() => {
    const map = mapRef.current;
    const L = window.L;
    if (mapStatus !== 'ready' || !map || !L || typeof L.circle !== 'function') {
      return;
    }

    circlesRef.current.forEach((circle) => circle.remove?.());
    circlesRef.current = [];

    const activeZones = zones.filter(
      (z) => z.active && Number.isFinite(z.radiusKm) && z.radiusKm > 0
    );

    if (activeZones.length > 0) {
      activeZones.forEach((zone) => {
        const circle = L.circle?.([restaurantLoc.lat, restaurantLoc.lng], {
          radius: zone.radiusKm * 1000,
          color: '#DF3E20',
          weight: 1.5,
          opacity: 0.5,
          fillColor: '#FF5A3C',
          fillOpacity: 0.05,
        });
        if (circle) {
          circle.addTo(map);
          circlesRef.current.push(circle);
        }
      });
    }
  }, [mapStatus, zones, restaurantLoc]);

  // Cleanup map instance on unmount (when drawer closes or order type changes)
  useEffect(() => {
    return () => {
      circlesRef.current.forEach((circle) => circle.remove?.());
      circlesRef.current = [];
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        markerRef.current = null;
      }
    };
  }, []);

  // Sync external coordinate updates (e.g. from Geolocation) onto marker & map view
  useEffect(() => {
    if (!pickedLocation || !mapRef.current || !markerRef.current) return;
    markerRef.current.setLatLng([pickedLocation.lat, pickedLocation.lng]);
    mapRef.current.setView([pickedLocation.lat, pickedLocation.lng], 15);
  }, [pickedLocation]);

  const handleUseCurrentLocation = () => {
    setGeoError(null);

    if (!navigator.geolocation) {
      setGeoError(copy.locationPicker.geoUnsupported);
      return;
    }

    setGeoLoading(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setGeoLoading(false);
        const coords = {
          lat: Number(position.coords.latitude.toFixed(6)),
          lng: Number(position.coords.longitude.toFixed(6)),
        };
        onChangeLocation(coords);
      },
      (err) => {
        setGeoLoading(false);
        if (err.code === err.PERMISSION_DENIED) {
          setGeoError(copy.locationPicker.geoDenied);
        } else if (err.code === err.TIMEOUT) {
          setGeoError(copy.locationPicker.geoTimeout);
        } else {
          setGeoError(copy.locationPicker.geoUnavailable);
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  };

  return (
    <div
      id="location-picker"
      data-testid="location-picker-section"
      aria-labelledby="location-picker-heading"
      className="rounded-xl bg-[#FFF6E9]/70 border border-[#1B1B1F]/12 p-3.5 space-y-3"
    >
      <div className="flex flex-col gap-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h4
                id="location-picker-heading"
                className="font-display text-base font-extrabold text-[#1B1B1F]"
              >
                {copy.locationPicker.sectionTitle} *
              </h4>
              {pickedLocation && !isOutOfRadius && (
                <span
                  data-testid="location-selected-badge"
                  className="inline-flex items-center gap-1 text-xs font-extrabold text-emerald-700"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{copy.locationPicker.locationSetBadge}</span>
                </span>
              )}
            </div>
            <p className="text-xs text-[#1B1B1F]/70 mt-0.5">
              {copy.locationPicker.sectionSubtitle}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleUseCurrentLocation}
          disabled={geoLoading}
          data-testid="use-current-location-btn"
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#1B1B1F] hover:bg-[#25252B] disabled:opacity-60 text-[#F5B700] font-bold text-xs sm:text-sm transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DF3E20]"
        >
          {geoLoading ? (
            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
          ) : (
            <Crosshair className="w-4 h-4" aria-hidden="true" />
          )}
          <span>
            {geoLoading
              ? copy.locationPicker.locating
              : copy.locationPicker.useCurrentLocation}
          </span>
        </button>
      </div>

      {geoError && (
        <p
          role="alert"
          data-testid="geolocation-error"
          className="rounded-xl bg-[#DF3E20]/10 border border-[#DF3E20]/25 px-3 py-2.5 text-xs font-semibold text-[#C93216] flex items-center gap-2"
        >
          <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{geoError}</span>
        </p>
      )}

      {isOutOfRadius && (
        <div
          role="alert"
          data-testid="out-of-radius-error"
          className="rounded-xl bg-[#DF3E20]/15 border border-[#DF3E20]/40 px-3 py-2.5 text-xs font-bold text-[#9F240D] flex items-start gap-2"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <p>{copy.locationPicker.outOfRadiusError}</p>
            {zoneResolution.distanceKm !== null && (
              <p className="font-semibold mt-0.5">
                {copy.locationPicker.distanceFromRestaurant}:{' '}
                <span className="tabular-nums">{zoneResolution.distanceKm}</span>{' '}
                {copy.locationPicker.kmUnit}
              </p>
            )}
          </div>
        </div>
      )}

      {pickedLocation && !isOutOfRadius && zoneResolution.matchedZone && (
        <div
          data-testid="matched-zone-badge"
          className="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs font-bold text-emerald-800 flex items-center justify-between gap-2"
        >
          <span>
            {copy.locationPicker.matchedZoneLabel}: {zoneResolution.matchedZone.name}
          </span>
          <span className="tabular-nums">
            {zoneResolution.matchedZone.fee} {copy.menu.currency}
          </span>
        </div>
      )}

      {/* Leaflet Map Container */}
      <div className="relative rounded-xl overflow-hidden border border-[#1B1B1F]/15 bg-[#1B1B1F]/5">
        <div
          ref={mapContainerRef}
          data-testid="leaflet-map-container"
          className="w-full h-56 sm:h-60 z-10"
        />

        {mapStatus === 'loading' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#FFF6E9]/90 text-[#1B1B1F] gap-2 z-20">
            <Loader2 className="w-6 h-6 animate-spin text-[#DF3E20]" aria-hidden="true" />
            <span className="text-xs font-bold">{copy.locationPicker.mapLoading}</span>
          </div>
        )}

        {mapStatus === 'error' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#FFF6E9] text-[#1B1B1F] p-5 text-center gap-2 z-20">
            <MapPin className="w-6 h-6 text-[#DF3E20]" aria-hidden="true" />
            <p className="text-xs font-semibold max-w-sm">
              {copy.locationPicker.mapUnavailable}
            </p>
          </div>
        )}
      </div>

      {/* Map instruction + distance/coords + OpenStreetMap attribution */}
      <div className="flex flex-col gap-1 text-[11px] text-[#1B1B1F]/70">
        <span>{copy.locationPicker.mapTapHint}</span>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            {pickedLocation && zoneResolution.distanceKm !== null && (
              <span
                data-testid="picked-distance-readout"
                className={`font-bold tabular-nums ${
                  isOutOfRadius ? 'text-[#DF3E20]' : 'text-emerald-700'
                }`}
              >
                {copy.locationPicker.distanceFromRestaurant}:{' '}
                {zoneResolution.distanceKm} {copy.locationPicker.kmUnit}
              </span>
            )}
            {pickedLocation && (
              <span
                data-testid="picked-coords-readout"
                dir="ltr"
                className="font-mono tabular-nums font-bold text-[#1B1B1F]"
              >
                {pickedLocation.lat.toFixed(5)}, {pickedLocation.lng.toFixed(5)}
              </span>
            )}
          </div>
          <span>
            ©{' '}
            <a
              href="https://www.openstreetmap.org/copyright"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-[#DF3E20]"
            >
              OpenStreetMap
            </a>{' '}
            contributors
          </span>
        </div>
      </div>

      {/* Landmark / Address Free-Text Field */}
      <div>
        <label
          htmlFor="picker-address-text"
          className="block text-xs font-bold text-[#1B1B1F] mb-1"
        >
          {copy.locationPicker.addressLabel}
        </label>
        <input
          id="picker-address-text"
          type="text"
          value={addressText}
          onChange={(e) => onChangeAddressText(e.target.value)}
          placeholder={copy.locationPicker.addressPlaceholder}
          className="w-full rounded-xl bg-white border border-[#1B1B1F]/15 px-3.5 py-2.5 text-sm text-[#1B1B1F] placeholder:text-[#1B1B1F]/45 focus:outline-none focus:ring-2 focus:ring-[#DF3E20]"
        />
      </div>
    </div>
  );
}
