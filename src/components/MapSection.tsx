import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { 
  Compass, MapPin, Search, ZoomIn, ZoomOut, Info, Shield, 
  Map as MapIcon, Landmark, Crosshair, AlertCircle, SignalHigh, SignalLow
} from 'lucide-react';

interface SafeSpot {
  id: string;
  name: string;
  type: 'embassy' | 'hospital' | 'police' | 'shelter';
  lat: number;
  lng: number;
  address: string;
  phone: string;
}

// Fixed sample coordinates for our simulated travel safety map
const SAFE_SPOTS: SafeSpot[] = [
  { id: 's1', name: 'United States Embassy', type: 'embassy', lat: 48.8694, lng: 2.3211, address: '2 Avenue Gabriel, 75008 Paris', phone: '+33 1 43 12 22 22' },
  { id: 's2', name: 'Hôpital Necker (Emergency)', type: 'hospital', lat: 48.8447, lng: 2.3155, address: '149 Rue de Sèvres, 75015 Paris', phone: '+33 1 44 49 40 00' },
  { id: 's3', name: 'Central Police Headquarters', type: 'police', lat: 48.8550, lng: 2.3486, address: '9 Boulevard du Palais, 75004 Paris', phone: '17 (Local Number)' },
  { id: 's4', name: 'Safe Shelter Zone #4 (Gymnasia)', type: 'shelter', lat: 48.8611, lng: 2.3550, address: '12 Rue de la Verrerie, 75004 Paris', phone: 'Offline Radio CH-14' },
  { id: 's5', name: 'British Embassy Paris', type: 'embassy', lat: 48.8710, lng: 2.3195, address: '35 Rue du Faubourg Saint-Honoré, 75008 Paris', phone: '+33 1 44 51 31 00' },
];

export default function MapSection() {
  const [lat, setLat] = useState<number>(48.8566);
  const [lng, setLng] = useState<number>(2.3522);
  const [accuracy, setAccuracy] = useState<number>(15);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSpot, setSelectedSpot] = useState<SafeSpot | null>(null);
  const [filterType, setFilterType] = useState<string>('all');
  const [zoomLevel, setZoomLevel] = useState<number>(1.2);
  const [isOfflineMap, setIsOfflineMap] = useState<boolean>(true);
  const [offlineStatus, setOfflineStatus] = useState<'cached' | 'syncing'>('cached');
  
  // Interactive canvas mapping parameters
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0 });

  // Get real location if permission given
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLat(position.coords.latitude);
          setLng(position.coords.longitude);
          setAccuracy(Math.round(position.coords.accuracy));
        },
        (error) => {
          console.log('Using simulated location (Paris Center) due to: ', error.message);
        },
        { enableHighAccuracy: true, timeout: 5000 }
      );
    }
  }, []);

  // Canvas Vector Map Drawer (Perfect for fully-responsive, zero-dependency offline maps)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const width = canvas.width;
    const height = canvas.height;
    const midX = width / 2 + dragOffset.x;
    const midY = height / 2 + dragOffset.y;

    // Draw Grid Lines (Offline Topology Mapping)
    ctx.strokeStyle = isOfflineMap ? 'rgba(239, 68, 68, 0.12)' : 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 0.5;
    const gridSize = 40 * zoomLevel;
    
    // Draw horizontal grid lines
    for (let y = midY % gridSize; y < height; y += gridSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
    // Draw vertical grid lines
    for (let x = midX % gridSize; x < width; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }

    // Draw Simulated Topology outlines (Rivers, Parks, Safe Sectors)
    ctx.fillStyle = isOfflineMap ? 'rgba(239, 68, 68, 0.02)' : 'rgba(255, 255, 255, 0.01)';
    ctx.strokeStyle = isOfflineMap ? 'rgba(239, 68, 68, 0.1)' : 'rgba(255, 255, 255, 0.03)';
    ctx.lineWidth = 1;

    // Rivers outline (simulated)
    ctx.beginPath();
    ctx.moveTo(midX - 400 * zoomLevel, midY + 120 * zoomLevel);
    ctx.bezierCurveTo(
      midX - 100 * zoomLevel, midY + 60 * zoomLevel,
      midX + 100 * zoomLevel, midY + 180 * zoomLevel,
      midX + 400 * zoomLevel, midY + 110 * zoomLevel
    );
    ctx.lineTo(midX + 400 * zoomLevel, midY + 160 * zoomLevel);
    ctx.bezierCurveTo(
      midX + 100 * zoomLevel, midY + 230 * zoomLevel,
      midX - 100 * zoomLevel, midY + 110 * zoomLevel,
      midX - 400 * zoomLevel, midY + 170 * zoomLevel
    );
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Safe Sector Circle Outlines
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = 'rgba(239, 68, 68, 0.2)';
    ctx.beginPath();
    ctx.arc(midX, midY, 150 * zoomLevel, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Draw accuracy ring around current user location
    ctx.fillStyle = 'rgba(239, 68, 68, 0.08)';
    ctx.strokeStyle = 'rgba(239, 68, 68, 0.25)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(midX, midY, 35 * zoomLevel, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Draw current user position center node
    ctx.fillStyle = '#ef4444';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(midX, midY, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Draw safety spots
    SAFE_SPOTS.forEach(spot => {
      // Filter spots check
      if (filterType !== 'all' && spot.type !== filterType) return;

      // Calculate placement relative to current location
      // Scaled coordinates mapping
      const deltaLat = spot.lat - lat;
      const deltaLng = spot.lng - lng;

      // 1 degree latitude = approx 111km, 1 degree longitude = approx 74km in Paris
      // Scale coordinates to pixels
      const scaleFactor = 3000 * zoomLevel;
      const spotX = midX + deltaLng * scaleFactor * 0.7;
      const spotY = midY - deltaLat * scaleFactor;

      // Check if spot is selected
      const isSelected = selectedSpot?.id === spot.id;

      // Spot Node Colors
      let color = '#ef4444'; // default
      if (spot.type === 'embassy') color = '#3b82f6';
      if (spot.type === 'hospital') color = '#22c55e';
      if (spot.type === 'shelter') color = '#f59e0b';

      ctx.fillStyle = color;
      ctx.strokeStyle = isSelected ? '#ffffff' : 'rgba(255, 255, 255, 0.6)';
      ctx.lineWidth = isSelected ? 3 : 1.5;

      ctx.beginPath();
      ctx.arc(spotX, spotY, isSelected ? 12 : 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Mini text label for spots when zoomed in or selected
      if (zoomLevel > 0.8 || isSelected) {
        ctx.fillStyle = isSelected ? '#ef4444' : '#6b7280';
        ctx.font = isSelected ? 'bold 11px Inter' : '9px Inter';
        ctx.fillText(spot.name, spotX + 12, spotY + 3);
      }
    });

    // Draw compass card overlay
    ctx.fillStyle = '#64748b';
    ctx.font = '10px JetBrains Mono';
    ctx.fillText('N', midX, midY - 180 * zoomLevel - 10);
    ctx.strokeStyle = '#64748b';
    ctx.beginPath();
    ctx.moveTo(midX, midY - 180 * zoomLevel);
    ctx.lineTo(midX, midY - 180 * zoomLevel + 10);
    ctx.stroke();

  }, [lat, lng, dragOffset, zoomLevel, isOfflineMap, filterType, selectedSpot]);

  // Handle Drag / Pan Events on Vector Map
  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    setIsDragging(true);
    const rect = e.currentTarget.getBoundingClientRect();
    dragStart.current = {
      x: e.clientX - rect.left - dragOffset.x,
      y: e.clientY - rect.top - dragOffset.y,
    };
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDragging) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setDragOffset({
      x: x - dragStart.current.x,
      y: y - dragStart.current.y,
    });
  };

  const handleMouseUpOrLeave = () => {
    setIsDragging(false);
  };

  // Click on Canvas to select spots
  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    // Avoid selecting if dragging occurred
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const midX = canvas.width / 2 + dragOffset.x;
    const midY = canvas.height / 2 + dragOffset.y;

    // Check if clicked any spot
    let clickedSpot: SafeSpot | null = null;
    SAFE_SPOTS.forEach(spot => {
      if (filterType !== 'all' && spot.type !== filterType) return;

      const deltaLat = spot.lat - lat;
      const deltaLng = spot.lng - lng;
      const scaleFactor = 3000 * zoomLevel;
      const spotX = midX + deltaLng * scaleFactor * 0.7;
      const spotY = midY - deltaLat * scaleFactor;

      const distance = Math.sqrt((clickX - spotX) ** 2 + (clickY - spotY) ** 2);
      if (distance < 16) {
        clickedSpot = spot;
      }
    });

    if (clickedSpot) {
      setSelectedSpot(clickedSpot);
    }
  };

  const resetMap = () => {
    setDragOffset({ x: 0, y: 0 });
    setZoomLevel(1.2);
    setSelectedSpot(null);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const match = SAFE_SPOTS.find(spot => 
      spot.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      spot.address.toLowerCase().includes(searchQuery.toLowerCase())
    );
    if (match) {
      setSelectedSpot(match);
      // Pan to spot
      const scaleFactor = 3000 * zoomLevel;
      const deltaLat = match.lat - lat;
      const deltaLng = match.lng - lng;
      setDragOffset({
        x: -deltaLng * scaleFactor * 0.7,
        y: deltaLat * scaleFactor
      });
    }
  }

  return (
    <div className="space-y-6">
      {/* Search Header */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div>
          <h2 className="text-2xl font-display font-semibold tracking-tight dark:text-white flex items-center gap-2">
            <MapIcon className="w-6 h-6 text-red-500" />
            Offline Vector Mapper
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Satellite independent tracking & Safe spot directory (PWA Cached)
          </p>
        </div>

        {/* Toggle PWA Offline Simulation */}
        <div className="flex items-center gap-2 bg-slate-100 dark:bg-[#161618] p-1.5 rounded-full border border-slate-200 dark:border-white/5">
          <button 
            onClick={() => setIsOfflineMap(true)}
            className={`px-3 py-1 text-xs rounded-full font-medium transition-all flex items-center gap-1 ${isOfflineMap ? 'bg-red-600 text-white shadow-sm' : 'text-slate-600 dark:text-slate-300'}`}
          >
            <SignalHigh className="w-3.5 h-3.5" />
            Offline SW
          </button>
          <button 
            onClick={() => setIsOfflineMap(false)}
            className={`px-3 py-1 text-xs rounded-full font-medium transition-all flex items-center gap-1 ${!isOfflineMap ? 'bg-slate-700 text-white shadow-sm' : 'text-slate-600 dark:text-slate-300'}`}
          >
            <SignalLow className="w-3.5 h-3.5" />
            Live Tiles
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Side: Directory Filters & Selection Panel */}
        <div className="lg:col-span-4 space-y-4">
          {/* Quick Search */}
          <form onSubmit={handleSearch} className="relative">
            <input 
              type="text" 
              placeholder="Search emergency points..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white dark:bg-[#161618] border border-slate-200 dark:border-white/5 rounded-xl py-2.5 pl-10 pr-4 text-sm focus:outline-hidden focus:ring-2 focus:ring-red-500 dark:text-white"
            />
            <Search className="absolute left-3.5 top-3 w-4.5 h-4.5 text-slate-400" />
          </form>

          {/* Directory Categorized Buttons */}
          <div className="bg-white dark:bg-[#161618] border border-slate-200 dark:border-white/5 rounded-2xl p-4 space-y-3 shadow-xs">
            <h3 className="text-xs font-bold tracking-widest text-slate-400 uppercase">Emergency Filter</h3>
            <div className="grid grid-cols-2 gap-2">
              <button 
                onClick={() => { setFilterType('all'); setSelectedSpot(null); }}
                className={`py-2 px-3 text-xs rounded-xl font-medium text-left border transition-all ${filterType === 'all' ? 'bg-red-500/10 border-red-500/20 text-red-500 dark:bg-red-500/10 dark:border-red-500/20 dark:text-red-400' : 'border-slate-150 dark:border-white/5 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-white/5'}`}
              >
                🔍 All Spots
              </button>
              <button 
                onClick={() => { setFilterType('embassy'); setSelectedSpot(null); }}
                className={`py-2 px-3 text-xs rounded-xl font-medium text-left border transition-all ${filterType === 'embassy' ? 'bg-blue-500/10 border-blue-500/20 text-blue-500 dark:bg-blue-500/10 dark:border-blue-500/20 dark:text-blue-405' : 'border-slate-150 dark:border-white/5 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-white/5'}`}
              >
                🏦 Embassies
              </button>
              <button 
                onClick={() => { setFilterType('hospital'); setSelectedSpot(null); }}
                className={`py-2 px-3 text-xs rounded-xl font-medium text-left border transition-all ${filterType === 'hospital' ? 'bg-green-500/10 border-green-500/20 text-green-500 dark:bg-green-500/10 dark:border-green-500/20 dark:text-green-405' : 'border-slate-150 dark:border-white/5 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-white/5'}`}
              >
                🏥 Medical Hubs
              </button>
              <button 
                onClick={() => { setFilterType('shelter'); setSelectedSpot(null); }}
                className={`py-2 px-3 text-xs rounded-xl font-medium text-left border transition-all ${filterType === 'shelter' ? 'bg-amber-500/10 border-amber-500/20 text-amber-500 dark:bg-amber-500/10 dark:border-amber-500/20 dark:text-amber-405' : 'border-slate-150 dark:border-white/5 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-white/5'}`}
              >
                ⛺ Safe Zones
              </button>
            </div>
          </div>

          {/* Detailed SafeSpot Card */}
          {selectedSpot ? (
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-red-500/10 border border-red-500/20 rounded-2xl p-4 text-slate-800 dark:text-red-200"
            >
              <div className="flex items-start justify-between mb-2">
                <span className="text-[10px] font-mono tracking-widest uppercase bg-red-500/25 px-2 py-0.5 rounded-full text-red-500">
                  {selectedSpot.type}
                </span>
                <button onClick={() => setSelectedSpot(null)} className="text-xs hover:underline opacity-60">Dismiss</button>
              </div>
              <h4 className="font-display font-bold text-base mb-1">{selectedSpot.name}</h4>
              <p className="text-xs opacity-85 mb-3 flex items-center gap-1 text-slate-500">
                <Landmark className="w-3 h-3 flex-shrink-0" />
                {selectedSpot.address}
              </p>
              
              <div className="bg-white/40 dark:bg-[#0F0F11] p-2.5 rounded-xl border border-red-500/10 flex items-center justify-between text-xs font-mono">
                <span>Emergency Tel:</span>
                <a href={`tel:${selectedSpot.phone}`} className="font-bold underline text-red-500 hover:text-red-400">
                  {selectedSpot.phone}
                </a>
              </div>
            </motion.div>
          ) : (
            <div className="bg-slate-50 dark:bg-[#161618] border border-slate-200 dark:border-white/5 rounded-2xl p-5 text-center text-slate-500">
              <Info className="w-6 h-6 mx-auto mb-2 opacity-60 text-red-500" />
              <p className="text-xs leading-relaxed">
                Click any emergency node on the offline map grid to lock navigation parameters or query safety instructions.
              </p>
            </div>
          )}

          {/* Offline GPS Diagnostics Block */}
          <div className="bg-slate-900 dark:bg-[#0F0F11] text-slate-400 p-4 rounded-2xl border border-slate-800 dark:border-white/5 space-y-2.5 font-mono text-[11px]">
            <div className="flex items-center justify-between border-b border-slate-800 dark:border-white/5 pb-2 text-slate-200">
              <span className="flex items-center gap-1.5 font-bold">
                <Compass className="w-3.5 h-3.5 text-red-500 animate-spin" />
                TELEMETRY CONSOLE
              </span>
              <span className="text-[9px] bg-red-500/20 text-red-400 px-1.5 py-0.5 rounded">ONLINE-SIM</span>
            </div>
            <div className="flex justify-between">
              <span>LATITUDE:</span>
              <span className="text-white">{lat.toFixed(6)}</span>
            </div>
            <div className="flex justify-between">
              <span>LONGITUDE:</span>
              <span className="text-white">{lng.toFixed(6)}</span>
            </div>
            <div className="flex justify-between">
              <span>ACCURACY:</span>
              <span className="text-red-500">~{accuracy} Meters</span>
            </div>
            <div className="flex justify-between">
              <span>MAP BUFFER:</span>
              <span className="text-green-500 font-bold">CACHED (sw.js)</span>
            </div>
          </div>
        </div>

        {/* Right Side: Interactive HTML5 Vector Map Canvas */}
        <div className="lg:col-span-8 flex flex-col">
          <div className="relative bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-white/5 rounded-2xl overflow-hidden shadow-xs grow h-[420px] select-none">
            {/* Vector Canvas */}
            <canvas
              ref={canvasRef}
              width={800}
              height={420}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUpOrLeave}
              onMouseLeave={handleMouseUpOrLeave}
              onClick={handleCanvasClick}
              className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing"
            />

            {/* Canvas Control Overlays */}
            <div className="absolute top-4 right-4 flex flex-col gap-2 z-10">
              <button 
                onClick={() => setZoomLevel(prev => Math.min(prev + 0.2, 3))}
                className="bg-white/80 dark:bg-slate-900/80 hover:bg-red-600 hover:text-white backdrop-blur-xs p-2 rounded-xl border border-slate-200 dark:border-white/5 text-slate-700 dark:text-slate-300 transition-all shadow-xs"
                title="Zoom In"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button 
                onClick={() => setZoomLevel(prev => Math.max(prev - 0.2, 0.6))}
                className="bg-white/80 dark:bg-slate-900/80 hover:bg-red-600 hover:text-white backdrop-blur-xs p-2 rounded-xl border border-slate-200 dark:border-white/5 text-slate-700 dark:text-slate-300 transition-all shadow-xs"
                title="Zoom Out"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <button 
                onClick={resetMap}
                className="bg-white/80 dark:bg-slate-900/80 hover:bg-red-600 hover:text-white backdrop-blur-xs p-2 rounded-xl border border-slate-200 dark:border-white/5 text-slate-700 dark:text-slate-300 transition-all shadow-xs"
                title="Recenter Position"
              >
                <Crosshair className="w-4 h-4" />
              </button>
            </div>

            {/* Scale & Mode indicators */}
            <div className="absolute bottom-4 left-4 z-10 font-mono text-[9px] bg-slate-900/80 text-white/90 py-1.5 px-3 rounded-lg border border-white/5 backdrop-blur-xs flex items-center gap-2">
              <Shield className="w-3.5 h-3.5 text-red-500" />
              <span>OFFLINE VECTOR MAP ACTIVE • SCALE 1:{Math.round(25000 / zoomLevel)}</span>
            </div>

            {/* Floating Alert Indicator if Offline map mode */}
            {isOfflineMap && (
              <div className="absolute bottom-4 right-4 z-10 flex items-center gap-1.5 font-mono text-[9px] bg-red-600 text-white py-1.5 px-3 rounded-lg shadow-md font-bold">
                <AlertCircle className="w-3.5 h-3.5 animate-bounce" />
                <span>PWA TILE CACHE ACTIVE</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
