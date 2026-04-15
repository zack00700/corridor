import type { VesselPosition, VesselTrack } from '../../api/types';
import { getCarrierColor, getNavStatusLabel, getNavStatusColor } from '../../utils/carriers';

interface VesselDetailPanelProps {
  vessel: VesselPosition;
  track: VesselTrack | null;
  onClose: () => void;
  onTrackHours: (hours: number) => void;
  trackHours: number;
}

export function VesselDetailPanel({
  vessel,
  track,
  onClose,
  onTrackHours,
  trackHours,
}: VesselDetailPanelProps) {
  const carrierColor = getCarrierColor(vessel.carrier);
  const navColor = getNavStatusColor(vessel.navStatus);

  const age = Date.now() - new Date(vessel.receivedAt).getTime();
  const ageMin = Math.round(age / 60000);

  return (
    <div className="absolute top-0 right-0 bottom-0 w-80 bg-white shadow-2xl z-[1001] overflow-y-auto border-l border-gray-200">
      {/* Header */}
      <div className="sticky top-0 bg-white border-b border-gray-200 px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-base truncate">
              {vessel.name || `MMSI ${vessel.mmsi}`}
            </h3>
            {vessel.carrier && (
              <p className="text-sm font-semibold" style={{ color: carrierColor }}>
                {vessel.carrier}
              </p>
            )}
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 ml-2 text-lg"
          >
            {'\u2715'}
          </button>
        </div>
      </div>

      <div className="px-4 py-3 space-y-4">
        {/* Identification */}
        <section>
          <h4 className="text-xs font-semibold text-gray-500 uppercase mb-2">
            Identification
          </h4>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <InfoRow label="MMSI" value={String(vessel.mmsi)} />
            {vessel.flag && <InfoRow label="Pavillon" value={vessel.flag} />}
            {vessel.vesselType && (
              <InfoRow label="Type" value={vessel.vesselType} />
            )}
          </div>
        </section>

        {/* Service */}
        {vessel.serviceName && (
          <section>
            <h4 className="text-xs font-semibold text-gray-500 uppercase mb-2">
              Service maritime
            </h4>
            <div
              className="bg-gray-50 rounded-lg p-3 border-l-4"
              style={{ borderColor: carrierColor }}
            >
              <p className="font-semibold text-sm">{vessel.serviceName}</p>
              <p className="text-xs text-gray-500">{vessel.carrier}</p>
            </div>
          </section>
        )}

        {/* Navigation */}
        <section>
          <h4 className="text-xs font-semibold text-gray-500 uppercase mb-2">
            Navigation
          </h4>
          <div className="space-y-2 text-sm">
            <div className="flex items-center gap-2">
              <span
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: navColor }}
              />
              <span>{getNavStatusLabel(vessel.navStatus)}</span>
            </div>
            {vessel.speed !== null && (
              <InfoRow
                label="Vitesse"
                value={`${vessel.speed.toFixed(1)} noeuds`}
              />
            )}
            {vessel.course !== null && (
              <InfoRow label="Cap" value={`${vessel.course.toFixed(0)}\u00B0`} />
            )}
            {vessel.destination && (
              <InfoRow label="Destination" value={vessel.destination} />
            )}
            <InfoRow
              label="Position"
              value={`${vessel.lat.toFixed(4)}, ${vessel.lon.toFixed(4)}`}
            />
            <InfoRow
              label="Derniere MAJ"
              value={
                ageMin < 60
                  ? `il y a ${ageMin} min`
                  : `il y a ${Math.round(ageMin / 60)}h`
              }
            />
          </div>
        </section>

        {/* Track controls */}
        <section>
          <h4 className="text-xs font-semibold text-gray-500 uppercase mb-2">
            Trace historique
          </h4>
          <div className="flex gap-1">
            {[6, 12, 24, 48].map((h) => (
              <button
                key={h}
                onClick={() => onTrackHours(h)}
                className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                  trackHours === h
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {h}h
              </button>
            ))}
          </div>
          {track && (
            <p className="text-xs text-gray-400 mt-2">
              {track.pointCount} positions sur {track.hours}h
            </p>
          )}
        </section>
      </div>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <span className="text-gray-500">{label}</span>
      <span className="font-medium text-gray-800">{value}</span>
    </div>
  );
}
