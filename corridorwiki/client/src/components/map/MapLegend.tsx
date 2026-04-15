import { COLOR_MAP, COLOR_LABEL } from '../../utils/colors';
import { CARRIER_COLORS } from '../../utils/carriers';

interface MapLegendProps {
  showMaritime?: boolean;
}

export function MapLegend({ showMaritime = false }: MapLegendProps) {
  const congestionItems = ['green', 'orange', 'red', 'gray'];

  // Show top carriers in legend
  const legendCarriers = [
    { name: 'MSC', color: CARRIER_COLORS['MSC'] },
    { name: 'CMA CGM', color: CARRIER_COLORS['CMA CGM'] },
    { name: 'Maersk', color: CARRIER_COLORS['Maersk'] },
    { name: 'PIL', color: CARRIER_COLORS['PIL'] },
    { name: 'Hapag-Lloyd', color: CARRIER_COLORS['Hapag-Lloyd'] },
  ];

  return (
    <div className="absolute bottom-6 left-4 z-[1000] bg-white rounded-lg shadow-lg px-4 py-3 text-xs max-h-[70vh] overflow-y-auto">
      {/* Congestion legend */}
      <p className="font-semibold text-gray-700 mb-2">Corridors terrestres</p>
      {congestionItems.map((color) => (
        <div key={color} className="flex items-center gap-2 mb-1">
          <span
            className="w-5 h-1 rounded"
            style={{ backgroundColor: COLOR_MAP[color] }}
          />
          <span className="text-gray-600">{COLOR_LABEL[color]}</span>
        </div>
      ))}

      {/* Waypoint legend */}
      <div className="flex items-center gap-2 mt-2 mb-1">
        <span
          className="w-2.5 h-2.5 rounded-full inline-block"
          style={{ backgroundColor: '#dbeafe', border: '2px solid #3b82f6' }}
        />
        <span className="text-gray-600">Etape corridor</span>
      </div>
      <div className="flex items-center gap-2 mb-1">
        <span
          className="w-3 h-3 rounded-full inline-block"
          style={{ backgroundColor: '#fecaca', border: '2px solid #dc2626' }}
        />
        <span className="text-gray-600">Frontiere</span>
      </div>

      {/* Maritime legend */}
      <p className="font-semibold text-gray-700 mt-3 mb-2">Lignes maritimes</p>
      <div className="flex items-center gap-2 mb-1">
        <span
          className="w-5 h-0 rounded"
          style={{
            borderTop: '2px dashed #3b82f6',
          }}
        />
        <span className="text-gray-600">Service maritime</span>
      </div>
      <div className="flex items-center gap-2 mb-1">
        <span
          className="inline-block"
          style={{
            width: '8px',
            height: '8px',
            backgroundColor: '#3b82f6',
            transform: 'rotate(45deg)',
            border: '1.5px solid white',
            boxShadow: '0 0 2px rgba(0,0,0,0.3)',
          }}
        />
        <span className="text-gray-600">Port d'escale</span>
      </div>

      {/* Vessel legend (only when maritime layer is active) */}
      {showMaritime && (
        <>
          <p className="font-semibold text-gray-700 mt-3 mb-2">Navires AIS</p>
          {legendCarriers.map((c) => (
            <div key={c.name} className="flex items-center gap-2 mb-1">
              <span
                className="w-2.5 h-2.5 rounded-full inline-block"
                style={{ backgroundColor: c.color }}
              />
              <span className="text-gray-600">{c.name}</span>
            </div>
          ))}
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2.5 h-2.5 rounded-full bg-gray-400 inline-block" />
            <span className="text-gray-600">Autre / non identifie</span>
          </div>
          <div className="flex items-center gap-2 mt-1">
            <span
              className="w-5 h-0"
              style={{ borderTop: '2px dashed #3b82f6' }}
            />
            <span className="text-gray-600">Trace historique</span>
          </div>
        </>
      )}
    </div>
  );
}
