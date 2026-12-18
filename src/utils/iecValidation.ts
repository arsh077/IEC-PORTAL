import {
  DEFAULT_IEC_FORM_DATA,
  IecCertificateJsonPayload,
  IecFormData,
  IecValidationErrors,
  NATURE_OF_CONCERN_OPTIONS,
  NatureOfConcern,
} from '../types/iec';

export const PINCODE_REGEX = /^[1-9][0-9]{5}$/;
export const PAN_REGEX = /^[A-Z]{5}[0-9]{4}[A-Z]$/;
export const IEC_REGEX = /^[A-Z0-9]{10}$/;

export function formatDateToIndian(isoDate: string): string {
  const trimmed = isoDate.trim();
  if (!trimmed) return '';
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (!match) return trimmed;
  const [, year, month, day] = match;
  return `${day}/${month}/${year}`;
}

export function formatRegisteredAddress(address: IecFormData['registered_address']): string {
  return [address.line1, address.city, address.district, address.state, address.pincode]
    .map((part) => part.trim())
    .filter(Boolean)
    .join(', ');
}

export function validateIecForm(data: IecFormData): IecValidationErrors {
  const errors: IecValidationErrors = {};

  const iec = data.iec_number.trim().toUpperCase();
  if (!iec) {
    errors.iec_number = 'IEC Number is required.';
  } else if (!IEC_REGEX.test(iec)) {
    errors.iec_number = 'IEC Number must be a 10-character alphanumeric code (e.g., AAAPB9964C).';
  }

  const pan = data.pan.trim().toUpperCase();
  if (!pan) {
    errors.pan = 'PAN Number is required.';
  } else if (!PAN_REGEX.test(pan)) {
    errors.pan = 'Enter a valid 10-character PAN (e.g., AAAPB9964C).';
  }

  if (!data.firm_name.trim()) {
    errors.firm_name = 'Firm Name is required.';
  } else if (data.firm_name.trim().length < 2) {
    errors.firm_name = 'Firm Name must be at least 2 characters.';
  }

  if (!NATURE_OF_CONCERN_OPTIONS.includes(data.nature_of_concern)) {
    errors.nature_of_concern = 'Select a valid Nature of Concern.';
  }

  if (!data.date_of_issue.trim()) {
    errors.date_of_issue = 'Date of Issue is required.';
  }

  if (!data.registered_address.line1.trim()) {
    errors['registered_address.line1'] = 'Street Address is required.';
  }

  if (!data.registered_address.city.trim()) {
    errors['registered_address.city'] = 'City is required.';
  }

  if (!data.registered_address.state.trim()) {
    errors['registered_address.state'] = 'State is required.';
  }

  const pincode = data.registered_address.pincode.trim();
  if (!pincode) {
    errors['registered_address.pincode'] = 'Pincode is required.';
  } else if (!PINCODE_REGEX.test(pincode)) {
    errors['registered_address.pincode'] =
      'Pincode must be a 6-digit Indian postal code not starting with 0 (e.g., 400064).';
  }

  if (!data.signatory_name.trim()) {
    errors.signatory_name = 'Signatory Name is required.';
  }

  if (!data.file_number.trim()) {
    errors.file_number = 'DGFT File Number is required.';
  }

  return errors;
}

export function hasValidationErrors(errors: IecValidationErrors): boolean {
  return Object.keys(errors).length > 0;
}

export function splitAddressLine(line1: string): { premises: string; road: string } {
  const cleaned = line1.trim();
  if (!cleaned) return { premises: '', road: '' };
  const parts = cleaned.split(',').map((p) => p.trim()).filter(Boolean);
  if (parts.length <= 1) {
    return { premises: cleaned, road: '' };
  }
  const roadPart = parts[parts.length - 1];
  const premisesPart = parts.slice(0, -1).join(', ');
  return { premises: premisesPart, road: roadPart };
}

export function toIecCertificateJson(data: IecFormData): IecCertificateJsonPayload {
  const { premises, road } = splitAddressLine(data.registered_address.line1);
  return {
    iec_certificate: {
      iec_code: data.iec_number.trim().toUpperCase(),
      pan_number: data.pan.trim().toUpperCase(),
      firm_name: data.firm_name.trim(),
      business_type: data.nature_of_concern,
      date_of_issue: data.date_of_issue,
      last_modified: data.last_modified || data.date_of_issue,
      file_number: data.file_number.trim().toUpperCase(),
      signatory_details: {
        name: data.signatory_name.trim(),
        designation: data.signatory_designation.trim() || 'Authorized Signatory',
      },
      registered_address: {
        premises,
        road,
        city: data.registered_address.city.trim(),
        district: data.registered_address.district.trim(),
        state: data.registered_address.state.trim(),
        pincode: data.registered_address.pincode.trim(),
        country: 'India',
      },
    },
  };
}

export function fromIecCertificateJson(raw: unknown): IecFormData | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;

  if (obj.iec_certificate && typeof obj.iec_certificate === 'object') {
    const cert = obj.iec_certificate as Record<string, unknown>;
    const sig = (cert.signatory_details ?? {}) as Record<string, unknown>;
    const addr = (cert.registered_address ?? {}) as Record<string, unknown>;
    const line1 = [addr.premises, addr.road]
      .filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
      .join(', ');
    const concern =
      typeof cert.business_type === 'string' &&
      NATURE_OF_CONCERN_OPTIONS.includes(cert.business_type as NatureOfConcern)
        ? (cert.business_type as NatureOfConcern)
        : DEFAULT_IEC_FORM_DATA.nature_of_concern;

    return {
      ...DEFAULT_IEC_FORM_DATA,
      iec_number: typeof cert.iec_code === 'string' ? cert.iec_code : DEFAULT_IEC_FORM_DATA.iec_number,
      pan: typeof cert.pan_number === 'string' ? cert.pan_number : DEFAULT_IEC_FORM_DATA.pan,
      firm_name: typeof cert.firm_name === 'string' ? cert.firm_name : DEFAULT_IEC_FORM_DATA.firm_name,
      nature_of_concern: concern,
      date_of_issue:
        typeof cert.date_of_issue === 'string' ? cert.date_of_issue : DEFAULT_IEC_FORM_DATA.date_of_issue,
      last_modified:
        typeof cert.last_modified === 'string'
          ? cert.last_modified
          : typeof cert.date_of_issue === 'string'
          ? cert.date_of_issue
          : DEFAULT_IEC_FORM_DATA.last_modified,
      file_number: typeof cert.file_number === 'string' ? cert.file_number : DEFAULT_IEC_FORM_DATA.file_number,
      signatory_name: typeof sig.name === 'string' ? sig.name : DEFAULT_IEC_FORM_DATA.signatory_name,
      signatory_designation:
        typeof sig.designation === 'string' ? sig.designation : DEFAULT_IEC_FORM_DATA.signatory_designation,
      registered_address: {
        line1: line1 || DEFAULT_IEC_FORM_DATA.registered_address.line1,
        city: typeof addr.city === 'string' ? addr.city : DEFAULT_IEC_FORM_DATA.registered_address.city,
        district:
          typeof addr.district === 'string' ? addr.district : DEFAULT_IEC_FORM_DATA.registered_address.district,
        state: typeof addr.state === 'string' ? addr.state : DEFAULT_IEC_FORM_DATA.registered_address.state,
        pincode:
          typeof addr.pincode === 'string' ? addr.pincode : DEFAULT_IEC_FORM_DATA.registered_address.pincode,
      },
    };
  }

  return null;
}

export function buildDgftQrPayload(data: IecFormData): string {
  return [
    `https://dgft.gov.in/CP/?opt=view-any-iec`,
    `IEC:${data.iec_number.trim().toUpperCase()}`,
    `PAN:${data.pan.trim().toUpperCase()}`,
    `FIRM:${data.firm_name.trim()}`,
    `FILE:${data.file_number.trim().toUpperCase()}`,
    `ISSUE:${formatDateToIndian(data.date_of_issue)}`,
  ].join('|');
}

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

function randomChar(charset: string): string {
  return charset[Math.floor(Math.random() * charset.length)];
}

function randomDigits(length: number): string {
  let result = '';
  for (let i = 0; i < length; i += 1) {
    result += Math.floor(Math.random() * 10).toString();
  }
  return result;
}

const CONCERN_TO_PAN_TYPE: Record<NatureOfConcern, string> = {
  Proprietorship: 'P',
  Partnership: 'F',
  'Private Limited': 'C',
  'Public Limited': 'C',
  LLP: 'F',
  Trust: 'T',
  Society: 'A',
};

export function generateRandomIecCode(concern: NatureOfConcern = 'Proprietorship'): string {
  const fourth = CONCERN_TO_PAN_TYPE[concern] || 'P';
  return (
    randomChar(LETTERS) +
    randomChar(LETTERS) +
    randomChar(LETTERS) +
    fourth +
    randomChar(LETTERS) +
    randomDigits(4) +
    randomChar(LETTERS)
  );
}

export function generateRandomDgftFileNumber(officeTitle = ''): string {
  const upper = officeTitle.toUpperCase();
  let prefix = 'MUM';
  if (upper.includes('DELHI')) prefix = 'DEL';
  else if (upper.includes('CHENNAI')) prefix = 'CHN';
  else if (upper.includes('BENGALURU') || upper.includes('BANGALORE')) prefix = 'BLR';
  else if (upper.includes('KOLKATA')) prefix = 'KOL';

  const seq = randomDigits(6).padStart(8, '0');
  const amYears = ['23', '24', '25', '26', '27'];
  const amYear = amYears[Math.floor(Math.random() * amYears.length)];
  return `${prefix}IECPAPPLY${seq}AM${amYear}`;
}

export function generateRandomTenderRef(): string {
  const years = ['2025', '2026', '2027'];
  const year = years[Math.floor(Math.random() * years.length)];
  const firstDigit = (1 + Math.floor(Math.random() * 9)).toString();
  return `GEM/${year}/B/${firstDigit}${randomDigits(6)}`;
}
