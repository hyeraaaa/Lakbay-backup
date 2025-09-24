"use client";

import { useEffect, useRef, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, Polyline, Circle } from 'react-leaflet';
import L from 'leaflet';
import { VehicleResponse } from '@/services/vehicleServices';
import { getVehiclePrimaryImageUrl } from '@/lib/imageUtils';
import { LocateFixed, User as UserIcon, CarFront } from 'lucide-react';
import { renderToStaticMarkup } from 'react-dom/server';

// Fix for default markers in React Leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

interface VehicleMapProps {
  vehicles: VehicleResponse[];
  isLoading?: boolean;
  className?: string;
  showControls?: boolean;
  markerVariant?: 'price' | 'pin';
}

const VehicleMap: React.FC<VehicleMapProps> = ({ vehicles, isLoading, className = "", showControls = true, markerVariant = 'price' }) => {
  const [isClient, setIsClient] = useState(false);
  const [routeCoords, setRouteCoords] = useState<Array<[number, number]>>([]);
  const [routeInfo, setRouteInfo] = useState<{ distanceKm: number; durationMin: number } | null>(null);
  const [internalUserLocation, setInternalUserLocation] = useState<[number, number] | null>(null);
  const [locateError, setLocateError] = useState<string | null>(null);
  const [userAccuracy, setUserAccuracy] = useState<number | null>(null);
  const watchIdRef = useRef<number | null>(null);

  // No hardcoded default center/bounds. We will only fit to real coordinates.

  useEffect(() => {
    setIsClient(true);
  }, []);

// Create marker icon depending on variant
const createVehicleIcon = (vehicle: VehicleResponse) => {
  if (markerVariant === 'pin') {
    // Use a simple car icon instead of the default location pin, using lucide-react
    const carSvg = renderToStaticMarkup(<CarFront size={18} color="#1f2937" strokeWidth={2.25} />);
    return L.divIcon({
      className: 'custom-vehicle-marker',
      html: `
        <div class="vehicle-marker vehicle-marker--simple">
          <div class="vehicle-marker-icon">${carSvg}</div>
        </div>
      `,
      iconSize: [36, 36],
      iconAnchor: [18, 36],
      popupAnchor: [0, -36]
    });
  }
  const carSvg = renderToStaticMarkup(<CarFront size={16} color="#1f2937" strokeWidth={2.25} />);
  return L.divIcon({
    className: 'custom-vehicle-marker',
    html: `
        <div class="vehicle-marker">
          <div class="vehicle-marker-icon">${carSvg}</div>
          <div class="vehicle-marker-price">₱${vehicle.rate_per_day}</div>
        </div>
      `,
    iconSize: [40, 40],
    iconAnchor: [20, 40],
    popupAnchor: [0, -40]
  });
};

// Create a user icon for the current user location
const createUserIcon = () => {
  const userSvg = renderToStaticMarkup(<UserIcon size={18} color="#ffffff" strokeWidth={2.25} />);
  return L.divIcon({
    className: 'custom-user-marker',
    html: `
      <div class="user-marker">
        <div class="user-marker-circle">${userSvg}</div>
      </div>
    `,
    iconSize: [36, 36],
    iconAnchor: [18, 18],
    popupAnchor: [0, -18]
  });
};

  // Get vehicle coordinates from owner's garage coordinates, no fallback
  const getVehicleCoordinates = (vehicle: VehicleResponse): [number, number] => {
    const latNum = vehicle.garage_latitude != null ? Number(vehicle.garage_latitude) : NaN;
    const lonNum = vehicle.garage_longitude != null ? Number(vehicle.garage_longitude) : NaN;
    if (Number.isFinite(latNum) && Number.isFinite(lonNum)) {
      return [latNum, lonNum];
    }
    // Return NaN tuple to indicate invalid location
    return [NaN, NaN] as unknown as [number, number];
  };

  // Fit map view to vehicle markers
  const FitToVehicles: React.FC<{ coords: Array<[number, number]> }> = ({ coords }) => {
    const map = useMap();
    useEffect(() => {
      const valid = coords.filter(([lat, lon]) => Number.isFinite(lat) && Number.isFinite(lon));
      if (valid.length === 0) return;
      const effectiveUser = internalUserLocation;
      if (effectiveUser && Number.isFinite(effectiveUser[0]) && Number.isFinite(effectiveUser[1])) {
        const bounds = L.latLngBounds([effectiveUser, ...valid] as any);
        map.fitBounds(bounds, { padding: [40, 40], animate: true });
        return;
      }
      if (valid.length === 1) {
        map.setView(valid[0], 14, { animate: true });
      } else {
        const bounds = L.latLngBounds(valid as any);
        map.fitBounds(bounds, { padding: [40, 40], animate: true });
      }
    }, [coords, map, internalUserLocation]);
    return null;
  };

  // Fetch and draw route from user location to the first vehicle
  useEffect(() => {
    const run = async () => {
      try {
        setRouteCoords([]);
        setRouteInfo(null);
        if (!internalUserLocation || vehicles.length === 0) return;
        const [vehLat, vehLon] = getVehicleCoordinates(vehicles[0]);
        if (!Number.isFinite(vehLat) || !Number.isFinite(vehLon)) return;
        const [uLat, uLon] = internalUserLocation;
        // OSRM expects lon,lat
        const url = `https://router.project-osrm.org/route/v1/driving/${uLon},${uLat};${vehLon},${vehLat}?overview=full&geometries=geojson`;
        const resp = await fetch(url);
        if (!resp.ok) return;
        const data = await resp.json();
        const route = data?.routes?.[0];
        if (!route) return;
        const coords = route.geometry.coordinates.map((c: [number, number]) => [c[1], c[0]]) as Array<[number, number]>;
        setRouteCoords(coords);
        setRouteInfo({ distanceKm: route.distance / 1000, durationMin: route.duration / 60 });
      } catch (_) {
        // ignore routing errors
      }
    };
    run();
  }, [internalUserLocation, vehicles]);

  if (!isClient) {
    return (
      <div className={`${className} flex items-center justify-center bg-gray-100`}>
        <div className="text-center">
          <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-2xl">🗺️</span>
          </div>
          <p className="text-gray-600">Loading map...</p>
        </div>
      </div>
    );
  }

  // Determine if we have any valid coordinates to show
  const validCoords = vehicles.map(getVehicleCoordinates).filter(([lat, lon]) => Number.isFinite(lat) && Number.isFinite(lon));

  return (
    <div className={`${className} relative`}>
      {validCoords.length === 0 && !internalUserLocation ? (
        <div className="flex items-center justify-center h-full bg-gray-50">
          <div className="text-center text-gray-600 text-sm">Location is not available for this vehicle.</div>
        </div>
      ) : (
      <MapContainer
        style={{ height: '100%', width: '100%' }}
        className="z-0"
        worldCopyJump={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          noWrap={true}
        />
        <FitToVehicles coords={vehicles.map(getVehicleCoordinates)} />
        
        {vehicles.map((vehicle) => {
          const coordinates = getVehicleCoordinates(vehicle);
          if (!Number.isFinite(coordinates[0]) || !Number.isFinite(coordinates[1])) return null;
          const imageUrl = getVehiclePrimaryImageUrl(vehicle);
          const hostName = vehicle.users ? `${vehicle.users.first_name} ${vehicle.users.last_name}` : "Unknown Host";
          
          return (
            <Marker
              key={vehicle.vehicle_id}
              position={coordinates}
              {...(createVehicleIcon(vehicle) ? { icon: createVehicleIcon(vehicle) as any } : {})}
            >
              <Popup>
                <div className="vehicle-popup">
                  <div className="flex gap-3">
                    {imageUrl ? (
                      <img 
                        src={imageUrl} 
                        alt={vehicle.brand} 
                        className="w-16 h-12 object-cover rounded"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                      />
                    ) : (
                      <div className="w-16 h-12 bg-gray-200 rounded flex items-center justify-center">
                        <span className="text-lg">🚗</span>
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-sm text-gray-900 truncate">
                        {vehicle.brand} {vehicle.model} {vehicle.year}
                      </h3>
                      <p className="text-xs text-gray-600 mb-1">Host: {hostName}</p>
                      <p className="text-xs text-gray-600 mb-2">
                        {vehicle.seats} seats • {vehicle.transmission || 'Automatic'} • {vehicle.fuel_type || 'Gasoline'}
                      </p>
                      <p className="font-bold text-sm text-green-600">
                        ₱{vehicle.rate_per_day.toLocaleString()}/day
                      </p>
                    </div>
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}

        {/* User location marker */}
        {internalUserLocation && (
          <>
            <Marker position={internalUserLocation} icon={createUserIcon() as any}>
              <Popup>You are here</Popup>
            </Marker>
            {userAccuracy && Number.isFinite(userAccuracy) && (
              <Circle center={internalUserLocation} radius={userAccuracy} pathOptions={{ color: '#2563eb', weight: 1, opacity: 0.3, fillOpacity: 0.05 }} />
            )}
          </>
        )}

        {/* Route polyline */}
        {routeCoords.length > 0 && (
          <>
            <Polyline positions={routeCoords} pathOptions={{ color: '#16a34a', weight: 5, opacity: 0.9 }} />
            {routeInfo && (
              <Popup position={routeCoords[Math.floor(routeCoords.length / 2)]}>
                <div className="text-sm">
                  <div><strong>Distance:</strong> {routeInfo.distanceKm.toFixed(1)} km</div>
                  <div><strong>ETA:</strong> {Math.round(routeInfo.durationMin)} min</div>
                </div>
              </Popup>
            )}
          </>
        )}
      </MapContainer>
      )}

      {/* Inline map control: single locate icon */}
      {showControls && (
      <button
        className={`absolute top-3 right-3 z-[1000] w-10 h-10 rounded-full shadow flex items-center justify-center active:scale-95 border ${internalUserLocation ? 'bg-blue-600 border-blue-600' : 'bg-white border-gray-200 hover:bg-gray-50'}`}
        title={internalUserLocation ? 'Disable my location' : 'Use my location'}
        aria-label={internalUserLocation ? 'Disable my location' : 'Use my location'}
        aria-pressed={internalUserLocation ? 'true' : 'false'}
        onClick={async () => {
          setLocateError(null);
          if (internalUserLocation) {
            // Toggle off
            setInternalUserLocation(null);
            setRouteCoords([]);
            setRouteInfo(null);
            setUserAccuracy(null);
            try { if (watchIdRef.current != null) navigator.geolocation.clearWatch(watchIdRef.current); } catch {}
            watchIdRef.current = null;
            return;
          }
          try {
            if (!('geolocation' in navigator)) {
              setLocateError('Geolocation not supported');
              return;
            }
            // First, seed with a single high-accuracy reading (may be quick on some devices)
            try {
              const seed: GeolocationPosition = await new Promise((resolve, reject) => {
                navigator.geolocation.getCurrentPosition(resolve, reject, {
                  enableHighAccuracy: true,
                  timeout: 10000,
                  maximumAge: 0,
                });
              });
              setInternalUserLocation([seed.coords.latitude, seed.coords.longitude]);
              setUserAccuracy(seed.coords.accuracy || null);
            } catch {}

            // Then, refine using watchPosition for a short window to get a better fix
            let best: GeolocationPosition | null = null;
            const stopWatch = () => {
              try { if (watchIdRef.current != null) navigator.geolocation.clearWatch(watchIdRef.current); } catch {}
              watchIdRef.current = null;
            };
            await new Promise<void>((resolve, reject) => {
              const timeoutId = setTimeout(() => {
                stopWatch();
                return resolve();
              }, 15000); // watch up to 15s for improved accuracy

              watchIdRef.current = navigator.geolocation.watchPosition((pos) => {
                const acc = pos.coords.accuracy ?? Infinity;
                const bestAcc = best?.coords.accuracy ?? Infinity;
                if (!best || acc < bestAcc) {
                  best = pos;
                  setInternalUserLocation([pos.coords.latitude, pos.coords.longitude]);
                  setUserAccuracy(acc);
                }
                // Stop early if accuracy is good enough
                if (acc <= 20) {
                  clearTimeout(timeoutId);
                  stopWatch();
                  resolve();
                }
              }, (err) => {
                clearTimeout(timeoutId);
                stopWatch();
                // Keep whatever seed we had; just resolve
                resolve();
              }, { enableHighAccuracy: true, maximumAge: 0, timeout: 20000 });
            });
          } catch (err: any) {
            setLocateError(err?.message || 'Failed to get your location');
          }
        }}
      >
        <LocateFixed className={`w-5 h-5 ${internalUserLocation ? 'text-white' : 'text-gray-800'}`} />
      </button>
      )}
      
      {/* Custom CSS for vehicle markers */}
      <style jsx global>{`
        .vehicle-marker {
          background: white;
          border: 2px solid #3b82f6;
          border-radius: 50%;
          width: 40px;
          height: 40px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          box-shadow: 0 2px 4px rgba(0,0,0,0.2);
          cursor: pointer;
          transition: all 0.2s ease;
        }
        
        .vehicle-marker--simple {
          width: 36px;
          height: 36px;
        }

        .vehicle-marker:hover {
          transform: scale(1.1);
          box-shadow: 0 4px 8px rgba(0,0,0,0.3);
        }
        
        .vehicle-marker-icon {
          font-size: 16px;
          line-height: 1;
        }
        
        .vehicle-marker-price {
          font-size: 8px;
          font-weight: bold;
          color: #059669;
          line-height: 1;
          margin-top: 1px;
        }
        
        .vehicle-popup {
          min-width: 200px;
        }
        
        .leaflet-popup-content {
          margin: 8px 12px;
        }
        
        .leaflet-popup-content-wrapper {
          border-radius: 8px;
        }
        .user-marker-circle {
          background: #2563eb;
          border: 2px solid #1d4ed8;
          border-radius: 50%;
          width: 36px;
          height: 36px;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 2px 4px rgba(0,0,0,0.2);
        }

        .user-marker-glyph {
          color: white;
          font-size: 18px;
          line-height: 1;
        }
      `}</style>
    </div>
  );
};

export default VehicleMap;



