import React, { useEffect, useRef, useState } from 'react';
import { Printer, Download, FileDown } from 'lucide-react';
import {
  DEFAULT_IEC_FORM_DATA,
  EMPTY_IEC_FORM_DATA,
  IecFormData,
  IecValidationErrors,
  SavedIecRecord,
} from './types/iec';
import {
  hasValidationErrors,
  toIecCertificateJson,
  validateIecForm,
} from './utils/iecValidation';
import { exportCertificateToPdf } from './utils/pdfExport';
import { loadSavedRecords, persistSavedRecords } from './utils/storage';
import { IecForm } from './components/IecForm';
import { IecCertificatePreview } from './components/IecCertificatePreview';
import { JsonSchemaView } from './components/JsonSchemaView';
import { SavedRecordsView } from './components/SavedRecordsView';

type ActiveTab = 'builder' | 'records' | 'json';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('builder');
  const [formData, setFormData] = useState<IecFormData>(DEFAULT_IEC_FORM_DATA);
  const [errors, setErrors] = useState<IecValidationErrors>({});
  const [readOnlyUnlocked, setReadOnlyUnlocked] = useState(false);
  const [tenderRef, setTenderRef] = useState('GEM/2026/B/4891204');
  const [showWatermark, setShowWatermark] = useState(true);
  const [previewZoom, setPreviewZoom] = useState<0.85 | 1>(0.85);
  const [saveStatusMessage, setSaveStatusMessage] = useState<string | null>(null);
  const [savedRecords, setSavedRecords] = useState<SavedIecRecord[]>(() => loadSavedRecords());
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const certificateSheetRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    persistSavedRecords(savedRecords);
  }, [savedRecords]);

  const handleFormChange = (updated: IecFormData) => {
    setFormData(updated);
    setSaveStatusMessage(null);
    if (Object.keys(errors).length > 0) {
      setErrors(validateIecForm(updated));
    }
  };

  const handleSaveDraft = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateIecForm(formData);
    setErrors(validation);
    if (hasValidationErrors(validation)) {
      setSaveStatusMessage(null);
      return;
    }

    const newRecord: SavedIecRecord = {
      id: `iec-${Date.now()}`,
      savedAt: new Date().toISOString(),
      tenderRef: tenderRef.trim(),
      data: formData,
    };

    setSavedRecords((prev) => [newRecord, ...prev]);
    setSaveStatusMessage('Validated and saved to tender records.');
  };

  const handleResetSample = () => {
    setFormData(DEFAULT_IEC_FORM_DATA);
    setTenderRef('GEM/2026/B/4891204');
    setErrors({});
    setSaveStatusMessage('Sample DGFT IEC data loaded.');
  };

  const handleClearForm = () => {
    setFormData(EMPTY_IEC_FORM_DATA);
    setTenderRef('');
    setReadOnlyUnlocked(true);
    setErrors({});
    setSaveStatusMessage(null);
  };

  const handleLoadRecord = (record: SavedIecRecord) => {
    setFormData(record.data);
    setTenderRef(record.tenderRef);
    setErrors({});
    setSaveStatusMessage(`Loaded '${record.data.firm_name}'.`);
    setActiveTab('builder');
  };

  const handleDeleteRecord = (id: string) => {
    setSavedRecords((prev) => prev.filter((item) => item.id !== id));
  };

  const handleImportJson = (imported: IecFormData) => {
    setFormData(imported);
    setErrors(validateIecForm(imported));
    setSaveStatusMessage('Imported from JSON payload.');
    setActiveTab('builder');
  };

  const handleDownloadJson = () => {
    const payload = JSON.stringify(toIecCertificateJson(formData), null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `IEC-${formData.iec_number || 'certificate'}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    if (activeTab !== 'builder') {
      setActiveTab('builder');
      setTimeout(() => window.print(), 120);
      return;
    }
    window.print();
  };

  const handleDownloadPdf = async () => {
    setPdfError(null);
    setIsExportingPdf(true);

    const runExport = async () => {
      try {
        if (!certificateSheetRef.current) {
          throw new Error('Certificate preview is not ready.');
        }
        const safeCode = (formData.iec_number || 'certificate')
          .trim()
          .toUpperCase()
          .replace(/[^A-Z0-9_-]/g, '');
        await exportCertificateToPdf(certificateSheetRef.current, `IEC-${safeCode}.pdf`);
      } catch {
        setPdfError('PDF generation failed. Use Print to save as PDF.');
      } finally {
        setIsExportingPdf(false);
      }
    };

    if (activeTab !== 'builder') {
      setActiveTab('builder');
      setTimeout(() => {
        void runExport();
      }, 220);
      return;
    }

    await runExport();
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Top Bar Contract: Brand wordmark — Nav links — 1 Primary Action */}
      <header className="no-print md:sticky md:top-0 z-30 bg-white border-b border-slate-200">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-14 md:h-16 flex items-center justify-between gap-4 md:gap-8">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('builder');
            }}
            className="font-display text-base sm:text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            DGFT IEC Studio
          </a>

          <nav aria-label="Primary" className="hidden md:flex items-center gap-6 text-sm font-medium">
            <button
              type="button"
              onClick={() => setActiveTab('builder')}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'builder'
                  ? 'border-blue-700 text-slate-900 font-semibold'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              Certificate Form
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('records')}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'records'
                  ? 'border-blue-700 text-slate-900 font-semibold'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              Saved Records ({savedRecords.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('json')}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'json'
                  ? 'border-blue-700 text-slate-900 font-semibold'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              JSON &amp; Schema
            </button>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={isExportingPdf}
              className="inline-flex items-center gap-2 rounded-md bg-slate-900 px-3 sm:px-4 py-2 text-xs font-medium text-white hover:bg-slate-800 disabled:opacity-60 disabled:cursor-wait transition-colors whitespace-nowrap shrink-0"
            >
              <FileDown className="w-4 h-4" aria-hidden="true" />
              {isExportingPdf ? 'Generating PDF...' : 'Download PDF'}
            </button>
          </div>
        </div>

        {/* Mobile navigation row (<768px) */}
        <nav
          aria-label="Mobile sections"
          className="md:hidden border-t border-slate-100 px-4 flex items-center gap-5 overflow-x-auto text-xs font-medium"
        >
          <button
            type="button"
            onClick={() => setActiveTab('builder')}
            className={`py-2.5 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'builder'
                ? 'border-blue-700 text-slate-900 font-semibold'
                : 'border-transparent text-slate-600'
            }`}
          >
            Certificate Form
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('records')}
            className={`py-2.5 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'records'
                ? 'border-blue-700 text-slate-900 font-semibold'
                : 'border-transparent text-slate-600'
            }`}
          >
            Saved Records ({savedRecords.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('json')}
            className={`py-2.5 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'json'
                ? 'border-blue-700 text-slate-900 font-semibold'
                : 'border-transparent text-slate-600'
            }`}
          >
            JSON &amp; Schema
          </button>
        </nav>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {activeTab === 'builder' && (
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-6">
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
              {/* Left Column: Structured Form */}
              <section
                aria-label="IEC Certificate Form"
                className="no-print xl:col-span-5 bg-white border border-slate-200 rounded-lg p-6"
              >
                <IecForm
                  data={formData}
                  errors={errors}
                  readOnlyUnlocked={readOnlyUnlocked}
                  tenderRef={tenderRef}
                  saveStatusMessage={saveStatusMessage}
                  onToggleReadOnly={() => setReadOnlyUnlocked((prev) => !prev)}
                  onTenderRefChange={setTenderRef}
                  onChange={handleFormChange}
                  onSaveDraft={handleSaveDraft}
                  onResetSample={handleResetSample}
                  onClearForm={handleClearForm}
                />
              </section>

              {/* Right Column: Live Exact PDF-Replica Certificate */}
              <section
                aria-label="Official IEC Certificate Preview"
                className="xl:col-span-7 flex flex-col"
              >
                {/* Workspace Preview Toolbar */}
                <div className="no-print flex flex-wrap items-center justify-between gap-3 mb-3 px-1">
                  <div className="flex items-center gap-3 text-xs text-slate-600">
                    <span className="font-semibold text-slate-900">
                      Live Certificate Preview
                    </span>
                    <span aria-hidden="true">·</span>
                    <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={showWatermark}
                        onChange={(e) => setShowWatermark(e.target.checked)}
                        className="rounded border-slate-300 text-blue-700 focus:ring-blue-700"
                      />
                      <span>DGFT Watermark</span>
                    </label>
                  </div>

                  <div className="flex items-center gap-2">
                    <div
                      className="inline-flex items-center p-0.5 bg-slate-200/80 rounded-md"
                      role="group"
                      aria-label="Certificate preview zoom"
                    >
                      <button
                        type="button"
                        onClick={() => setPreviewZoom(0.85)}
                        className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                          previewZoom === 0.85
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        Fit (85%)
                      </button>
                      <button
                        type="button"
                        onClick={() => setPreviewZoom(1)}
                        className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                          previewZoom === 1
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        100%
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={handleDownloadJson}
                      className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
                    >
                      <Download className="w-3.5 h-3.5" aria-hidden="true" />
                      Export JSON
                    </button>

                    <button
                      type="button"
                      onClick={handlePrint}
                      className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
                    >
                      <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                      Print
                    </button>
                  </div>
                </div>

                {pdfError && (
                  <p role="alert" className="no-print mb-2 text-xs text-red-600 px-1">
                    {pdfError}
                  </p>
                )}

                {/* Certificate Canvas Stage */}
                <div className="print-stage-container bg-slate-200/75 border border-slate-300 rounded-lg p-4 sm:p-6 overflow-x-auto">
                  <div
                    className="print-size-wrapper mx-auto"
                    style={{
                      width: previewZoom === 0.85 ? '629px' : '740px',
                      minHeight: previewZoom === 0.85 ? '775px' : '910px',
                    }}
                  >
                    <IecCertificatePreview
                      data={formData}
                      showWatermark={showWatermark}
                      scale={previewZoom}
                      sheetRef={certificateSheetRef}
                    />
                  </div>
                </div>
              </section>
            </div>
          </div>
        )}

        {activeTab === 'records' && (
          <SavedRecordsView
            records={savedRecords}
            onLoadRecord={handleLoadRecord}
            onDeleteRecord={handleDeleteRecord}
            onCreateNew={() => {
              handleClearForm();
              setActiveTab('builder');
            }}
          />
        )}

        {activeTab === 'json' && (
          <JsonSchemaView data={formData} onImportJson={handleImportJson} />
        )}
      </main>
    </div>
  );
}
