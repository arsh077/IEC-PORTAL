import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { IecFormData } from '../types/iec';
import {
  buildDgftQrPayload,
  formatDateToIndian,
  formatRegisteredAddress,
} from '../utils/iecValidation';

interface IecCertificatePreviewProps {
  data: IecFormData;
  showWatermark: boolean;
  scale?: number;
  sheetRef?: React.Ref<HTMLDivElement>;
}

const EMBLEM_SRC = '/assets/aistudio/Golden_Lion_Capital_with_Satyamev_Jayate_ff465a15.png';

export const IecCertificatePreview: React.FC<IecCertificatePreviewProps> = ({
  data,
  showWatermark,
  scale = 1,
  sheetRef,
}) => {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [emblemFailed, setEmblemFailed] = useState(false);

  const qrPayload = buildDgftQrPayload(data);

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(qrPayload, {
      errorCorrectionLevel: 'M',
      margin: 1,
      width: 180,
      color: {
        dark: '#000000',
        light: '#ffffff',
      },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl('');
      });
    return () => {
      active = false;
    };
  }, [qrPayload]);

  const firmDisplay = data.firm_name.trim() || '________________';
  const iecDisplay = data.iec_number.trim().toUpperCase() || '__________';
  const panDisplay = data.pan.trim().toUpperCase() || '__________';
  const issueDateDisplay = formatDateToIndian(data.date_of_issue) || '__/__/____';
  const lastModifiedDisplay =
    formatDateToIndian(data.last_modified || data.date_of_issue) || '__/__/____';
  const addressDisplay = formatRegisteredAddress(data.registered_address) || '________________';
  const signatoryDisplay = data.signatory_name.trim() || '________________';
  const fileNumberDisplay = data.file_number.trim().toUpperCase() || '________________';

  const rows: Array<{ label: string; value: string; mono?: boolean }> = [
    { label: 'IEC', value: iecDisplay, mono: true },
    { label: 'स्थाई खाता सं.(पैन) /PAN', value: panDisplay, mono: true },
    { label: 'फर्म का नाम/Firm Name', value: firmDisplay },
    { label: 'निगम की प्रकृति /Nature of Concern', value: data.nature_of_concern },
    { label: 'जारी करने की तारीख/Date of Issue', value: issueDateDisplay },
    { label: 'पता/Registered Address', value: addressDisplay },
    { label: 'धारक का नाम / Name of the Signatory', value: signatoryDisplay },
    { label: 'Director / Partner Details', value: data.director_partner_details },
    { label: 'शाखा/इकाई /Branch Details', value: data.branch_details },
  ];

  // Approximate natural A4 content height ~ 920px; shrink wrapper box cleanly when scaled
  const scaledWidth = Math.round(740 * scale);

  return (
    <div
      className="print-only-outer mx-auto"
      style={{
        width: scale !== 1 ? `${scaledWidth}px` : '740px',
      }}
    >
      <div
        ref={sheetRef}
        className="print-only-sheet bg-white text-black shadow-lg select-text"
        style={{
          width: '740px',
          transform: scale !== 1 ? `scale(${scale})` : undefined,
          transformOrigin: 'top left',
        }}
        data-testid="iec-certificate-preview"
      >
        {/* Outer double border matching DGFT PDF */}
        <div className="p-2.5 bg-white">
          <div className="border-[3.5px] border-neutral-600 p-[2px]">
            <div
              className={`border border-neutral-600 px-6 py-4 relative ${
                showWatermark ? 'dgft-watermark-layer' : 'bg-white'
              }`}
            >
              {/* Government Emblem */}
              <div className="flex flex-col items-center text-center mb-3">
                {!emblemFailed ? (
                  <img
                    src={EMBLEM_SRC}
                    alt="State Emblem of India — Satyamev Jayate"
                    referrerPolicy="no-referrer"
                    onError={() => setEmblemFailed(true)}
                    className="w-[64px] h-auto mb-1.5 object-contain"
                  />
                ) : (
                  <div className="w-[56px] h-[66px] mb-1.5 border border-amber-700/40 rounded flex items-center justify-center text-[10px] font-certificate-serif text-amber-800 bg-amber-50/70">
                    Emblem
                  </div>
                )}

                <div className="font-certificate-serif text-[13px] leading-[1.35] font-bold text-neutral-900">
                  <p>Government of India</p>
                  <p>Ministry of Commerce and Industry</p>
                  <p>Directorate General of Foreign Trade</p>
                  <p>{data.office_title}</p>
                  <p>{data.office_address}</p>
                </div>
              </div>

              {/* Asymmetric Curved Black Title Banner matching PDF */}
              <div className="flex justify-center my-3.5">
                <div className="iec-banner-shape bg-black text-white font-certificate-serif font-bold text-[16.5px] tracking-normal px-14 py-2">
                  Importer-Exporter Code
                </div>
              </div>

              {/* Certification Text */}
              <div className="font-certificate-serif text-[12.5px] leading-[1.45] text-neutral-900 text-center max-w-[600px] mx-auto mb-4">
                <p>
                  This is to certify that{' '}
                  <strong className="font-bold">{firmDisplay}</strong> is issued an
                </p>
                <p>
                  Importer-Exporter Code (IEC){' '}
                  <strong className="font-bold">{iecDisplay}</strong> with details as follows -
                </p>
              </div>

              {/* Certificate Details Table (separated cell borders matching classic DGFT PDF) */}
              <div className="mb-4">
                <table className="w-full border-separate border-spacing-[2px] border border-neutral-800 font-certificate-serif text-[11.5px] leading-[1.35]">
                  <tbody>
                    {rows.map((row) => (
                      <tr key={row.label}>
                        <td className="border border-neutral-600 px-2.5 py-2 font-bold text-neutral-900 w-[34%] align-middle">
                          {row.label}
                        </td>
                        <td
                          className={`border border-neutral-600 px-2.5 py-2 text-neutral-900 align-middle break-words ${
                            row.mono ? 'tracking-wide' : ''
                          }`}
                        >
                          {row.value}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Footer Metadata + QR Code */}
              <div className="flex items-start justify-between gap-4 mb-4 font-certificate-serif text-[11.5px] text-neutral-900">
                <div className="space-y-2 pt-1 font-bold">
                  <p>
                    Last Modified : <span className="font-semibold">{lastModifiedDisplay}</span>
                  </p>
                  <p>
                    File Number : <span className="font-semibold">{fileNumberDisplay}</span>
                  </p>
                </div>

                <div className="shrink-0 bg-white p-1 border border-neutral-300">
                  {qrDataUrl ? (
                    <img
                      src={qrDataUrl}
                      alt={`DGFT Verification QR Code for ${iecDisplay}`}
                      referrerPolicy="no-referrer"
                      className="w-[88px] h-[88px] block"
                    />
                  ) : (
                    <div className="w-[88px] h-[88px] flex items-center justify-center text-[10px] text-neutral-500">
                      QR Code
                    </div>
                  )}
                </div>
              </div>

              {/* Official Note */}
              <p className="font-certificate-serif text-[10.5px] leading-[1.45] text-neutral-800 text-justify">
                Note : This is a system-generated certificate. Authenticity / Updated details of the
                IEC can be checked at official DGFT website{' '}
                <span className="underline">https://dgft.gov.in</span> by entering the IEC and Firm
                Name under Services &gt; View Any IEC Details. You can also authenticate the
                certificate by scanning the QR code.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
