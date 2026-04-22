import { RefineryScene } from './components/3d/RefineryScene';
import { ControlPanel } from './components/ui/ControlPanel';
import { HUD } from './components/ui/HUD';
import { UnitDetailViewer } from './components/3d-visualization-units/UnitDetailViewer';

export default function App() {
  return (
    <div className="w-full h-screen relative overflow-hidden bg-[#020617] text-slate-50 font-sans">
      <RefineryScene />
      
      <UnitDetailViewer />
      <ControlPanel />
      <HUD />
      
      {/* Bottom Controls (Instructions) */}
      <footer className="absolute bottom-6 left-1/2 -translate-x-1/2 w-max flex justify-between items-end px-6 z-10 pointer-events-none">
         <div className="flex gap-4 items-center pointer-events-auto">
           <div className="bg-[#0b101e]/90 backdrop-blur-md border border-slate-700/50 rounded-full px-6 py-3 flex gap-6 items-center shadow-2xl">
             <span className="block text-[10px] uppercase font-bold tracking-widest text-slate-400">Interaction Protocol</span>
             <span className="text-[11px] text-cyan-400 font-mono tracking-wide px-2">Left Drag: Orbit</span>
             <span className="text-[11px] text-cyan-400 font-mono tracking-wide px-2">Right Drag: Pan</span>
             <span className="text-[11px] text-cyan-400 font-mono tracking-wide px-2">Scroll: Zoom</span>
           </div>
         </div>
      </footer>
    </div>
  );
}
