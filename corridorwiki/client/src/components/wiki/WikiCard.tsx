import { useState } from 'react';
import type { WikiEntry } from '../../api/types';
import { DocumentChecklist } from './DocumentChecklist';
import { formatUSD, formatDuration } from '../../utils/formatters';

interface WikiCardProps {
  entry: WikiEntry;
}

export function WikiCard({ entry }: WikiCardProps) {
  const [expanded, setExpanded] = useState(false);

  const mandatoryCount = entry.documents_required.filter(
    (d) => d.mandatory,
  ).length;

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      {/* Header — always visible */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full px-5 py-4 flex items-center gap-4 hover:bg-gray-50 transition-colors text-left"
      >
        <div className="w-10 h-10 bg-emerald-50 rounded-lg flex items-center justify-center text-lg shrink-0">
          {'\u{1F4E6}'}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-bold text-gray-900">
            {entry.commodity_name}
          </p>
          <p className="text-xs text-gray-400 mt-0.5">
            HS {entry.commodity_hs_code} - {mandatoryCount} docs obligatoires
          </p>
        </div>
        <div className="flex items-center gap-4 text-xs text-gray-500">
          <div className="text-right">
            <p className="font-bold text-gray-700">
              {formatUSD(entry.estimated_cost_usd)}
            </p>
            <p>{formatDuration(entry.estimated_time_h)}</p>
          </div>
          <span
            className={`transition-transform ${expanded ? 'rotate-180' : ''}`}
          >
            {'\u25BC'}
          </span>
        </div>
      </button>

      {/* Expanded content */}
      {expanded && (
        <div className="px-5 pb-5 border-t border-gray-100">
          {/* Summary bar */}
          <div className="grid grid-cols-3 gap-4 py-4">
            <div className="text-center">
              <p className="text-lg font-bold text-emerald-600">
                {formatUSD(entry.estimated_cost_usd)}
              </p>
              <p className="text-[10px] text-gray-400 uppercase">
                Cout total estime
              </p>
            </div>
            <div className="text-center">
              <p className="text-lg font-bold text-blue-600">
                {formatDuration(entry.estimated_time_h)}
              </p>
              <p className="text-[10px] text-gray-400 uppercase">
                Duree transit
              </p>
            </div>
            <div className="text-center">
              <p className="text-lg font-bold text-gray-700">
                {entry.documents_required.length}
              </p>
              <p className="text-[10px] text-gray-400 uppercase">Documents</p>
            </div>
          </div>

          {/* Documents checklist */}
          <div className="mb-4">
            <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
              Documents requis
            </h4>
            <DocumentChecklist documents={entry.documents_required} />
          </div>

          {/* Tips */}
          {entry.tips && (
            <div className="bg-amber-50 border border-amber-100 rounded-lg p-4">
              <h4 className="text-xs font-semibold text-amber-700 uppercase tracking-wider mb-2">
                {'\u{1F4A1}'} Conseils terrain
              </h4>
              <p className="text-sm text-amber-800 leading-relaxed">
                {entry.tips}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
