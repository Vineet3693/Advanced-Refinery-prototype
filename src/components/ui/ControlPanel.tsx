import { clsx } from 'clsx';
import { 
  Box, Eye, Maximize2, Minimize2, Moon, Play, Square, Sun, Layers, 
  Search, Video, Sliders, Filter, Flame, AlignEndVertical, Database, 
  Pill, ArrowRightLeft, Factory, Activity, Hexagon, LayoutGrid
} from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { UnitType, units } from '../../lib/refineryData';
import { useRefineryStore, ViewMode } from '../../store';

function getTypeIcon(type: string) {
  switch (type as UnitType) {
    case 'FURNACE': return <Flame className="w-3 h-3" />;
    case 'TALL_COLUMN': return <AlignEndVertical className="w-3 h-3" />;
    case 'FAT_COLUMN': return <Database className="w-3 h-3" />;
    case 'HORIZONTAL_VESSEL': return <Pill className="w-3 h-3" />;
    case 'EXCHANGER_TRAIN': return <ArrowRightLeft className="w-3 h-3" />;
    case 'FCC': return <Factory className="w-3 h-3" />;
    case 'REACTOR_GROUP': return <Activity className="w-3 h-3" />;
    case 'TANK_FARM': return <Hexagon className="w-3 h-3" />;
    default: return <Box className="w-3 h-3" />;
  }
}

function DropdownMenu({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative pointer-events-auto shrink-0" ref={menuRef}>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className={clsx(
          "bg-[#0b101e]/90 backdrop-blur-md border border-slate-700/50 rounded-full flex items-center px-5 transition-all gap-3 h-[40px] shadow-2xl",
          isOpen ? "border-cyan-500/50 shadow-[0_0_15px_rgba(6,182,212,0.3)]" : "hover:border-cyan-500/30 text-slate-300 hover:text-white"
        )}
      >
        {icon}
        <span className="text-[10px] font-bold uppercase tracking-widest">{title}</span>
      </button>
      
      {isOpen && (
        <div className="absolute top-full left-0 w-48 mt-3 bg-[#0b101e]/95 backdrop-blur-xl border border-slate-700/50 rounded-2xl flex flex-col overflow-hidden shadow-2xl animate-in fade-in slide-in-from-top-2 duration-200">
          {children}
        </div>
      )}
    </div>
  );
}

export function ControlPanel() {
  const store = useRefineryStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [isFocused, setIsFocused] = useState(false);

  const handleViewChange = (mode: ViewMode) => {
    store.setSelectedUnitId(null);
    store.setViewMode(mode);
  };

  const filteredUnits = units.filter(u => {
    const matchesSearch = searchQuery.trim() === '' || 
      u.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      u.tag.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = selectedType === null || u.type === selectedType;
    return matchesSearch && matchesType;
  });

  const uniqueTypes = Array.from(new Set(units.map(u => u.type)));

  return (
    <div className="absolute left-6 right-6 top-6 flex items-start gap-4 z-10 pointer-events-none">
      {/* Search Bar */}
      <div className="relative w-80 pointer-events-auto shrink-0 flex gap-2">
        <div className="bg-[#0b101e]/90 backdrop-blur-md border border-slate-700/50 rounded-full flex items-center px-4 h-[40px] focus-within:border-cyan-500/50 focus-within:shadow-[0_0_15px_rgba(6,182,212,0.3)] transition-all shadow-2xl flex-1">
          <Search className="w-4 h-4 text-cyan-400 mr-3 shrink-0" />
          <input 
            type="text" 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setTimeout(() => setIsFocused(false), 200)}
            placeholder="SEARCH ASSET..."
            className="bg-transparent border-none outline-none text-[10px] font-bold tracking-widest uppercase text-slate-200 placeholder-slate-500 w-full"
          />
        </div>
        {(isFocused || searchQuery) && filteredUnits.length > 0 && (
          <div className="absolute top-full left-0 w-full mt-3 bg-[#0b101e]/95 backdrop-blur-xl border border-slate-700/50 rounded-2xl flex flex-col p-2 shadow-2xl animate-in fade-in slide-in-from-top-2 duration-200 max-h-64 overflow-y-auto [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-cyan-500/50">
            {filteredUnits.map(u => (
              <button
                key={u.id}
                onClick={() => {
                  store.setSelectedUnitId(u.id);
                  setSearchQuery('');
                  setIsFocused(false);
                }}
                className="text-left px-3 py-2 hover:bg-cyan-900/40 rounded-lg text-[10px] font-mono border-b border-white/5 last:border-none transition-colors group flex flex-col shrink-0"
              >
                <div className="flex justify-between items-start">
                  <div className="text-cyan-400 group-hover:text-cyan-300 font-bold tracking-wider">{u.tag}</div>
                  <div className="text-[8px] text-slate-500 uppercase tracking-widest">{u.type.replace(/_/g, ' ')}</div>
                </div>
                <div className="text-slate-400 group-hover:text-slate-200 truncate mt-0.5">{u.name}</div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Filter Options */}
      <DropdownMenu title="Filter" icon={<Filter className="w-4 h-4 text-cyan-400" />}>
        <div className="max-h-64 overflow-y-auto [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-cyan-500/50">
          <DropdownButton 
            icon={<LayoutGrid className="w-3 h-3" />} 
            label="All Types" 
            active={selectedType === null} 
            onClick={() => setSelectedType(null)} 
          />
          {uniqueTypes.map(type => (
            <DropdownButton 
              key={type}
              icon={getTypeIcon(type)} 
              label={type.replace(/_/g, ' ')} 
              active={selectedType === type} 
              onClick={() => setSelectedType(type)} 
            />
          ))}
        </div>
      </DropdownMenu>

      {/* View Modes Dropdown */}
      <DropdownMenu title="Camera" icon={<Video className="w-4 h-4 text-cyan-400" />}>
        <DropdownButton icon={<Box className="w-3 h-3" />} label="Isometric" active={store.viewMode === 'isometric'} onClick={() => handleViewChange('isometric')} />
        <DropdownButton icon={<Maximize2 className="w-3 h-3" />} label="Top-Down" active={store.viewMode === 'top'} onClick={() => handleViewChange('top')} />
        <DropdownButton icon={<Minimize2 className="w-3 h-3" />} label="Side View" active={store.viewMode === 'side'} onClick={() => handleViewChange('side')} />
        <DropdownButton icon={<Eye className="w-3 h-3" />} label="Walkthrough" active={store.viewMode === 'walkthrough'} onClick={() => handleViewChange('walkthrough')} />
      </DropdownMenu>

      {/* Toggles Dropdown */}
      <DropdownMenu title="Overrides" icon={<Sliders className="w-4 h-4 text-cyan-400" />}>
        <DropdownButton 
          icon={store.dayMode ? <Moon className="w-3 h-3" /> : <Sun className="w-3 h-3" />} 
          label={store.dayMode ? "Night Mode" : "Day Mode"} 
          active={!store.dayMode} 
          onClick={() => store.setDayMode(!store.dayMode)} 
        />
        <DropdownButton 
          icon={store.flowAnimation ? <Square className="w-3 h-3" /> : <Play className="w-3 h-3" />} 
          label={store.flowAnimation ? "Pause Flow" : "Play Flow"} 
          active={store.flowAnimation} 
          onClick={() => store.setFlowAnimation(!store.flowAnimation)} 
        />
        <DropdownButton 
          icon={<Layers className="w-3 h-3" />} 
          label="Exploded View" 
          active={store.explodedView} 
          onClick={() => store.setExplodedView(!store.explodedView)} 
        />
        <div className="w-full h-px bg-slate-800 my-1"></div>
        <div className="px-4 py-2 text-[8px] font-bold uppercase tracking-widest text-slate-500">Layout Spacing</div>
        <DropdownButton icon={<span className="w-3" />} label="1x Spacing" active={store.spacingScale === 1.0} onClick={() => store.setSpacingScale(1.0)} />
        <DropdownButton icon={<span className="w-3" />} label="2x Spacing" active={store.spacingScale === 2.0} onClick={() => store.setSpacingScale(2.0)} />
        <DropdownButton icon={<span className="w-3" />} label="3x Spacing" active={store.spacingScale === 3.0} onClick={() => store.setSpacingScale(3.0)} />
      </DropdownMenu>
    </div>
  );
}

function DropdownButton({ icon, label, active, onClick }: { icon: React.ReactNode; label: string; active?: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={clsx(
        "flex items-center gap-3 px-4 py-3 transition-colors cursor-pointer border-b border-slate-800 last:border-none hover:bg-slate-800/50",
        active ? "text-cyan-400" : "text-slate-300"
      )}
    >
      {icon}
      <span className="text-[10px] font-bold uppercase tracking-widest">{label}</span>
      {active && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-cyan-400" />}
    </button>
  );
}
