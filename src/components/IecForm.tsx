import React from 'react';
import { Lock, Unlock, RotateCcw, Trash2, Save, Shuffle } from 'lucide-react';
import {
  IecFormData,
  IecValidationErrors,
  NATURE_OF_CONCERN_OPTIONS,
  NatureOfConcern,
} from '../types/iec';
import {
  generateRandomDgftFileNumber,
  generateRandomIecCode,
  generateRandomTenderRef,
} from '../utils/iecValidation';

interface IecFormProps {
  data: IecFormData;
  errors: IecValidationErrors;
  readOnlyUnlocked: boolean;
  tenderRef: string;
  saveStatusMessage: string | null;
  onToggleReadOnly: () => void;
  onTenderRefChange: (value: string) => void;
  onChange: (updated: IecFormData) => void;
  onSaveDraft: (e: React.FormEvent) => void;
  onResetSample: () => void;
  onClearForm: () => void;
}

const DGFT_OFFICE_PRESETS = [
  {
    id: 'mumbai',
    label: 'Mumbai (ADGFT)',
    title: 'Office of the Additional Director General of Foreign Trade, Mumbai',
    address: 'CGO Office, New Building, SE wing,New Marine Lines , Churchgate,Mumbai',
  },
  {
    id: 'delhi',
    label: 'New Delhi (CLA)',
    title: 'Office of the Additional Director General of Foreign Trade, New Delhi',
    address: 'A-Wing, Indraprastha Bhawan, I.P. Estate, New Delhi - 110002',
  },
  {
    id: 'chennai',
    label: 'Chennai',
    title: 'Office of the Additional Director General of Foreign Trade, Chennai',
    address: 'Shastri Bhawan Annexe, 4th Floor, 26 Haddows Road, Chennai - 600006',
  },
  {
    id: 'bengaluru',
    label: 'Bengaluru',
    title: 'Office of the Joint Director General of Foreign Trade, Bengaluru',
    address: 'Kendriya Sadan, 6th Floor, C & E Wing, Koramangala, Bengaluru - 560034',
  },
  {
    id: 'kolkata',
    label: 'Kolkata',
    title: 'Office of the Additional Director General of Foreign Trade, Kolkata',
    address: '4, Esplanade East, Kolkata - 700069',
  },
];

export const IecForm: React.FC<IecFormProps> = ({
  data,
  errors,
  readOnlyUnlocked,
  tenderRef,
  saveStatusMessage,
  onToggleReadOnly,
  onTenderRefChange,
  onChange,
  onSaveDraft,
  onResetSample,
  onClearForm,
}) => {
  const updateField = <K extends keyof IecFormData>(key: K, value: IecFormData[K]) => {
    onChange({ ...data, [key]: value });
  };

  const updateAddress = <K extends keyof IecFormData['registered_address']>(
    key: K,
    value: string
  ) => {
    onChange({
      ...data,
      registered_address: {
        ...data.registered_address,
        [key]: value,
      },
    });
  };

  const handlePresetOffice = (presetId: string) => {
    const preset = DGFT_OFFICE_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    onChange({
      ...data,
      office_title: preset.title,
      office_address: preset.address,
    });
  };

  const inputBaseClass =
    'w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/15 transition-colors';
  const inputErrorClass =
    'border-red-600 focus:border-red-600 focus:ring-red-600/15 bg-red-50/40';
  const readOnlyClass = 'bg-slate-100 text-slate-700 cursor-not-allowed';

  return (
    <form onSubmit={onSaveDraft} noValidate className="space-y-6">
      {/* Header & Utility Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">IEC Certificate Details Form</h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Fill in Importer-Exporter Code details for government tender verification.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onResetSample}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Load Sample
          </button>
          <button
            type="button"
            onClick={onClearForm}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            Clear
          </button>
        </div>
      </div>

      {/* Section 1: Official Identifiers */}
      <fieldset className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <legend className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            01. Official DGFT Identifiers
          </legend>
          <button
            type="button"
            onClick={onToggleReadOnly}
            aria-pressed={readOnlyUnlocked}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap shrink-0"
          >
            {readOnlyUnlocked ? (
              <>
                <Unlock className="w-3.5 h-3.5" aria-hidden="true" />
                Lock Read-Only Fields
              </>
            ) : (
              <>
                <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                Unlock Read-Only Fields
              </>
            )}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <div className="flex items-center justify-between gap-2 mb-1">
              <label htmlFor="iec_number" className="block text-xs font-medium text-slate-700">
                IEC Number <span className="text-red-600">*</span>
              </label>
              <button
                type="button"
                onClick={() => {
                  const nextCode = generateRandomIecCode(data.nature_of_concern);
                  onChange({ ...data, iec_number: nextCode, pan: nextCode });
                }}
                aria-label="Randomize IEC Number"
                className="inline-flex items-center gap-1 text-[11px] font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap shrink-0"
              >
                <Shuffle className="w-3 h-3" aria-hidden="true" />
                Randomize
              </button>
            </div>
            <input
              id="iec_number"
              name="iec_number"
              type="text"
              value={data.iec_number}
              readOnly={!readOnlyUnlocked}
              onChange={(e) => updateField('iec_number', e.target.value.toUpperCase())}
              placeholder="AAAPB9964C"
              maxLength={10}
              aria-invalid={Boolean(errors.iec_number)}
              className={`${inputBaseClass} font-mono uppercase ${
                !readOnlyUnlocked ? readOnlyClass : ''
              } ${errors.iec_number ? inputErrorClass : ''}`}
            />
            {errors.iec_number && (
              <p role="alert" className="mt-1 text-xs text-red-600">
                {errors.iec_number}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="pan" className="block text-xs font-medium text-slate-700 mb-1">
              PAN Number <span className="text-red-600">*</span>
            </label>
            <input
              id="pan"
              name="pan"
              type="text"
              value={data.pan}
              onChange={(e) => updateField('pan', e.target.value.toUpperCase())}
              placeholder="AAAPB9964C"
              maxLength={10}
              aria-invalid={Boolean(errors.pan)}
              className={`${inputBaseClass} font-mono uppercase ${
                errors.pan ? inputErrorClass : ''
              }`}
            />
            {errors.pan && (
              <p role="alert" className="mt-1 text-xs text-red-600">
                {errors.pan}
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <div className="flex items-center justify-between gap-2 mb-1">
              <label htmlFor="file_number" className="block text-xs font-medium text-slate-700">
                DGFT File Number
              </label>
              <button
                type="button"
                onClick={() =>
                  updateField('file_number', generateRandomDgftFileNumber(data.office_title))
                }
                aria-label="Randomize DGFT File Number"
                className="inline-flex items-center gap-1 text-[11px] font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap shrink-0"
              >
                <Shuffle className="w-3 h-3" aria-hidden="true" />
                Randomize
              </button>
            </div>
            <input
              id="file_number"
              name="file_number"
              type="text"
              value={data.file_number}
              readOnly={!readOnlyUnlocked}
              onChange={(e) => updateField('file_number', e.target.value.toUpperCase())}
              placeholder="MUMIECPAPPLY00001470AM23"
              aria-invalid={Boolean(errors.file_number)}
              className={`${inputBaseClass} font-mono uppercase ${
                !readOnlyUnlocked ? readOnlyClass : ''
              } ${errors.file_number ? inputErrorClass : ''}`}
            />
            {errors.file_number && (
              <p role="alert" className="mt-1 text-xs text-red-600">
                {errors.file_number}
              </p>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between gap-2 mb-1">
              <label htmlFor="tender_ref" className="block text-xs font-medium text-slate-700">
                Tender Reference (Optional)
              </label>
              <button
                type="button"
                onClick={() => onTenderRefChange(generateRandomTenderRef())}
                aria-label="Randomize Tender Reference"
                className="inline-flex items-center gap-1 text-[11px] font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap shrink-0"
              >
                <Shuffle className="w-3 h-3" aria-hidden="true" />
                Randomize
              </button>
            </div>
            <input
              id="tender_ref"
              name="tender_ref"
              type="text"
              value={tenderRef}
              onChange={(e) => onTenderRefChange(e.target.value)}
              placeholder="e.g., GEM/2026/B/4891204"
              className={`${inputBaseClass} font-mono`}
            />
          </div>
        </div>
      </fieldset>

      <hr className="border-slate-200" />

      {/* Section 2: Firm & Registration Details */}
      <fieldset className="space-y-4">
        <legend className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          02. Entity & Issue Details
        </legend>

        <div>
          <label htmlFor="firm_name" className="block text-xs font-medium text-slate-700 mb-1">
            Firm Name <span className="text-red-600">*</span>
          </label>
          <input
            id="firm_name"
            name="firm_name"
            type="text"
            value={data.firm_name}
            onChange={(e) => updateField('firm_name', e.target.value)}
            placeholder="GAURANG ELECTRONIC INDUSTRIES"
            aria-invalid={Boolean(errors.firm_name)}
            className={`${inputBaseClass} ${errors.firm_name ? inputErrorClass : ''}`}
          />
          {errors.firm_name && (
            <p role="alert" className="mt-1 text-xs text-red-600">
              {errors.firm_name}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label
              htmlFor="nature_of_concern"
              className="block text-xs font-medium text-slate-700 mb-1"
            >
              Nature of Concern
            </label>
            <select
              id="nature_of_concern"
              name="nature_of_concern"
              value={data.nature_of_concern}
              onChange={(e) => updateField('nature_of_concern', e.target.value as NatureOfConcern)}
              className={inputBaseClass}
            >
              {NATURE_OF_CONCERN_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="date_of_issue" className="block text-xs font-medium text-slate-700 mb-1">
              Date of Issue
            </label>
            <input
              id="date_of_issue"
              name="date_of_issue"
              type="date"
              value={data.date_of_issue}
              onChange={(e) => updateField('date_of_issue', e.target.value)}
              aria-invalid={Boolean(errors.date_of_issue)}
              className={`${inputBaseClass} font-mono ${
                errors.date_of_issue ? inputErrorClass : ''
              }`}
            />
            {errors.date_of_issue && (
              <p role="alert" className="mt-1 text-xs text-red-600">
                {errors.date_of_issue}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="last_modified" className="block text-xs font-medium text-slate-700 mb-1">
              Last Modified
            </label>
            <input
              id="last_modified"
              name="last_modified"
              type="date"
              value={data.last_modified}
              onChange={(e) => updateField('last_modified', e.target.value)}
              className={`${inputBaseClass} font-mono`}
            />
          </div>
        </div>
      </fieldset>

      <hr className="border-slate-200" />

      {/* Section 3: Registered Address */}
      <fieldset className="space-y-4">
        <legend className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          03. Registered Address
        </legend>

        <div>
          <label htmlFor="address_line1" className="block text-xs font-medium text-slate-700 mb-1">
            Street Address <span className="text-red-600">*</span>
          </label>
          <textarea
            id="address_line1"
            name="address_line1"
            rows={2}
            value={data.registered_address.line1}
            onChange={(e) => updateAddress('line1', e.target.value)}
            placeholder="44, GROUND FLOOR, BOMBAY TALKIES COMPOUND, NANABHAI BHULESHWAR ROAD"
            aria-invalid={Boolean(errors['registered_address.line1'])}
            className={`${inputBaseClass} ${
              errors['registered_address.line1'] ? inputErrorClass : ''
            }`}
          />
          {errors['registered_address.line1'] && (
            <p role="alert" className="mt-1 text-xs text-red-600">
              {errors['registered_address.line1']}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="address_city" className="block text-xs font-medium text-slate-700 mb-1">
              City <span className="text-red-600">*</span>
            </label>
            <input
              id="address_city"
              name="address_city"
              type="text"
              value={data.registered_address.city}
              onChange={(e) => updateAddress('city', e.target.value)}
              placeholder="MUMBAI"
              aria-invalid={Boolean(errors['registered_address.city'])}
              className={`${inputBaseClass} ${
                errors['registered_address.city'] ? inputErrorClass : ''
              }`}
            />
            {errors['registered_address.city'] && (
              <p role="alert" className="mt-1 text-xs text-red-600">
                {errors['registered_address.city']}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="address_district"
              className="block text-xs font-medium text-slate-700 mb-1"
            >
              District
            </label>
            <input
              id="address_district"
              name="address_district"
              type="text"
              value={data.registered_address.district}
              onChange={(e) => updateAddress('district', e.target.value)}
              placeholder="MUMBAI SUBURBAN"
              className={inputBaseClass}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="address_state"
              className="block text-xs font-medium text-slate-700 mb-1"
            >
              State <span className="text-red-600">*</span>
            </label>
            <input
              id="address_state"
              name="address_state"
              type="text"
              value={data.registered_address.state}
              onChange={(e) => updateAddress('state', e.target.value)}
              placeholder="MAHARASHTRA"
              aria-invalid={Boolean(errors['registered_address.state'])}
              className={`${inputBaseClass} ${
                errors['registered_address.state'] ? inputErrorClass : ''
              }`}
            />
            {errors['registered_address.state'] && (
              <p role="alert" className="mt-1 text-xs text-red-600">
                {errors['registered_address.state']}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="address_pincode"
              className="block text-xs font-medium text-slate-700 mb-1"
            >
              Pincode <span className="text-red-600">*</span>
            </label>
            <input
              id="address_pincode"
              name="address_pincode"
              type="text"
              inputMode="numeric"
              maxLength={6}
              value={data.registered_address.pincode}
              onChange={(e) => updateAddress('pincode', e.target.value.replace(/\D/g, ''))}
              placeholder="400064"
              aria-invalid={Boolean(errors['registered_address.pincode'])}
              className={`${inputBaseClass} font-mono ${
                errors['registered_address.pincode'] ? inputErrorClass : ''
              }`}
            />
            {errors['registered_address.pincode'] && (
              <p role="alert" className="mt-1 text-xs text-red-600">
                {errors['registered_address.pincode']}
              </p>
            )}
          </div>
        </div>
      </fieldset>

      <hr className="border-slate-200" />

      {/* Section 4: Signatory & Issuing Authority */}
      <fieldset className="space-y-4">
        <legend className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          04. Signatory & Issuing Office
        </legend>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="signatory_name"
              className="block text-xs font-medium text-slate-700 mb-1"
            >
              Name of the Signatory / Authorized Person <span className="text-red-600">*</span>
            </label>
            <input
              id="signatory_name"
              name="signatory_name"
              type="text"
              value={data.signatory_name}
              onChange={(e) => updateField('signatory_name', e.target.value)}
              placeholder="BHUPESH NARHARI PRASAD TRIVEDI"
              aria-invalid={Boolean(errors.signatory_name)}
              className={`${inputBaseClass} ${errors.signatory_name ? inputErrorClass : ''}`}
            />
            {errors.signatory_name && (
              <p role="alert" className="mt-1 text-xs text-red-600">
                {errors.signatory_name}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="signatory_designation"
              className="block text-xs font-medium text-slate-700 mb-1"
            >
              Designation (JSON Export)
            </label>
            <input
              id="signatory_designation"
              name="signatory_designation"
              type="text"
              value={data.signatory_designation}
              onChange={(e) => updateField('signatory_designation', e.target.value)}
              placeholder="Proprietor / Authorized Signatory"
              className={inputBaseClass}
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between gap-2 mb-1">
            <label htmlFor="office_preset" className="block text-xs font-medium text-slate-700">
              DGFT Regional Office Preset
            </label>
          </div>
          <select
            id="office_preset"
            aria-label="DGFT Regional Office Preset"
            onChange={(e) => handlePresetOffice(e.target.value)}
            defaultValue="mumbai"
            className={inputBaseClass}
          >
            {DGFT_OFFICE_PRESETS.map((preset) => (
              <option key={preset.id} value={preset.id}>
                {preset.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="office_title" className="block text-xs font-medium text-slate-700 mb-1">
            Issuing Office Header Line
          </label>
          <input
            id="office_title"
            name="office_title"
            type="text"
            value={data.office_title}
            onChange={(e) => updateField('office_title', e.target.value)}
            className={inputBaseClass}
          />
        </div>

        <div>
          <label htmlFor="office_address" className="block text-xs font-medium text-slate-700 mb-1">
            Issuing Office Address Line
          </label>
          <input
            id="office_address"
            name="office_address"
            type="text"
            value={data.office_address}
            onChange={(e) => updateField('office_address', e.target.value)}
            className={inputBaseClass}
          />
        </div>
      </fieldset>

      {/* Form Submit & Status Feedback */}
      <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-md bg-blue-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-700/30 transition-colors whitespace-nowrap shrink-0"
        >
          <Save className="w-4 h-4" aria-hidden="true" />
          Validate & Save Tender Record
        </button>

        {saveStatusMessage && (
          <p
            role="status"
            className="text-xs font-medium text-emerald-700"
            data-testid="form-save-status"
          >
            {saveStatusMessage}
          </p>
        )}
      </div>
    </form>
  );
};
