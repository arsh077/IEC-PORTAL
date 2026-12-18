export const NATURE_OF_CONCERN_OPTIONS = [
  'Proprietorship',
  'Partnership',
  'Private Limited',
  'Public Limited',
  'LLP',
  'Trust',
  'Society',
] as const;

export type NatureOfConcern = (typeof NATURE_OF_CONCERN_OPTIONS)[number];

export interface RegisteredAddress {
  line1: string;
  city: string;
  district: string;
  state: string;
  pincode: string;
}

export interface IecFormData {
  iec_number: string;
  pan: string;
  firm_name: string;
  nature_of_concern: NatureOfConcern;
  date_of_issue: string;
  last_modified: string;
  registered_address: RegisteredAddress;
  signatory_name: string;
  signatory_designation: string;
  file_number: string;
  office_title: string;
  office_address: string;
  director_partner_details: string;
  branch_details: string;
}

export interface IecCertificateJsonPayload {
  iec_certificate: {
    iec_code: string;
    pan_number: string;
    firm_name: string;
    business_type: NatureOfConcern;
    date_of_issue: string;
    last_modified: string;
    file_number: string;
    signatory_details: {
      name: string;
      designation: string;
    };
    registered_address: {
      premises: string;
      road: string;
      city: string;
      district: string;
      state: string;
      pincode: string;
      country: string;
    };
  };
}

export interface SavedIecRecord {
  id: string;
  savedAt: string;
  tenderRef: string;
  data: IecFormData;
}

export interface IecValidationErrors {
  iec_number?: string;
  pan?: string;
  firm_name?: string;
  nature_of_concern?: string;
  date_of_issue?: string;
  last_modified?: string;
  'registered_address.line1'?: string;
  'registered_address.city'?: string;
  'registered_address.district'?: string;
  'registered_address.state'?: string;
  'registered_address.pincode'?: string;
  signatory_name?: string;
  file_number?: string;
}

export const DEFAULT_IEC_FORM_DATA: IecFormData = {
  iec_number: 'AAAPB9964C',
  pan: 'AAAPB9964C',
  firm_name: 'GAURANG ELECTRONIC INDUSTRIES',
  nature_of_concern: 'Proprietorship',
  date_of_issue: '2022-04-06',
  last_modified: '2022-04-06',
  registered_address: {
    line1: '44, GROUND FLOOR, BOMBAY TALKIES, COMPOUND, NANABHAI BHULESHWAR ROAD',
    city: 'MUMBAI',
    district: 'MUMBAI SUBURBAN',
    state: 'MAHARASHTRA',
    pincode: '400064',
  },
  signatory_name: 'BHUPESH NARHARI PRASAD TRIVEDI',
  signatory_designation: 'Proprietor / Authorized Signatory',
  file_number: 'MUMIECPAPPLY00001470AM23',
  office_title: 'Office of the Additional Director General of Foreign Trade, Mumbai',
  office_address: 'CGO Office, New Building, SE wing,New Marine Lines , Churchgate,Mumbai',
  director_partner_details: 'Refer online at https://dgft.gov.in or scan the QR Code',
  branch_details: 'Refer online at https://dgft.gov.in or scan the QR Code',
};

export const EMPTY_IEC_FORM_DATA: IecFormData = {
  iec_number: '',
  pan: '',
  firm_name: '',
  nature_of_concern: 'Proprietorship',
  date_of_issue: '',
  last_modified: '',
  registered_address: {
    line1: '',
    city: '',
    district: '',
    state: '',
    pincode: '',
  },
  signatory_name: '',
  signatory_designation: 'Authorized Signatory',
  file_number: '',
  office_title: 'Office of the Additional Director General of Foreign Trade, Mumbai',
  office_address: 'CGO Office, New Building, SE wing,New Marine Lines , Churchgate,Mumbai',
  director_partner_details: 'Refer online at https://dgft.gov.in or scan the QR Code',
  branch_details: 'Refer online at https://dgft.gov.in or scan the QR Code',
};

export const IEC_FORM_JSON_SCHEMA = {
  title: 'IEC Certificate Details Form',
  description: 'Please fill in the Importer-Exporter Code (IEC) details for the government tender.',
  type: 'object',
  required: ['iec_number', 'pan', 'firm_name', 'signatory_name', 'pincode'],
  properties: {
    iec_number: {
      type: 'string',
      title: 'IEC Number',
      default: 'AAAPB9964C',
      readOnly: true,
    },
    pan: {
      type: 'string',
      title: 'PAN Number',
      default: 'AAAPB9964C',
      readOnly: true,
    },
    firm_name: {
      type: 'string',
      title: 'Firm Name',
      default: 'GAURANG ELECTRONIC INDUSTRIES',
    },
    nature_of_concern: {
      type: 'string',
      title: 'Nature of Concern',
      enum: [...NATURE_OF_CONCERN_OPTIONS],
      default: 'Proprietorship',
    },
    date_of_issue: {
      type: 'string',
      format: 'date',
      title: 'Date of Issue',
      default: '2022-04-06',
    },
    registered_address: {
      type: 'object',
      title: 'Registered Address',
      properties: {
        line1: {
          type: 'string',
          title: 'Street Address',
          default: '44, GROUND FLOOR, BOMBAY TALKIES, COMPOUND, NANABHAI BHULESHWAR ROAD',
        },
        city: {
          type: 'string',
          title: 'City',
          default: 'MUMBAI',
        },
        district: {
          type: 'string',
          title: 'District',
          default: 'MUMBAI SUBURBAN',
        },
        state: {
          type: 'string',
          title: 'State',
          default: 'MAHARASHTRA',
        },
        pincode: {
          type: 'string',
          title: 'Pincode',
          default: '400064',
          pattern: '^[1-9][0-9]{5}$',
        },
      },
    },
    signatory_name: {
      type: 'string',
      title: 'Name of the Signatory / Authorized Person',
      default: 'BHUPESH NARHARI PRASAD TRIVEDI',
    },
    file_number: {
      type: 'string',
      title: 'DGFT File Number',
      default: 'MUMIECPAPPLY00001470AM23',
      readOnly: true,
    },
  },
} as const;
