import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Environment, ContactShadows } from '@react-three/drei';
import { useRefineryStore } from '../../store';
import { units } from '../../lib/refineryData';
import { DetailedUnitModel } from './DetailedModels';
import { motion, AnimatePresence } from 'motion/react';

export function UnitDetailViewer() {
  const { selectedUnitId } = useRefineryStore();
  const unit = units.find(u => u.id === selectedUnitId);

  return (
    <AnimatePresence>
      {unit && (
        <motion.div
          initial={{ x: -400, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: -400, opacity: 0 }}
          transition={{ type: 'spring', damping: 20, stiffness: 100 }}
          className="absolute left-6 top-6 bottom-6 w-[400px] z-20 pointer-events-none"
        >
          <div className="w-full h-full glass border-r-4 border-r-cyan-500 neon-border bg-slate-900/40 backdrop-blur-xl rounded-2xl overflow-hidden pointer-events-auto flex flex-col shadow-2xl">
            <div className="p-4 border-b border-white/10 flex justify-between items-center bg-slate-950/50">
              <div>
                <h2 className="text-sm font-bold tracking-widest text-cyan-400 uppercase">Isolation View</h2>
                <p className="text-[10px] text-slate-400 font-mono tracking-wider truncate w-64">{unit.tag} | {unit.name}</p>
              </div>
              <div className="flex gap-2">
                <span className="w-2 h-2 rounded-full bg-cyan-500 animate-pulse" />
                <span className="text-[8px] font-bold text-slate-500 uppercase tracking-tighter">Diagnostic Active</span>
              </div>
            </div>

            <div className="flex-1 relative">
              <Canvas shadows dpr={[1, 2]}>
                <PerspectiveCamera makeDefault position={[15, 15, 15]} fov={40} />
                <OrbitControls makeDefault enableDamping />
                
                <ambientLight intensity={0.5} />
                <spotLight position={[20, 20, 10]} angle={0.15} penumbra={1} intensity={1} castShadow />
                <pointLight position={[-10, -10, -10]} intensity={1} />
                
                <DetailedUnitModel unit={unit} />
                
                <Environment preset="city" />
                <ContactShadows position={[0, -5, 0]} opacity={0.4} scale={20} blur={2.4} far={4.5} />
              </Canvas>

              {/* HUD Overlays for the Detail View */}
              <div className="absolute top-4 left-4 p-3 bg-black/40 backdrop-blur-md border border-white/5 rounded-lg pointer-events-none">
                <div className="text-[10px] font-bold text-cyan-400 uppercase tracking-widest mb-1">X-Ray Mode</div>
                <div className="h-0.5 w-12 bg-cyan-500 animate-[grow_2s_infinite]" />
              </div>

              <div className="absolute bottom-4 right-4 p-3 bg-black/40 backdrop-blur-md border border-white/5 rounded-lg text-right pointer-events-none">
                 <div className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest mb-1">Flow Velocity</div>
                 <div className="text-[12px] font-mono text-white">4.2 m/s</div>
              </div>
            </div>

            <div className="p-4 bg-slate-950/50 border-t border-white/10">
               <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                     <div className="text-[8px] uppercase text-slate-500 tracking-widest font-bold">Internal Temp</div>
                     <div className="text-sm font-mono text-amber-500">342.1°C</div>
                  </div>
                  <div className="space-y-1">
                     <div className="text-[8px] uppercase text-slate-500 tracking-widest font-bold">Shell Strain</div>
                     <div className="text-sm font-mono text-cyan-400">NOMINAL</div>
                  </div>
               </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
