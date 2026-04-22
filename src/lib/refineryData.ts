export type UnitType = 
| 'HORIZONTAL_VESSEL' 
| 'EXCHANGER_TRAIN' 
| 'FURNACE' 
| 'TALL_COLUMN' 
| 'FAT_COLUMN' 
| 'FCC' 
| 'REACTOR_GROUP' 
| 'TANK_FARM';

export interface DataParam {
  label: string;
  unit: string;
  min: number;
  max: number;
  isTemp?: boolean;
}

export interface UnitData {
  id: number;
  name: string;
  tag: string;
  type: UnitType;
  position: [number, number, number];
  color: string;
  description: string;
  dataParams: DataParam[];
  connections: number[]; // IDs of units this flows into
}

export const units: UnitData[] = [
  { id: 1, name: 'Desalter', tag: 'V-101', type: 'HORIZONTAL_VESSEL', position: [-40, 0, 20], color: '#7a8288', description: 'Removes salt and water from crude oil using electrostatic grids.', dataParams: [{label: 'Salt Content', unit: 'PTB', min: 2, max: 10}, {label: 'Water Content', unit: '%', min: 0.1, max: 0.5}], connections: [2] },
  { id: 2, name: 'Preheat Train', tag: 'E-100', type: 'EXCHANGER_TRAIN', position: [-40, 0, 0], color: '#88927a', description: 'Heats crude oil using counter-current hot process streams.', dataParams: [{label: 'Inlet Temp', unit: '°C', min: 25, max: 35, isTemp: true}, {label: 'Outlet Temp', unit: '°C', min: 270, max: 290, isTemp: true}], connections: [3] },
  { id: 3, name: 'Crude Furnace', tag: 'H-101', type: 'FURNACE', position: [-40, 0, -20], color: '#a85b32', description: 'Fired heater raising crude temperature to distillation levels.', dataParams: [{label: 'Coil Outlet', unit: '°C', min: 360, max: 370, isTemp: true}, {label: 'Fuel Gas Flow', unit: 't/h', min: 10, max: 15}], connections: [4] },
  { id: 4, name: 'Atmospheric Distillaion (ADU)', tag: 'C-101', type: 'TALL_COLUMN', position: [-20, 0, -20], color: '#bdc3c7', description: 'Separates crude into fractions based on boiling points.', dataParams: [{label: 'Top Temp', unit: '°C', min: 110, max: 130, isTemp: true}, {label: 'Bottom Temp', unit: '°C', min: 340, max: 360, isTemp: true}], connections: [5, 6, 12, 18] },
  { id: 5, name: 'Vacuum Distillation (VDU)', tag: 'C-102', type: 'FAT_COLUMN', position: [0, 0, -20], color: '#95a5a6', description: 'Further distillation of heavy residue under vacuum.', dataParams: [{label: 'Flash Zone', unit: '°C', min: 390, max: 410, isTemp: true}, {label: 'Vacuum', unit: 'mmHg', min: 10, max: 50}], connections: [9, 10, 14] },
  { id: 6, name: 'Naphtha Hydrotreater (NHT)', tag: 'R-201', type: 'REACTOR_GROUP', position: [-20, 0, 0], color: '#3498db', description: 'Removes sulfur and nitrogen from naphtha using hydrogen.', dataParams: [{label: 'Reactor Temp', unit: '°C', min: 300, max: 340, isTemp: true}, {label: 'Product Sulfur', unit: 'ppm', min: 0.1, max: 0.5}], connections: [7, 8] },
  { id: 7, name: 'Catalytic Reformer (CCR)', tag: 'R-300', type: 'REACTOR_GROUP', position: [-10, 0, 10], color: '#f1c40f', description: 'Upgrades low-octane naphtha into high-octane reformate.', dataParams: [{label: 'WAIT Temp', unit: '°C', min: 500, max: 530, isTemp: true}, {label: 'Reformate RON', unit: '', min: 98, max: 102}], connections: [20, 18] },
  { id: 8, name: 'Isomerization Unit (ISOM)', tag: 'R-350', type: 'REACTOR_GROUP', position: [-20, 0, 20], color: '#f39c12', description: 'Converts straight-chain alkanes to branched, increasing octane.', dataParams: [{label: 'Reactor Temp', unit: '°C', min: 120, max: 160, isTemp: true}, {label: 'Product RON', unit: '', min: 82, max: 88}], connections: [20] },
  { id: 9, name: 'Fluid Catalytic Cracker (FCC)', tag: 'R-400', type: 'FCC', position: [10, 0, 0], color: '#e74c3c', description: 'Cracks heavy gas oil into lighter, more valuable products.', dataParams: [{label: 'Riser Temp', unit: '°C', min: 520, max: 550, isTemp: true}, {label: 'Regen Temp', unit: '°C', min: 680, max: 720, isTemp: true}], connections: [11, 20, 18] },
  { id: 10, name: 'Hydrocracker (HCU)', tag: 'R-450', type: 'REACTOR_GROUP', position: [10, 0, -10], color: '#2980b9', description: 'Cracks heavy molecules in presence of hydrogen.', dataParams: [{label: 'Reactor Press', unit: 'bar', min: 120, max: 150}, {label: 'Conversion', unit: '%', min: 80, max: 95}], connections: [18, 20] },
  { id: 11, name: 'Alkylation Unit (ALKY)', tag: 'R-500', type: 'REACTOR_GROUP', position: [20, 0, 0], color: '#8e44ad', description: 'Combines light olefins with isobutane to form high-octane alkylate.', dataParams: [{label: 'Rx Temp', unit: '°C', min: 5, max: 15, isTemp: true}, {label: 'Acid Strength', unit: '%', min: 90, max: 94}], connections: [20] },
  { id: 12, name: 'Diesel Hydrotreater (DHT)', tag: 'R-600', type: 'REACTOR_GROUP', position: [0, 0, 10], color: '#27ae60', description: 'Produces Ultra-Low Sulfur Diesel (ULSD).', dataParams: [{label: 'Reactor Temp', unit: '°C', min: 340, max: 370, isTemp: true}, {label: 'Product S', unit: 'ppm', min: 5, max: 10}], connections: [15, 17, 20] },
  { id: 13, name: 'Kero Hydrotreater', tag: 'R-650', type: 'REACTOR_GROUP', position: [-10, 0, -10], color: '#16a085', description: 'Desulfurizes kerosene for jet fuel production.', dataParams: [{label: 'Smoke Point', unit: 'mm', min: 20, max: 25}, {label: 'Product S', unit: 'ppm', min: 1, max: 10}], connections: [20] },
  { id: 14, name: 'Delayed Coker', tag: 'V-700', type: 'TALL_COLUMN', position: [20, 0, -20], color: '#2c3e50', description: 'Thermal cracking of vacuum residue into gases, distillates, and coke.', dataParams: [{label: 'Drum Press', unit: 'bar', min: 1.5, max: 3.5}, {label: 'Coke Yield', unit: 'wt%', min: 25, max: 35}], connections: [18, 9, 6] },
  { id: 15, name: 'Amine Treating Unit', tag: 'T-800', type: 'TALL_COLUMN', position: [30, 0, 10], color: '#1abc9c', description: 'Removes H2S and CO2 from sour gas streams.', dataParams: [{label: 'Amine Circ', unit: 'm3/h', min: 100, max: 150}, {label: 'H2S in Sweet', unit: 'ppm', min: 0, max: 5}], connections: [16] },
  { id: 16, name: 'Sulfur Recovery Unit (SRU)', tag: 'R-850', type: 'FURNACE', position: [40, 0, 10], color: '#f1c40f', description: 'Converts H2S into elemental liquid sulfur.', dataParams: [{label: 'Conversion', unit: '%', min: 98, max: 99.9}, {label: 'Firebox Temp', unit: '°C', min: 1100, max: 1300, isTemp: true}], connections: [] },
  { id: 17, name: 'Sour Water Stripper (SWS)', tag: 'T-900', type: 'TALL_COLUMN', position: [30, 0, 0], color: '#7f8c8d', description: 'Removes H2S and NH3 from combined refinery sour water.', dataParams: [{label: 'Feed Rate', unit: 'm3/h', min: 40, max: 60}, {label: 'Strip Water H2S', unit: 'ppm', min: 0, max: 10}], connections: [15] },
  { id: 18, name: 'LPG Recovery Unit', tag: 'T-950', type: 'EXCHANGER_TRAIN', position: [20, 0, 20], color: '#34495e', description: 'Separates mixed light ends into propane, butane, and fuel gas.', dataParams: [{label: 'C3 Purity', unit: '%', min: 95, max: 99}, {label: 'C4 Purity', unit: '%', min: 95, max: 99}], connections: [19] },
  { id: 19, name: 'Merox Unit', tag: 'V-980', type: 'HORIZONTAL_VESSEL', position: [30, 0, 20], color: '#2980b9', description: 'Sweetens LPG and light naphtha by converting mercaptans to disulfides.', dataParams: [{label: 'Product RSH', unit: 'ppm', min: 0, max: 5}, {label: 'Caustic Circ', unit: 'm3/h', min: 10, max: 20}], connections: [20] },
  { id: 20, name: 'Blending Unit', tag: 'M-1000', type: 'EXCHANGER_TRAIN', position: [40, 0, -10], color: '#d35400', description: 'Inline mixing of components to meet final product specifications.', dataParams: [{label: 'Gasoline RON', unit: '', min: 94, max: 96}, {label: 'Diesel Cetane', unit: '', min: 50, max: 55}], connections: [21] },
  { id: 21, name: 'Product Storage (Tank Farm)', tag: 'TK-FARM', type: 'TANK_FARM', position: [50, 0, -10], color: '#ecf0f1', description: 'Final atmospheric and pressurized storage for all products.', dataParams: [{label: 'Total Inventory', unit: '%', min: 60, max: 85}, {label: 'Shipments', unit: 'bbl/d', min: 150000, max: 200000}], connections: [] },
];
