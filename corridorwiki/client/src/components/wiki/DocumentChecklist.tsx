import type { WikiDocument } from '../../api/types';
import { formatUSD } from '../../utils/formatters';

interface DocumentChecklistProps {
  documents: WikiDocument[];
}

export function DocumentChecklist({ documents }: DocumentChecklistProps) {
  const totalCost = documents.reduce((s, d) => s + d.estimated_cost_usd, 0);

  return (
    <div>
      <div className="space-y-2">
        {documents.map((doc, i) => (
          <div
            key={i}
            className={`flex items-start gap-3 p-3 rounded-lg border ${
              doc.mandatory
                ? 'bg-red-50 border-red-100'
                : 'bg-gray-50 border-gray-100'
            }`}
          >
            {/* Checkbox icon */}
            <span className="text-sm mt-0.5">
              {doc.mandatory ? '\u{2757}' : '\u{2705}'}
            </span>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <p className="text-sm font-medium text-gray-900">{doc.name}</p>
                {doc.mandatory && (
                  <span className="text-[10px] px-1.5 py-0.5 bg-red-100 text-red-700 rounded font-medium">
                    OBLIGATOIRE
                  </span>
                )}
              </div>
              <p className="text-xs text-gray-500 mt-0.5">{doc.description}</p>
              <div className="flex items-center gap-3 mt-1 text-[11px] text-gray-400">
                <span>Emetteur : {doc.issuer}</span>
                {doc.estimated_cost_usd > 0 && (
                  <span className="font-medium text-gray-600">
                    {formatUSD(doc.estimated_cost_usd)}
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Total */}
      <div className="mt-3 pt-3 border-t border-gray-200 flex justify-between items-center text-sm">
        <span className="text-gray-500">
          Cout total documents ({documents.length})
        </span>
        <span className="font-bold text-gray-900">{formatUSD(totalCost)}</span>
      </div>
    </div>
  );
}
