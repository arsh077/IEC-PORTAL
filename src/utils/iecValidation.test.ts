import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_IEC_FORM_DATA, EMPTY_IEC_FORM_DATA } from '../types/iec';
import {
  PAN_REGEX,
  buildDgftQrPayload,
  formatDateToIndian,
  formatRegisteredAddress,
  fromIecCertificateJson,
  generateRandomDgftFileNumber,
  generateRandomIecCode,
  generateRandomTenderRef,
  hasValidationErrors,
  toIecCertificateJson,
  validateIecForm,
} from './iecValidation';

test('default IEC form data passes validation cleanly', () => {
  const errors = validateIecForm(DEFAULT_IEC_FORM_DATA);
  assert.equal(hasValidationErrors(errors), false);
});

test('empty IEC form data reports required field errors', () => {
  const errors = validateIecForm(EMPTY_IEC_FORM_DATA);
  assert.equal(hasValidationErrors(errors), true);
  assert.ok(errors.iec_number);
  assert.ok(errors.pan);
  assert.ok(errors.firm_name);
  assert.ok(errors.signatory_name);
  assert.ok(errors['registered_address.pincode']);
});

test('pincode validation enforces ^[1-9][0-9]{5}$', () => {
  const badZero = {
    ...DEFAULT_IEC_FORM_DATA,
    registered_address: { ...DEFAULT_IEC_FORM_DATA.registered_address, pincode: '040064' },
  };
  const badShort = {
    ...DEFAULT_IEC_FORM_DATA,
    registered_address: { ...DEFAULT_IEC_FORM_DATA.registered_address, pincode: '40006' },
  };
  const valid = {
    ...DEFAULT_IEC_FORM_DATA,
    registered_address: { ...DEFAULT_IEC_FORM_DATA.registered_address, pincode: '110001' },
  };

  assert.ok(validateIecForm(badZero)['registered_address.pincode']);
  assert.ok(validateIecForm(badShort)['registered_address.pincode']);
  assert.equal(validateIecForm(valid)['registered_address.pincode'], undefined);
});

test('formatDateToIndian converts ISO YYYY-MM-DD to DD/MM/YYYY', () => {
  assert.equal(formatDateToIndian('2022-04-06'), '06/04/2022');
  assert.equal(formatDateToIndian(''), '');
});

test('formatRegisteredAddress joins non-empty parts cleanly', () => {
  const formatted = formatRegisteredAddress(DEFAULT_IEC_FORM_DATA.registered_address);
  assert.equal(
    formatted,
    '44, GROUND FLOOR, BOMBAY TALKIES, COMPOUND, NANABHAI BHULESHWAR ROAD, MUMBAI, MUMBAI SUBURBAN, MAHARASHTRA, 400064'
  );
});

test('toIecCertificateJson and fromIecCertificateJson round-trip required fields', () => {
  const payload = toIecCertificateJson(DEFAULT_IEC_FORM_DATA);
  assert.equal(payload.iec_certificate.iec_code, 'AAAPB9964C');
  assert.equal(payload.iec_certificate.business_type, 'Proprietorship');
  assert.equal(payload.iec_certificate.registered_address.country, 'India');

  const restored = fromIecCertificateJson(payload);
  assert.ok(restored);
  assert.equal(restored.firm_name, DEFAULT_IEC_FORM_DATA.firm_name);
  assert.equal(restored.registered_address.pincode, '400064');
});

test('buildDgftQrPayload includes IEC code, firm name, and file number', () => {
  const qr = buildDgftQrPayload(DEFAULT_IEC_FORM_DATA);
  assert.ok(qr.includes('IEC:AAAPB9964C'));
  assert.ok(qr.includes('FIRM:GAURANG ELECTRONIC INDUSTRIES'));
  assert.ok(qr.includes('FILE:MUMIECPAPPLY00001470AM23'));
});

import { computeA4FitPlacement } from './pdfGeometry';

test('randomizer helpers generate valid PAN/IEC, DGFT file number, and GeM tender ref', () => {
  const iecPrivate = generateRandomIecCode('Private Limited');
  assert.match(iecPrivate, PAN_REGEX);
  assert.equal(iecPrivate[3], 'C');

  const fileNum = generateRandomDgftFileNumber('Office of the ADGFT, New Delhi');
  assert.match(fileNum, /^DELIECPAPPLY\d{8}AM\d{2}$/);

  const tender = generateRandomTenderRef();
  assert.match(tender, /^GEM\/202[5-7]\/B\/[1-9]\d{6}$/);
});

test('computeA4FitPlacement fits certificate proportionally inside A4 portrait margins', () => {
  const placement = computeA4FitPlacement(740, 910);
  assert.equal(placement.x, 8);
  assert.equal(placement.y, 8);
  assert.equal(placement.width, 194);
  assert.ok(placement.height <= 281);
  assert.ok(placement.height > 230);

  const tallPlacement = computeA4FitPlacement(500, 1200);
  assert.equal(tallPlacement.height, 281);
  assert.ok(tallPlacement.width < 194);
  assert.ok(tallPlacement.x > 8);
});
