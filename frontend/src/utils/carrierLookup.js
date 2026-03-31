// ISO 6346 owner code → carrier name
// First 3 letters of a container number identify the owner
const PREFIX_MAP = {
  // MSC
  MSC: 'MSC', MED: 'MSC',
  // Maersk
  MAE: 'Maersk', MSK: 'Maersk', MRK: 'Maersk', TCN: 'Maersk',
  // Evergreen
  EVG: 'Evergreen', EIS: 'Evergreen', EGH: 'Evergreen',
  // CMA CGM
  CMA: 'CMA CGM', CGM: 'CMA CGM',
  // APL
  APH: 'APL',
  // Hapag-Lloyd
  HLC: 'Hapag-Lloyd',
  // COSCO
  COS: 'COSCO', CCL: 'COSCO',
  // OOCL
  OOL: 'OOCL', OOC: 'OOCL',
  // Yang Ming
  YML: 'Yang Ming', YMM: 'Yang Ming',
  // ZIM
  ZIM: 'ZIM',
  // ONE (Ocean Network Express)
  ONE: 'ONE',
  // NYK
  NYK: 'NYK Line',
  // MOL
  MOF: 'MOL',
  // K Line
  KNL: 'K Line',
  // Hamburg Süd
  HAS: 'Hamburg Süd', SUD: 'Hamburg Süd',
  // PIL
  PON: 'PIL',
  // Wan Hai
  WHL: 'Wan Hai',
  // Triton
  TTN: 'Triton', TCK: 'Triton', TRH: 'Triton',
  // SeaCastle
  SEG: 'SeaCastle',
  // Florens
  FSC: 'Florens',
  // Gold Fields
  GLD: 'Gold Fields',
};

/**
 * Given a container number like "MSCU1234567" or "EGSU5038094",
 * returns the carrier name or null if unknown.
 */
export function detectCarrier(containerNumber) {
  if (!containerNumber || containerNumber.length < 3) return null;
  const prefix = containerNumber.slice(0, 3).toUpperCase();
  return PREFIX_MAP[prefix] ?? null;
}
