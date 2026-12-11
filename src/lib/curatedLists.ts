import type { Locale } from "@/i18n";

export interface CuratedList {
  readonly id: string;
  readonly name: Readonly<Record<Locale, string>>;
  readonly description: Readonly<Record<Locale, string>>;
  /** TMDB movie ids, checked against TMDB (title + year) when the list was written. */
  readonly movieIds: readonly number[];
}

export const CURATED_LISTS: readonly CuratedList[] = [
  {
    id: "espionage",
    name: { en: "Espionage", es: "Espionaje" },
    description: {
      en: "Cold War ghosts, double agents and modern field operatives.",
      es: "Fantasmas de la Guerra Fría, agentes dobles y operativos de hoy.",
    },
    movieIds: [
      49517, // Tinker Tailor Soldier Spy (2011)
      13580, // The Spy Who Came in from the Cold (1965)
      582, // The Lives of Others (2006)
      296098, // Bridge of Spies (2015)
      36557, // Casino Royale (2006)
      657, // From Russia with Love (1963)
      353081, // Mission: Impossible - Fallout (2018)
      2501, // The Bourne Identity (2002)
      2503, // The Bourne Ultimatum (2007)
      341013, // Atomic Blonde (2017)
      401981, // Red Sparrow (2018)
      157849, // A Most Wanted Man (2014)
      612, // Munich (2005)
      203801, // The Man from U.N.C.L.E. (2015)
      207703, // Kingsman: The Secret Service (2015)
      15247, // The Ipcress File (1965)
      213, // North by Northwest (1959)
      1092, // The Third Man (1949)
      522241, // The Courier (2020)
      8195, // Ronin (1998)
    ],
  },
  {
    id: "cia",
    name: { en: "The CIA on screen", es: "La CIA en el cine" },
    description: {
      en: "Analysts, operations and fallout inside the agency.",
      es: "Analistas, operaciones y consecuencias dentro de la agencia.",
    },
    movieIds: [
      1535, // Spy Game (2001)
      1247, // The Good Shepherd (2006)
      231, // Syriana (2005)
      68734, // Argo (2012)
      97630, // Zero Dark Thirty (2012)
      12113, // Body of Lies (2008)
      6538, // Charlie Wilson's War (2007)
      11963, // Three Days of the Condor (1975)
      4944, // Burn After Reading (2008)
      1647, // The Recruit (2003)
      38363, // Fair Game (2010)
      524348, // The Report (2019)
      9331, // Clear and Present Danger (1994)
      9869, // Patriot Games (1992)
      337170, // American Made (2017)
      302401, // Snowden (2016)
      27576, // Salt (2010)
      1669, // The Hunt for Red October (1990)
      137094, // Jack Ryan: Shadow Recruit (2014)
      2502, // The Bourne Supremacy (2004)
    ],
  },
  {
    id: "us-military-villain",
    name: {
      en: "When the US military isn't the good guy",
      es: "Cuando el ejército de EE. UU. no es el bueno",
    },
    description: {
      en: "War crimes, cover-ups, broken soldiers and brass out of control.",
      es: "Crímenes de guerra, encubrimientos, soldados rotos y mandos sin control.",
    },
    movieIds: [
      10142, // Casualties of War (1989)
      792, // Platoon (1986)
      28, // Apocalypse Now (1979)
      600, // Full Metal Jacket (1987)
      2604, // Born on the Fourth of July (1989)
      935, // Dr. Strangelove (1964)
      23518, // Seven Days in May (1964)
      10364, // Catch-22 (1970)
      2291, // Jacob's Ladder (1990)
      12528, // Southern Comfort (1981)
      881, // A Few Good Men (1992)
      10479, // Rules of Engagement (2000)
      6415, // Three Kings (1999)
      11600, // Redacted (2007)
      14111, // Battle for Haditha (2007)
      6973, // In the Valley of Elah (2007)
      8988, // Stop-Loss (2008)
      22972, // Green Zone (2010)
      253626, // Good Kill (2015)
      42449, // Hearts and Minds (1974)
    ],
  },
  {
    id: "found-footage-hidden-gems",
    name: {
      en: "Hidden-gem found footage",
      es: "Found footage poco conocido",
    },
    description: {
      en: "Lesser-known found footage, hardcore end included: haunted places, lost expeditions and killers on tape.",
      es: "Found footage poco conocido, con lo más crudo incluido: lugares embrujados, expediciones perdidas y asesinos grabados.",
    },
    movieIds: [
      27374, // Lake Mungo (2009)
      297608, // The Taking of Deborah Logan (2014)
      50698, // Grave Encounters (2011)
      250574, // Creep (2014)
      359246, // Hell House LLC (2015)
      279972, // Digging Up the Marrow (2015)
      174772, // Europa Report (2013)
      46146, // Troll Hunter (2010)
      210947, // Afflicted (2014)
      508642, // Gonjiam: Haunted Asylum (2018)
      207774, // The Borderlands (2014)
      21506, // Noroi: The Curse (2005)
      326446, // Savageland (2015)
      46221, // The Tunnel (2011)
      124470, // Exists (2014)
      185460, // Willow Creek (2013)
      169219, // The Dyatlov Pass Incident (2013)
      50357, // Apollo 18 (2011)
      443319, // Phoenix Forgotten (2017)
      532973, // Hell House LLC II: The Abaddon Hotel (2018)
      8689, // Cannibal Holocaust (1980)
      63197, // Megan Is Missing (2011)
      38410, // The Poughkeepsie Tapes (2007)
      10086, // Man Bites Dog (1992)
      153738, // Frankenstein's Army (2013)
      71622, // Atrocious (2010)
      886083, // Deadstream (2022)
      210842, // WNUF Halloween Special (2013)
    ],
  },
];
