/**
 * Generates a standards-compliant Brazilian PIX BR Code (EMV QRCPS-MPM) payload
 * with CRC16-CCITT (0x1021) checksum.
 */

function stripAccents(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9 .,-]/g, '')
    .trim();
}

function formatEmvField(id: string, value: string): string {
  const length = value.length.toString().padStart(2, '0');
  return `${id}${length}${value}`;
}

function crc16Ccitt(payload: string): string {
  let crc = 0xffff;
  for (let i = 0; i < payload.length; i += 1) {
    crc ^= payload.charCodeAt(i) << 8;
    for (let bit = 0; bit < 8; bit += 1) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ 0x1021) & 0xffff;
      } else {
        crc = (crc << 1) & 0xffff;
      }
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

export interface PixPayloadParams {
  pixKey: string;
  merchantName: string;
  merchantCity: string;
  amount: number;
  txid?: string;
}

export function generatePixPayload({
  pixKey,
  merchantName,
  merchantCity,
  amount,
  txid,
}: PixPayloadParams): string {
  const cleanKey = pixKey.trim() || 'contato@centraldealivio.com.br';
  const cleanName = (stripAccents(merchantName).toUpperCase() || 'GEOVANNA LOPES').slice(0, 25);
  const cleanCity = (stripAccents(merchantCity).toUpperCase() || 'SAO PAULO').slice(0, 15);
  const cleanTxid = (txid ? stripAccents(txid).replace(/\s+/g, '') : `PRESENTE${Date.now().toString().slice(-6)}`)
    .toUpperCase()
    .slice(0, 25) || '***';

  const merchantAccountInfo =
    formatEmvField('00', 'br.gov.bcb.pix') +
    formatEmvField('01', cleanKey);

  const additionalDataField = formatEmvField('05', cleanTxid);

  let payload =
    formatEmvField('00', '01') +
    formatEmvField('26', merchantAccountInfo) +
    formatEmvField('52', '0000') +
    formatEmvField('53', '986');

  if (amount > 0) {
    payload += formatEmvField('54', amount.toFixed(2));
  }

  payload +=
    formatEmvField('58', 'BR') +
    formatEmvField('59', cleanName) +
    formatEmvField('60', cleanCity) +
    formatEmvField('62', additionalDataField) +
    '6304';

  const checksum = crc16Ccitt(payload);
  return payload + checksum;
}
