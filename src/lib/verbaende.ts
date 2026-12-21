/**
 * Liste seriöser Zuchtverbände für das Verband-Dropdown.
 * Wird in ProfilForm (Dashboard) und Register-Seite verwendet.
 * Alphabetisch nach Kürzel sortiert.
 */
export const VERBAENDE = [
  { value: 'ABCA', label: 'ABCA — American Border Collie Association' },
  { value: 'ADRK', label: 'ADRK — Allgemeiner Deutscher Rottweiler-Klub' },
  { value: 'AKC', label: 'AKC — American Kennel Club' },
  { value: 'ASCA', label: 'ASCA — Australian Shepherd Club of America' },
  { value: 'CASD', label: 'CASD — Club für Australian Shepherds Deutschland' },
  { value: 'CfBrH', label: 'CfBrH — Club für Französische Hirtenhunde' },
  { value: 'CKC', label: 'CKC — Canadian Kennel Club' },
  { value: 'DCBS', label: 'DCBS — Deutscher Club für Bulldoggen' },
  { value: 'DK', label: 'DK — Deutscher Klub für Deutsche Doggen' },
  { value: 'DRC', label: 'DRC — Deutscher Retriever Club' },
  { value: 'DWZRV', label: 'DWZRV — Deutscher Windhundzucht- und Rennverband' },
  { value: 'FCI', label: 'FCI — Fédération Cynologique Internationale' },
  { value: 'IFR', label: 'IFR — International Federation for Rottweilers' },
  { value: 'ISDS', label: 'ISDS — International Sheep Dog Society' },
  { value: 'JRTCA', label: 'JRTCA — Jack Russell Terrier Club of America' },
  { value: 'KC', label: 'KC — The Kennel Club (UK)' },
  { value: 'KfT', label: 'KfT — Klub für Terrier' },
  { value: 'NAVHDA', label: 'NAVHDA — North American Versatile Hunting Dog Association' },
  { value: 'ÖKV', label: 'ÖKV — Österreichischer Kynologenverband' },
  { value: 'PDK', label: 'PDK — Pudel-Klub' },
  { value: 'PSK', label: 'PSK — Pinscher-Schnauzer-Klub' },
  { value: 'SKG', label: 'SKG — Schweizerische Kynologische Gesellschaft' },
  { value: 'SV', label: 'SV — Verein für Deutsche Schäferhunde' },
  { value: 'UKC', label: 'UKC — United Kennel Club' },
  { value: 'USCA', label: 'USCA — United Schutzhund Clubs of America' },
  { value: 'USRC', label: 'USRC — United States Rottweiler Club' },
  { value: 'VDH', label: 'VDH — Verband für das Deutsche Hundewesen' },
  { value: 'WUSV', label: 'WUSV — Weltunion der Vereine für Deutsche Schäferhunde' },
]

export function verbandId(name: string) {
  const known = VERBAENDE.find((verband) => name.trim().toLowerCase() === verband.value.toLowerCase())
  return (known?.value || name.trim().toLowerCase()).replace(/[^a-z0-9öäüß-]+/gi, '-')
}

export function verbandHref(name: string) {
  return `/zuchtverbaende#${encodeURIComponent(verbandId(name))}`
}
