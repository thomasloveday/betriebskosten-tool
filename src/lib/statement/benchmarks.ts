/**
 * Public averages the statement page compares against.
 * Values are per year so they sit next to the bill's yearly figures.
 */

export const SOURCES = {
  mieterbund: {
    label: { de: "Betriebskostenspiegel 2024, Deutscher Mieterbund", en: "Betriebskostenspiegel 2024, German Tenants’ Association" },
    url: "https://mieterbund.de/service/checks-formulare/betriebskosten/betriebskostenspiegel/",
  },
  heizspiegel: { label: "Heizspiegel", url: "https://www.heizspiegel.de/" },
  warmwasserspiegel: { label: "Warmwasserspiegel", url: "https://www.warmwasserspiegel.de/verbrauch-pruefen/" },
  bdew: { label: "BDEW", url: "https://www.bdew.de/presse/presseinformationen/zahl-der-woche-121-liter-leitungswasser/" },
} as const

/** Heating and hot water together, € per m² a year (Heizspiegel). */
export const AVG_HEATING_HOT_WATER_EUR_PER_M2 = 17
/** Hot water, litres a day per person (Warmwasserspiegel). */
export const AVG_HOT_WATER_L_PER_DAY = 33
/** Cold water, litres a day per person: 121 L of tap water (BDEW) less the hot share. */
export const AVG_COLD_WATER_L_PER_DAY = 88

/**
 * Mieterbund averages in € per m² a year, keyed by the line labels on the statement.
 * The two insurances are one figure in the Mieterbund table, so they are compared combined.
 */
export const MIETERBUND_EUR_PER_M2_YEAR: Record<string, number> = {
  Gebäudereinigung: 2.52,
  Müllbeseitigung: 1.92,
  Grundsteuer: 2.16,
  Gartenpflege: 1.8,
  Versicherungen: 3.72,
  "Schnee-/Glatteisbeseitigung": 0.48,
  Hauswartleistungen: 2.52,
  Schornsteinreinigung: 0.48,
  Straßenreinigung: 0.48,
  "Wartung Lüftungsanlage": 0.84,
  Beleuchtung: 0.72,
  "Wartung Rauchwarnmelder": 0.24,
  Niederschlagswasser: 0.48,
}
