import React, { useState } from 'react';
import { Copy, Check, Download, Upload } from 'lucide-react';
import { IEC_FORM_JSON_SCHEMA, IecFormData } from '../types/iec';
import { fromIecCertificateJson, toIecCertificateJson } from '../utils/iecValidation';

interface JsonSchemaViewProps {
  data: IecFormData;
  onImportJson: (imported: IecFormData) => void;
}

export const JsonSchemaView: React.FC<JsonSchemaViewProps> = ({ data, onImportJson }) => {
  const [copiedPayload, setCopiedPayload] = useState(false);
  const [copiedSchema, setCopiedSchema] = useState(false);
  const [importText, setImportText] = useState('');
  const [importMessage, setImportMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );

  const payloadString = JSON.stringify(toIecCertificateJson(data), null, 2);
  const schemaString = JSON.stringify(IEC_FORM_JSON_SCHEMA, null, 2);

  const handleCopy = async (text: string, which: 'payload' | 'schema') => {
    try {
      await navigator.clipboard.writeText(text);
      if (which === 'payload') {
        setCopiedPayload(true);
        setTimeout(() => setCopiedPayload(false), 1800);
      } else {
        setCopiedSchema(true);
        setTimeout(() => setCopiedSchema(false), 1800);
      }
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleDownloadJson = () => {
    const blob = new Blob([payloadString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `IEC-${data.iec_number || 'certificate'}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const handleImportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setImportMessage(null);
    try {
      const parsed = JSON.parse(importText);
      const converted = fromIecCertificateJson(parsed);
      if (!converted) {
        setImportMessage({
          type: 'err',
          text: 'JSON must contain an "iec_certificate" object matching the expected structure.',
        });
        return;
      }
      onImportJson(converted);
      setImportMessage({
        type: 'ok',
        text: `Imported ${converted.firm_name} (${converted.iec_number}) into the form.`,
      });
    } catch {
      setImportMessage({
        type: 'err',
        text: 'Invalid JSON syntax. Please check formatting and try again.',
      });
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-8 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">
            Structured IEC JSON Payload &amp; Schema
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Live serialized tender JSON output synchronized with your form fields.
          </p>
        </div>

        <button
          type="button"
          onClick={handleDownloadJson}
          className="inline-flex items-center gap-2 rounded-md bg-slate-900 px-4 py-2 text-xs font-medium text-white hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          Download JSON File
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Live IEC Payload */}
        <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 bg-slate-50">
            <h2 className="text-sm font-semibold text-slate-900">Generated IEC Certificate JSON</h2>
            <button
              type="button"
              onClick={() => handleCopy(payloadString, 'payload')}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 hover:text-blue-800"
            >
              {copiedPayload ? (
                <>
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  Copy JSON
                </>
              )}
            </button>
          </div>
          <pre
            className="p-4 text-xs font-mono text-slate-800 overflow-x-auto leading-relaxed max-h-[460px]"
            data-testid="json-payload-output"
          >
            {payloadString}
          </pre>
        </section>

        {/* Reference JSON Schema */}
        <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 bg-slate-50">
            <h2 className="text-sm font-semibold text-slate-900">Tender Form JSON Schema</h2>
            <button
              type="button"
              onClick={() => handleCopy(schemaString, 'schema')}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 hover:text-blue-800"
            >
              {copiedSchema ? (
                <>
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  Copy Schema
                </>
              )}
            </button>
          </div>
          <pre className="p-4 text-xs font-mono text-slate-800 overflow-x-auto leading-relaxed max-h-[460px]">
            {schemaString}
          </pre>
        </section>
      </div>

      {/* Import JSON Form */}
      <section className="bg-white border border-slate-200 rounded-lg p-5">
        <h2 className="text-sm font-semibold text-slate-900 mb-1">Import IEC JSON Payload</h2>
        <p className="text-xs text-slate-600 mb-3">
          Paste an existing <code className="font-mono">iec_certificate</code> JSON object to
          populate the form and regenerate the certificate.
        </p>
        <form onSubmit={handleImportSubmit} className="space-y-3">
          <label htmlFor="json_import_input" className="sr-only">
            Paste IEC Certificate JSON
          </label>
          <textarea
            id="json_import_input"
            rows={5}
            value={importText}
            onChange={(e) => setImportText(e.target.value)}
            placeholder='{ "iec_certificate": { "iec_code": "AAAPB9964C", ... } }'
            className="w-full rounded-md border border-slate-300 bg-slate-50 p-3 text-xs font-mono text-slate-900 focus:border-blue-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-700/15"
          />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-md bg-blue-700 px-4 py-2 text-xs font-medium text-white hover:bg-blue-800 transition-colors"
            >
              <Upload className="w-3.5 h-3.5" aria-hidden="true" />
              Apply JSON to Form
            </button>
            {importMessage && (
              <p
                role="status"
                className={`text-xs font-medium ${
                  importMessage.type === 'ok' ? 'text-emerald-700' : 'text-red-600'
                }`}
              >
                {importMessage.text}
              </p>
            )}
          </div>
        </form>
      </section>
    </div>
  );
};
