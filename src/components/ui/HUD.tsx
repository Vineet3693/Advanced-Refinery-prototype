import { Canvas, useFrame } from '@react-three/fiber';
import { OrthographicCamera, Line, Html } from '@react-three/drei';
import * as THREE from 'three';
import { X, Activity, Eye, EyeOff, Settings2 } from 'lucide-react';
import { useEffect, useState, useMemo, useRef } from 'react';
import { units } from '../../lib/refineryData';
import { useRefineryStore } from '../../store';

function getShortName(name: string, tag: string) {
  const match = name.match(/\((.*?)\)/);
  return match ? match[1] : tag;
}

function MiniMapPipeline({ source, target, selectedId, flowAnimation }: any) {
  const points = useMemo(() => {
    const start = [source.position[0], 0, source.position[2]] as [number, number, number];
    const end = [target.position[0], 0, target.position[2]] as [number, number, number];
    const midX = start[0] + (end[0] - start[0]) / 2;
    return [
      start,
      [midX, 0, start[2]] as [number, number, number],
      [midX, 0, end[2]] as [number, number, number],
      end
    ];
  }, [source, target]);

  const curve = useMemo(() => {
    const vectorPoints = points.map(p => new THREE.Vector3(p[0], p[1], p[2]));
    return new THREE.CatmullRomCurve3(vectorPoints);
  }, [points]);

  const isOutgoing = source.id === selectedId;
  const isIncoming = target.id === selectedId;
  const isConnected = selectedId !== null && (isOutgoing || isIncoming);
  
  let lineColor = isConnected ? '#22d3ee' : source.color;
  if (isConnected) {
    if (isIncoming) lineColor = '#4ade80';
    if (isOutgoing) lineColor = '#f87171';
  }

  const lineRef = useRef<any>(null);
  const particleRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (lineRef.current && lineRef.current.material && flowAnimation) {
      const time = state.clock.getElapsedTime();
      const amplitude = isConnected ? 0.3 : 0.1;
      const speed = isConnected ? 6 : 3;
      const pulseIntensity = 1.0 - amplitude + amplitude * Math.sin(time * speed);
      lineRef.current.material.opacity = (isConnected ? 0.8 : 0.1) * pulseIntensity;
    }
    
    if (particleRef.current && flowAnimation) {
      const time = state.clock.getElapsedTime();
      const speed = isConnected ? 0.8 : 0.3;
      const t = (time * speed + (source.id * 0.1)) % 1;
      const point = curve.getPointAt(t);
      particleRef.current.position.copy(point);
    }
  });

  return (
    <group>
      <Line
        ref={lineRef}
        points={points}
        color={lineColor}
        lineWidth={isConnected ? 3 : 1}
        transparent
        opacity={isConnected ? 0.8 : 0.1}
      />
      {flowAnimation && (
        <mesh ref={particleRef}>
          <sphereGeometry args={[isConnected ? 1.8 : 0.8, 8, 8]} />
          <meshBasicMaterial 
            color={isConnected ? '#ffffff' : lineColor} 
            transparent 
            opacity={isConnected ? 0.9 : 0.3} 
          />
        </mesh>
      )}
    </group>
  );
}

function MiniMap3D({ selectedId }: { selectedId: number }) {
  const { flowAnimation, labelMode } = useRefineryStore();
  const connections = useMemo(() => {
    const lines: any[] = [];
    units.forEach(source => {
      source.connections.forEach(targetId => {
        const target = units.find(u => u.id === targetId);
        if (target) {
          lines.push({ source, target });
        }
      });
    });
    return lines;
  }, []);

  return (
    <div className="relative w-full h-64 rounded bg-[#0b101e]/80 border border-slate-700/50 overflow-hidden mb-5">
      <h3 className="absolute top-2 left-0 right-0 text-[8px] uppercase tracking-widest opacity-50 font-bold text-center z-10 pointer-events-none text-cyan-400">Facility Spatial Map</h3>
      <Canvas orthographic>
        <OrthographicCamera makeDefault position={[0, 150, 0]} zoom={2.8} rotation={[-Math.PI / 2, 0, 0]} />
        <ambientLight intensity={1} />
        {units.map((u) => {
          const isSelected = u.id === selectedId;
          const color = isSelected ? '#ffffff' : u.color;
          const shortName = getShortName(u.name, u.tag);
          
          // Stagger labels to avoid overlapping: odd IDs shifted up, even IDs shifted down slightly
          const labelZOffset = (u.id % 2 === 0) ? -7 : 7;

          return (
            <mesh key={u.id} position={[u.position[0], isSelected ? 4 : 0, u.position[2]]}>
              <boxGeometry args={isSelected ? [7, 7, 7] : [4, 4, 4]} />
              <meshBasicMaterial color={color} opacity={isSelected ? 1 : 0.6} transparent />
              <Html position={[0, 0, labelZOffset]} center zIndexRange={[0, 0]}>
                <div 
                  className={`px-1.5 py-0.5 rounded font-bold whitespace-nowrap transition-all border pointer-events-none select-none text-[7.5px] ${
                    isSelected 
                      ? 'bg-white shadow-[0_0_10px_white] border-white z-50' 
                      : 'bg-slate-900/90 border-slate-700/50 opacity-80 z-10'
                  }`}
                  style={{ color: isSelected ? '#000000' : u.color }}
                >
                  {shortName}
                </div>
              </Html>
            </mesh>
          )
        })}
        {connections.map((conn, idx) => (
          <MiniMapPipeline 
            key={`${conn.source.id}-${conn.target.id}-${idx}`} 
            source={conn.source} 
            target={conn.target} 
            selectedId={selectedId} 
            flowAnimation={flowAnimation}
          />
        ))}
      </Canvas>
      <div className="absolute inset-0 pointer-events-none" style={{ 
        backgroundImage: 'linear-gradient(to right, rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.03) 1px, transparent 1px)',
        backgroundSize: '20px 20px'
      }} />
    </div>
  );
}

export function HUD() {
  const { selectedUnitId, setSelectedUnitId, labelMode, setLabelMode } = useRefineryStore();
  const [dashboardVisible, setDashboardVisible] = useState(true);
  const [overridesVisible, setOverridesVisible] = useState(false);

  const LabelToggle = () => (
    <div className="bg-[#0b101e]/95 backdrop-blur-xl border border-white/10 rounded-xl p-3 shadow-2xl flex flex-col gap-2 pointer-events-auto w-44 animate-in fade-in slide-in-from-right-4 duration-300">
      <div className="text-[9px] uppercase tracking-widest text-cyan-400 font-bold mb-1 border-b border-white/5 pb-2">Label Overlay</div>
      {[
        { id: 'tag', label: 'Unit Numbering' },
        { id: 'short', label: 'Short Unit Name' },
        { id: 'full', label: 'Full Unit Name' },
        { id: 'none', label: 'Disable Labels' }
      ].map((mode) => (
        <button
          key={mode.id}
          onClick={() => setLabelMode(mode.id as any)}
          className={`flex items-center justify-between px-3 py-2 rounded-lg text-[10px] font-medium transition-all ${
            labelMode === mode.id 
              ? 'bg-cyan-500/20 text-cyan-100 border border-cyan-500/30' 
              : 'text-slate-400 hover:bg-white/5 border border-transparent'
          }`}
        >
          {mode.label}
          {labelMode === mode.id && <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.8)]" />}
        </button>
      ))}
    </div>
  );

  if (selectedUnitId === null) {
    return (
      <aside className="absolute right-6 top-6 flex flex-col items-end pointer-events-none z-10 space-y-3">
        <div className="flex gap-2 items-center">
          {overridesVisible && <LabelToggle />}
          
          <div className="flex bg-[#0b101e]/90 backdrop-blur-md rounded-full pointer-events-auto shadow-2xl border border-slate-700/50 p-1 gap-1">
            <button 
              onClick={() => setOverridesVisible(!overridesVisible)}
              className={`p-2 rounded-full transition-all ${overridesVisible ? 'bg-cyan-500 text-white shadow-[0_0_10px_rgba(6,182,212,0.5)]' : 'text-slate-400 hover:text-cyan-400'}`}
              title="Label Overrides"
            >
              <Settings2 className="w-4 h-4" />
            </button>
            <div className="w-px h-4 bg-slate-700/50 my-auto mx-1" />
            <button 
              onClick={() => setDashboardVisible(!dashboardVisible)}
              className={`flex items-center px-4 py-2 transition-all gap-3 h-[32px] rounded-full ${dashboardVisible ? 'text-cyan-400 bg-cyan-500/10' : 'text-slate-400 hover:text-cyan-300'}`}
            >
              {dashboardVisible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              <span className="text-[10px] font-bold uppercase tracking-widest leading-none">
                DIAGNOSTICS & LOGS
              </span>
            </button>
          </div>
        </div>

        {dashboardVisible && <GlobalDashboard />}
      </aside>
    );
  }

  const unit = units.find(u => u.id === selectedUnitId);
  if (!unit) return null;

  const inputUnits = units.filter(u => u.connections.includes(unit.id));

  return (
    <aside className="absolute right-6 top-6 w-80 space-y-3 z-10 flex flex-col items-end pointer-events-none max-h-screen">
      <div className="flex gap-2 items-center">
        {overridesVisible && <LabelToggle />}
        <div className="flex bg-[#0b101e]/90 backdrop-blur-md rounded-full pointer-events-auto shadow-2xl border border-slate-700/50 p-1">
          <button 
            onClick={() => setOverridesVisible(!overridesVisible)}
            className={`p-2 rounded-full transition-all ${overridesVisible ? 'bg-cyan-500 text-white' : 'text-slate-400 hover:text-cyan-400'}`}
          >
            <Settings2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="glass p-5 w-full pointer-events-auto border-l-4 border-l-cyan-500 neon-border bg-cyan-900/10 shadow-2xl overflow-y-auto [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-cyan-500/50">
        
        {/* Header */}
        <div className="flex justify-between items-start mb-4">
          <div>
            <div className="text-[10px] font-mono text-cyan-400 mb-1 flex items-center gap-2">
              <span className="glow-dot animate-pulse" />
              ONLINE
            </div>
            <h2 className="text-sm font-bold tracking-widest uppercase mt-2">{unit.name}</h2>
            <p className="text-[10px] text-cyan-400/60 font-mono tracking-widest mt-1">TAG: {unit.tag}</p>
          </div>
          <button 
            onClick={() => setSelectedUnitId(null)}
            className="w-6 h-6 glass flex justify-center items-center hover:bg-white/10 transition-colors shrink-0"
          >
            <X className="w-3 h-3 text-cyan-400" />
          </button>
        </div>

        {/* 2D Minimap has been replaced with 3D minimap */}
        <MiniMap3D selectedId={unit.id} />

        {/* Description */}
        <div className="mb-5 bg-slate-900/60 p-3 rounded-lg border border-white/5">
          <p className="text-[10px] opacity-80 leading-relaxed font-mono">{unit.description}</p>
        </div>

        {/* Live Data */}
        <div className="mb-5">
          <h3 className="text-[10px] uppercase tracking-widest opacity-40 mb-3 flex items-center gap-2">
            <Activity className="w-3 h-3" /> Process Diagnostics
          </h3>
          <div className="space-y-3">
            {unit.dataParams.map((param, idx) => (
              <LiveDataItem key={idx} param={param} />
            ))}
          </div>
        </div>

        {/* Pipeline topology */}
        <div className="mt-5 pt-4 border-t border-white/10 space-y-4">
          <div>
            <h3 className="text-[10px] uppercase tracking-widest opacity-40 mb-2">Input Streams</h3>
            <div className="flex flex-col gap-2">
              {inputUnits.length === 0 ? (
                <span className="text-[10px] opacity-50 font-mono">Process Origin</span>
              ) : (
                inputUnits.map(conn => (
                  <button 
                    key={conn.id} 
                    onClick={() => setSelectedUnitId(conn.id)}
                    className="text-[9px] glass px-3 py-2 rounded-md text-cyan-300 hover:bg-cyan-500/20 border border-cyan-500/30 transition-colors uppercase tracking-widest text-left"
                  >
                    ← {conn.tag} - {conn.name}
                  </button>
                ))
              )}
            </div>
          </div>

          <div>
            <h3 className="text-[10px] uppercase tracking-widest opacity-40 mb-2">Output Streams</h3>
            <div className="flex flex-col gap-2">
              {unit.connections.length === 0 ? (
                <span className="text-[10px] opacity-50 font-mono">End of line</span>
              ) : (
                unit.connections.map(connId => {
                  const conn = units.find(u => u.id === connId);
                  return (
                    <button 
                      key={connId} 
                      onClick={() => setSelectedUnitId(connId)}
                      className="text-[9px] glass px-3 py-2 rounded-md text-cyan-300 hover:bg-cyan-500/20 border border-cyan-500/30 transition-colors uppercase tracking-widest text-left"
                    >
                      {conn?.tag} - {conn?.name} →
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>

      </div>
    </aside>
  );
}

function LiveDataItem({ param }: { param: any }) {
  const [val, setVal] = useState(param.min + (param.max - param.min) * Math.random());

  useEffect(() => {
    const interval = setInterval(() => {
      setVal((prev: number) => {
        const delta = (param.max - param.min) * 0.05 * (Math.random() - 0.5);
        let newVal = prev + delta;
        if (newVal < param.min) newVal = param.min;
        if (newVal > param.max) newVal = param.max;
        return newVal;
      });
    }, 1500);
    return () => clearInterval(interval);
  }, [param]);

  const percentage = Math.max(0, Math.min(100, ((val - param.min) / (param.max - param.min)) * 100));

  return (
    <div className="space-y-1">
      <div className="flex justify-between items-end">
        <span className="text-[10px] uppercase tracking-widest opacity-70">{param.label}</span>
        <span className="text-xs text-cyan-400 font-mono">
          {val.toFixed(param.isTemp ? 1 : 2)} <span className="opacity-50 text-[10px]">{param.unit}</span>
        </span>
      </div>
      <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
        <div className="h-full bg-cyan-500 transition-all duration-300 ease-out" style={{ width: `${percentage}%` }}></div>
      </div>
    </div>
  );
}

function GlobalDashboard() {
  const [throughput, setThroughput] = useState(351240);
  
  useEffect(() => {
    const i = setInterval(() => {
      setThroughput(prev => prev + Math.floor((Math.random() - 0.5) * 100));
    }, 2000);
    return () => clearInterval(i);
  }, []);

  return (
    <div className="w-full space-y-4 flex flex-col pointer-events-none animate-in fade-in slide-in-from-top-2 duration-300">
      <div className="glass p-5 w-full pointer-events-auto border-l-2 border-transparent hover:border-cyan-500 transition-colors">
        <h2 className="text-[10px] uppercase tracking-widest opacity-40 mb-4">Diagnostics</h2>
        
        <div className="space-y-4">
          <div className="space-y-1">
            <div className="flex justify-between items-end">
              <span className="text-[10px] uppercase tracking-widest opacity-70">Throughput</span>
              <span className="text-xs text-cyan-400 font-mono">{throughput.toLocaleString()} <span className="opacity-50 text-[10px]">bbl/d</span></span>
            </div>
            <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
              <div className="h-full bg-cyan-500 w-[78%]"></div>
            </div>
          </div>
          
          <div className="space-y-1">
            <div className="flex justify-between items-end">
              <span className="text-[10px] uppercase tracking-widest opacity-70">Energy Load</span>
              <span className="text-xs text-amber-500 font-mono">423.5 <span className="opacity-50 text-[10px]">MW</span></span>
            </div>
            <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
              <div className="h-full bg-amber-500 w-[64%]"></div>
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between items-end">
              <span className="text-[10px] uppercase tracking-widest opacity-70">Sys Status</span>
              <span className="text-xs text-cyan-400 font-mono">NOMINAL</span>
            </div>
          </div>
        </div>
      </div>

      <div className="glass p-4 border-l-4 border-l-cyan-500 w-full neon-border bg-cyan-900/10 pointer-events-auto">
        <h2 className="text-[10px] uppercase tracking-widest opacity-40 mb-2">Incoming Log</h2>
        <div className="text-[10px] font-mono space-y-1 opacity-70 leading-relaxed max-w-full">
          <div className="text-cyan-300 truncate">[12:00:01] HANDSHAKE_OK</div>
          <div className="truncate">[12:00:04] ENCRYPTING_LAYER_A</div>
          <div className="truncate">[12:00:09] TUNNEL_ESTABLISHED</div>
          <div className="text-cyan-300 truncate">[12:01:12] TELEMETRY_SYNC</div>
          <div className="animate-pulse opacity-50 block mt-1">_</div>
        </div>
      </div>
    </div>
  );
}
