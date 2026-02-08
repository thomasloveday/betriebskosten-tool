/**
 * Sources and Assumptions for Betriebskosten Model
 * Extracted from Excel model "Sources & Assumptions" tab
 * Last updated: January 2025
 */

export interface Source {
  id: string;
  topic: string;
  topicDe: string;
  value: string;
  url: string | null;
}

export interface ModelAssumption {
  id: string;
  description: string;
  descriptionDe: string;
}

export const sources: Source[] = [
  {
    id: "heating-6-percent",
    topic: "Heating savings per degree",
    topicDe: "Heizkosten 6% pro Grad",
    value: "6% Einsparung pro °C",
    url: "https://www.verbraucherzentrale.de/wissen/energie/heizen-und-warmwasser/heizung-10-einfache-tipps-zum-heizkosten-sparen-13892"
  },
  {
    id: "water-saving-general",
    topic: "Water saving in everyday life",
    topicDe: "Wassersparen Alltag",
    value: "UBA Ratgeber",
    url: "https://www.umweltbundesamt.de/themen/wassersparen-im-alltag"
  },
  {
    id: "saving-showerhead",
    topic: "Water saving showerhead savings",
    topicDe: "Sparduschkopf Einsparung",
    value: "30-50% Wassereinsparung",
    url: "https://www.umweltbundesamt.de/umwelttipps-fuer-den-alltag/haushalt-wohnen/warmwasser"
  },
  {
    id: "flow-rate-normal",
    topic: "Normal flow rate",
    topicDe: "Durchflussrate normal",
    value: "12-15 L/min",
    url: "https://www.umweltbundesamt.de/umwelttipps-fuer-den-alltag/haushalt-wohnen/warmwasser"
  },
  {
    id: "flow-rate-saving",
    topic: "Saving showerhead flow rate",
    topicDe: "Durchflussrate Sparduschkopf",
    value: "6-7 L/min",
    url: "https://www.umweltbundesamt.de/umwelttipps-fuer-den-alltag/haushalt-wohnen/warmwasser"
  },
  {
    id: "cold-water-inlet-temp",
    topic: "Cold water inlet temperature (Berlin)",
    topicDe: "Kaltwasser-Zulauftemperatur NSHS",
    value: "11,4 °C",
    url: "https://www.bwb.de/de/analysedaten-nach-postleitzahlen.php?PLZ=13051"
  },
  {
    id: "hot-water-storage-temp",
    topic: "Hot water storage temperature",
    topicDe: "Warmwasser-Speichertemperatur",
    value: "60 °C",
    url: "https://www.umweltbundesamt.de/umwelttipps-fuer-den-alltag/heizen-bauen/warmwasser"
  },
  {
    id: "hot-water-energy-share",
    topic: "Hot water share of household energy",
    topicDe: "WW-Anteil am Energiebedarf",
    value: "~12% des Haushaltsenergieverbrauchs",
    url: "https://www.umweltbundesamt.de/daten/private-haushalte-konsum/wohnen/energieverbrauch-privater-haushalte"
  },
  {
    id: "heizkostenv-7",
    topic: "German Heating Cost Regulation §7",
    topicDe: "HeizkostenV §7",
    value: "50-70% verbrauchsabhängig",
    url: "https://www.gesetze-im-internet.de/heizkostenv/__7.html"
  },
  {
    id: "heizkostenv-full",
    topic: "German Heating Cost Regulation (full text)",
    topicDe: "HeizkostenV Volltext",
    value: "Verordnung über Heizkostenabrechnung",
    url: "https://www.gesetze-im-internet.de/heizkostenv/"
  },
  {
    id: "iwu-typology",
    topic: "IWU Building Typology",
    topicDe: "IWU Gebäudetypologie",
    value: "Deutsche Wohngebäudetypologie",
    url: "https://www.iwu.de/publikationen/fachinformationen/gebaeudetypologie/"
  },
  {
    id: "tabula",
    topic: "TABULA Project",
    topicDe: "TABULA Projekt",
    value: "EU-Gebäudetypologie",
    url: "https://episcope.eu/building-typology/"
  },
  {
    id: "wbs70",
    topic: "WBS70 Prefab Building Type",
    topicDe: "WBS70 Plattenbau",
    value: "DDR-Wohnungsbauserie 70",
    url: "https://www.iwu.de/fileadmin/publikationen/gebaeudebestand/episcope/2015_IWU_LogaEtAl_Deutsche-Wohngeb%C3%A4udetypologie.pdf"
  },
  {
    id: "bwb-fees",
    topic: "Berlin Water Utilities fees",
    topicDe: "Berliner Wasserbetriebe",
    value: "Gebühren und Tarife",
    url: "https://www.bwb.de/de/gebuehren.php"
  },
  {
    id: "bwb-fees-2024",
    topic: "Berlin Water Utilities fee sheet 2024",
    topicDe: "BWB Gebührenblatt 2024",
    value: "Aktuelle Wasserpreise Berlin",
    url: "https://www.bwb.de/de/assets/downloads/2024_gebuehrenblatt.pdf"
  },
  {
    id: "legionella",
    topic: "Legionella protection",
    topicDe: "Legionellenschutz",
    value: "DVGW W 551 - min. 60°C Speichertemperatur",
    url: "https://www.dvgw.de/themen/wasser/trinkwasser-trinkwasserinstallation/trinkwasserhygiene"
  },
  {
    id: "cold-water-temp-seasonal",
    topic: "Cold water inlet temperature (seasonal)",
    topicDe: "Kaltwasser-Zulauftemperatur",
    value: "8-15°C je nach Jahreszeit",
    url: null
  },
  {
    id: "shower-temp-cool",
    topic: "Shower temperature - Cool",
    topicDe: "Duschtemperatur (Kühl)",
    value: "32 °C",
    url: "https://www.kaufland.de/i/beratung/duschtemperatur/~3Sf02JEfPbfJfsQIGEC7Od/"
  },
  {
    id: "shower-temp-normal",
    topic: "Shower temperature - Normal",
    topicDe: "Duschtemperatur (Normal)",
    value: "36 °C",
    url: "https://www.energieverbraucher.de/de/tipp82-duschtemp-__2094/"
  },
  {
    id: "shower-temp-warm",
    topic: "Shower temperature - Warm",
    topicDe: "Duschtemperatur (Warm)",
    value: "40 °C",
    url: "https://www.energieverbraucher.de/de/tipp82-duschtemp-__2094/"
  },
  {
    id: "wbs70-floor-factor",
    topic: "WBS70 floor location factor",
    topicDe: "WBS70 Geschoss-Lage-Faktor",
    value: "EG ~1.2, MG ~1.0, DG ~1.15",
    url: "https://www.sbz-monteur.de/gut-zu-wissen/unbeheizte-nachbarraeume"
  },
  {
    id: "shower-share-hot-water",
    topic: "Shower share of hot water consumption",
    topicDe: "Duschanteil am Warmwasser (Schätzung)",
    value: "85% des WW für Baden/Duschen, 15% für Händewaschen. Ableitung: In dt. Wohnungen haben Waschmaschine/Geschirrspüler eigene Heizung, kein WW-Anschluss. Küche nutzt selten Warmwasserhahn. Hauptnutzung: Dusche/Badewanne.",
    url: "https://www.bdew.de/presse/presseinformationen/zahl-der-woche-121-liter-leitungswasser/"
  },
  {
    id: "cold-water-shower-share",
    topic: "Cold water share in showering",
    topicDe: "Kaltwasseranteil beim Duschen",
    value: "Berechnet aus Mischtemperatur-Formel: KW_Dusche = WW_Dusche × (1-WW_Anteil)/WW_Anteil. Restliches KW (Toilette, Waschmaschine, etc.) = Gesamt-KW - KW_Dusche",
    url: "https://de.wikipedia.org/wiki/Richmannsche_Mischungsregel"
  },
  {
    id: "bdew-water-usage-2023",
    topic: "BDEW drinking water usage 2023",
    topicDe: "BDEW Trinkwasserverwendung 2023",
    value: "36% Baden/Duschen/Körperpflege, 27% Toilette, 12% Wäsche, 6% Geschirrspülen, 6% Raumreinigung/Garten, 9% Kleingewerbe, 4% Essen/Trinken",
    url: "https://de.statista.com/statistik/daten/studie/12351/umfrage/trinkwasserverwendung-in-deutschen-haushalten/"
  },
  {
    id: "heizspiegel-2025",
    topic: "Heizspiegel 2025 (co2online / Deutscher Mieterbund)",
    topicDe: "Heizspiegel 2025",
    value: "Durchschn. Heiz- und Warmwasserkosten ~17 EUR/m²/Jahr (Fernwärme, MFH)",
    url: "https://www.heizspiegel.de/"
  },
  {
    id: "warmwasserspiegel-avg",
    topic: "German average warm water consumption per person",
    topicDe: "Durchschnittlicher Warmwasserverbrauch",
    value: "Warmwasserverbrauch ~33 L/Tag pro Person (BDEW 2023)",
    url: "https://www.warmwasserspiegel.de/verbrauch-pruefen/"
  },
  {
    id: "bdew-water-total-avg",
    topic: "German average total water consumption per person",
    topicDe: "Durchschnittlicher Wasserverbrauch gesamt",
    value: "~121 L/Tag gesamt pro Person (BDEW 2023); davon ~33 L Warmwasser → ~88 L Kaltwasser",
    url: "https://www.bdew.de/presse/presseinformationen/zahl-der-woche-121-liter-leitungswasser/"
  },
  {
    id: "mieterbund-betriebskostenspiegel-2024",
    topic: "German average operating costs per position (Betriebskostenspiegel)",
    topicDe: "Betriebskostenspiegel 2024",
    value: "Deutscher Mieterbund, Durchschnittswerte Abrechnungsjahr 2024 (EUR/m²/Monat)",
    url: "https://mieterbund.de/service/checks-formulare/betriebskosten/betriebskostenspiegel/"
  }
];

export const modelAssumptions: ModelAssumption[] = [
  {
    id: "proportional-model",
    description: "Proportional model: Behavior changes are calculated as percentage changes in consumption",
    descriptionDe: "Proportionales Modell: Verhaltensänderungen werden als prozentuale Änderung des Verbrauchs berechnet"
  },
  {
    id: "mixing-temperature",
    description: "Mixing temperature calculation: Hot water share = (T_shower - T_cold) / (T_hot - T_cold)",
    descriptionDe: "Mischtemperatur-Berechnung: WW-Anteil = (T_dusch - T_kalt) / (T_warm - T_kalt)"
  },
  {
    id: "shower-share",
    description: "Shower share: 85% of hot water is used for showering/bathing; 15% for hand washing (not behavior-changeable)",
    descriptionDe: "Duschanteil: 85% des Warmwassers entfällt auf Duschen/Baden; 15% auf Händewaschen (nicht verhaltensänderbar)"
  },
  {
    id: "base-costs",
    description: "Base costs (area-based): Distribution remains area-based, but building pool decreases with reduced consumption",
    descriptionDe: "Grundkosten (flächenbasiert): Verteilung bleibt flächenbasiert, aber Gebäude-Pool sinkt bei reduziertem Verbrauch"
  },
  {
    id: "consumption-costs",
    description: "Consumption costs: Directly proportional to individual consumption from reduced building pool",
    descriptionDe: "Verbrauchskosten: Direkt proportional zum individuellen Verbrauch aus reduziertem Gebäude-Pool"
  },
  {
    id: "cold-water-factors",
    description: "Cold water: Separate reduction factors for hot and cold water (based on mixing ratio)",
    descriptionDe: "Kaltwasser: Separate Reduktionsfaktoren für Warm- und Kaltwasser (basierend auf Mischverhältnis)"
  },
  {
    id: "heating-savings",
    description: "Heating savings: 6% per degree reduction in room temperature (Verbraucherzentrale)",
    descriptionDe: "Heizkosten-Einsparung: 6% pro Grad Absenkung der Raumtemperatur (Verbraucherzentrale)"
  },
  {
    id: "shower-temperatures",
    description: "Shower temperatures: Cool (32°C), Normal (36°C), Warm (40°C) - evenly distributed",
    descriptionDe: "Duschtemperaturen: Kühl (32°C), Normal (36°C), Warm (40°C) - gleichmäßig verteilt"
  }
];

/**
 * Model constants with their sources
 */
export const modelConstants = {
  coldWaterInletTemp: {
    value: 11.4,
    unit: "°C",
    sourceId: "cold-water-inlet-temp",
    note: "Average for Berlin (NHSH region)"
  },
  hotWaterStorageTemp: {
    value: 60,
    unit: "°C",
    sourceId: "hot-water-storage-temp",
    note: "Minimum for Legionella protection (DVGW W 551)"
  },
  flowRateNormal: {
    value: 12,
    unit: "L/min",
    sourceId: "flow-rate-normal",
    note: "Standard showerhead"
  },
  flowRateSaving: {
    value: 6,
    unit: "L/min",
    sourceId: "flow-rate-saving",
    note: "Water-saving showerhead"
  },
  showerShareOfHotWater: {
    value: 0.85,
    unit: "ratio",
    sourceId: "shower-share-hot-water",
    note: "85% of hot water used for showering/bathing"
  },
  baseCostRatio: {
    value: 0.3,
    unit: "ratio",
    sourceId: "heizkostenv-7",
    note: "30% base costs (HeizkostenV allows 30-50%)"
  },
  consumptionCostRatio: {
    value: 0.7,
    unit: "ratio",
    sourceId: "heizkostenv-7",
    note: "70% consumption-based costs"
  },
  heatingSavingsPerDegree: {
    value: 0.06,
    unit: "ratio",
    sourceId: "heating-6-percent",
    note: "6% savings per °C reduction"
  },
  showerTemperatures: {
    cool: { value: 32, unit: "°C", sourceId: "shower-temp-cool" },
    normal: { value: 36, unit: "°C", sourceId: "shower-temp-normal" },
    warm: { value: 40, unit: "°C", sourceId: "shower-temp-warm" }
  }
};

/**
 * Helper function to get source by ID
 */
export function getSourceById(id: string): Source | undefined {
  return sources.find(s => s.id === id);
}

/**
 * Helper function to get sources for a specific topic area
 */
export function getSourcesByTopic(keyword: string): Source[] {
  const lowerKeyword = keyword.toLowerCase();
  return sources.filter(s =>
    s.topic.toLowerCase().includes(lowerKeyword) ||
    s.topicDe.toLowerCase().includes(lowerKeyword)
  );
}

/**
 * Get all sources that have URLs (for citation purposes)
 */
export function getCitableSources(): Source[] {
  return sources.filter(s => s.url !== null);
}
