import React, { useState } from 'react';
import { Search, FolderOpen, Trash2, Plus } from 'lucide-react';
import { SavedIecRecord } from '../types/iec';
import { formatDateToIndian } from '../utils/iecValidation';

interface SavedRecordsViewProps {
  records: SavedIecRecord[];
  onLoadRecord: (record: SavedIecRecord) => void;
  onDeleteRecord: (id: string) => void;
  onCreateNew: () => void;
}

export const SavedRecordsView: React.FC<SavedRecordsViewProps> = ({
  records,
  onLoadRecord,
  onDeleteRecord,
  onCreateNew,
}) => {
  const [query, setQuery] = useState('');

  const filtered = records.filter((rec) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      rec.data.firm_name.toLowerCase().includes(q) ||
      rec.data.iec_number.toLowerCase().includes(q) ||
      rec.tenderRef.toLowerCase().includes(q) ||
      rec.data.signatory_name.toLowerCase().includes(q)
    );
  });

  return (
    <div className="max-w-6xl mx-auto px-6 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Saved Tender IEC Records</h1>
          <p className="text-sm text-slate-600 mt-1">
            Stored locally in your browser for quick loading into tender forms and print sheets.
          </p>
        </div>

        <button
          type="button"
          onClick={onCreateNew}
          className="inline-flex items-center gap-2 rounded-md bg-blue-700 px-4 py-2 text-xs font-medium text-white hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          New Certificate Draft
        </button>
      </div>

      {/* Search bar */}
      <div className="relative max-w-md">
        <Search
          className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
          aria-hidden="true"
        />
        <label htmlFor="saved_records_search" className="sr-only">
          Search saved IEC records
        </label>
        <input
          id="saved_records_search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by firm name, IEC code, or tender reference..."
          className="w-full rounded-md border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/15"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-lg p-10 text-center">
          <p className="text-sm font-medium text-slate-900">
            {records.length === 0 ? 'No saved IEC records yet' : 'No matching records found'}
          </p>
          <p className="text-xs text-slate-600 mt-1 mb-4">
            {records.length === 0
              ? 'Save a validated IEC form from the Certificate Builder to keep it handy for tenders.'
              : 'Try a different firm name, IEC code, or clear your search query.'}
          </p>
          {records.length === 0 && (
            <button
              type="button"
              onClick={onCreateNew}
              className="inline-flex items-center gap-2 rounded-md bg-slate-900 px-4 py-2 text-xs font-medium text-white hover:bg-slate-800"
            >
              Open Certificate Builder
            </button>
          )}
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4">IEC Code</th>
                  <th className="py-3 px-4">Firm Name</th>
                  <th className="py-3 px-4">Concern</th>
                  <th className="py-3 px-4">Issue Date</th>
                  <th className="py-3 px-4">Tender Ref</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {filtered.map((rec) => (
                  <tr key={rec.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-4 font-mono text-xs font-semibold text-slate-900">
                      {rec.data.iec_number}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-medium text-slate-900">{rec.data.firm_name}</div>
                      <div className="text-xs text-slate-500">
                        {rec.data.signatory_name} · {rec.data.registered_address.city}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-700">
                      {rec.data.nature_of_concern}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-slate-700">
                      {formatDateToIndian(rec.data.date_of_issue)}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-slate-600">
                      {rec.tenderRef || '—'}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onLoadRecord(rec)}
                          aria-label={`Load '${rec.data.firm_name}'`}
                          className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                        >
                          <FolderOpen className="w-3.5 h-3.5" aria-hidden="true" />
                          Load
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteRecord(rec.id)}
                          aria-label={`Delete '${rec.data.firm_name}'`}
                          className="inline-flex items-center gap-1.5 rounded-md border border-red-200 bg-white px-2.5 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 whitespace-nowrap"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
