interface VesselFilterBarProps {
  zone: string;
  search: string;
  vesselCount: number;
  onZoneChange: (zone: string) => void;
  onSearchChange: (search: string) => void;
}

const ZONES = [
  { value: '', label: 'Toutes zones' },
  { value: 'west_africa', label: 'Afrique Ouest' },
  { value: 'east_africa', label: 'Afrique Est' },
  { value: 'southern_africa', label: 'Afrique Australe' },
  { value: 'north_africa', label: 'Afrique Nord' },
  { value: 'mediterranean', label: 'Mediterranee' },
];

export function VesselFilterBar({
  zone,
  search,
  vesselCount,
  onZoneChange,
  onSearchChange,
}: VesselFilterBarProps) {
  return (
    <div className="absolute top-4 left-1/2 -translate-x-1/2 z-[1000] flex items-center gap-2 bg-white rounded-xl shadow-lg px-3 py-2 border border-gray-200">
      {/* Zone filter */}
      <select
        value={zone}
        onChange={(e) => onZoneChange(e.target.value)}
        className="text-xs bg-gray-50 border border-gray-200 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-1 focus:ring-blue-400"
      >
        {ZONES.map((z) => (
          <option key={z.value} value={z.value}>
            {z.label}
          </option>
        ))}
      </select>

      {/* Search */}
      <div className="relative">
        <input
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Navire, MMSI, dest..."
          className="text-xs bg-gray-50 border border-gray-200 rounded-lg pl-7 pr-2 py-1.5 w-40 focus:outline-none focus:ring-1 focus:ring-blue-400"
        />
        <span className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400 text-xs">
          {'\u{1F50D}'}
        </span>
      </div>

      {/* Count */}
      <span className="text-xs text-gray-500 whitespace-nowrap">
        {vesselCount} navire{vesselCount !== 1 ? 's' : ''}
      </span>
    </div>
  );
}
