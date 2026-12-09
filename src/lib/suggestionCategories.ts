import { genreName } from "@/lib/tmdb/genres";
import type { Locale } from "@/i18n";

// Subcategorías por género para /suggestions. Ids de keyword verificados contra
// TMDB (/search/keyword + /discover/movie con >= 20 resultados por género).
// Ordenadas por cantidad de películas, máximo 20 por género.

export interface SuggestionSubcategory {
  readonly keywordId: number;
  readonly en: string;
  readonly es: string;
}

export interface SuggestionCategory {
  readonly genreId: number;
  readonly es: string;
  readonly subs: readonly SuggestionSubcategory[];
}

export const SUGGESTION_CATEGORIES: readonly SuggestionCategory[] = [
  {
    genreId: 27,
    es: "Terror",
    subs: [
      { keywordId: 10714, en: "serial killer", es: "Asesinos en serie" },
      { keywordId: 12339, en: "slasher", es: "Slasher" },
      { keywordId: 10292, en: "gore", es: "Gore" },
      { keywordId: 12377, en: "zombie", es: "Zombis" },
      { keywordId: 1299, en: "monster", es: "Monstruos" },
      { keywordId: 6152, en: "supernatural", es: "Sobrenatural" },
      { keywordId: 3133, en: "vampire", es: "Vampiros" },
      { keywordId: 163053, en: "found footage", es: "Metraje encontrado" },
      { keywordId: 162846, en: "ghost", es: "Fantasmas" },
      { keywordId: 15001, en: "demon", es: "Demonios" },
      { keywordId: 3358, en: "haunted house", es: "Casas embrujadas" },
      { keywordId: 9712, en: "possession", es: "Posesiones" },
      {
        keywordId: 50009,
        en: "survival horror",
        es: "Terror de supervivencia",
      },
      { keywordId: 12564, en: "werewolf", es: "Hombres lobo" },
      {
        keywordId: 295907,
        en: "psychological horror",
        es: "Terror psicológico",
      },
      { keywordId: 616, en: "witch", es: "Brujas" },
      { keywordId: 156174, en: "occult", es: "Ocultismo" },
      { keywordId: 283085, en: "body horror", es: "Terror corporal" },
      { keywordId: 6158, en: "cult", es: "Sectas" },
      { keywordId: 2626, en: "exorcism", es: "Exorcismos" },
    ],
  },
  {
    genreId: 28,
    es: "Acción",
    subs: [
      { keywordId: 779, en: "martial arts", es: "Artes marciales" },
      { keywordId: 9748, en: "revenge", es: "Venganza" },
      { keywordId: 9715, en: "superhero", es: "Superhéroes" },
      { keywordId: 782, en: "assassin", es: "Asesinos a sueldo" },
      { keywordId: 3149, en: "gangster", es: "Gánsteres" },
      { keywordId: 470, en: "spy", es: "Espías" },
      { keywordId: 10950, en: "shootout", es: "Tiroteos" },
      { keywordId: 780, en: "kung fu", es: "Kung fu" },
      { keywordId: 10051, en: "heist", es: "Atracos" },
      { keywordId: 3070, en: "mercenary", es: "Mercenarios" },
      { keywordId: 162365, en: "military", es: "Militar" },
      { keywordId: 7002, en: "vigilante", es: "Justiciero" },
      { keywordId: 1568, en: "undercover", es: "Agente encubierto" },
      { keywordId: 1562, en: "hostage", es: "Rehenes" },
      { keywordId: 10617, en: "disaster", es: "Desastres" },
      { keywordId: 10278, en: "ninja", es: "Ninjas" },
      { keywordId: 801, en: "bounty hunter", es: "Cazarrecompensas" },
    ],
  },
  {
    genreId: 35,
    es: "Comedia",
    subs: [
      { keywordId: 10123, en: "dark comedy", es: "Humor oscuro" },
      { keywordId: 6270, en: "high school", es: "Secundaria" },
      { keywordId: 8201, en: "satire", es: "Sátira" },
      { keywordId: 13027, en: "wedding", es: "Bodas" },
      { keywordId: 9755, en: "parody", es: "Parodia" },
      { keywordId: 7312, en: "road trip", es: "Viajes por carretera" },
      { keywordId: 309974, en: "absurd", es: "Absurdo" },
      { keywordId: 11931, en: "spoof", es: "Sátira de género" },
      { keywordId: 167541, en: "buddy comedy", es: "Comedia de amigos" },
      { keywordId: 11800, en: "mockumentary", es: "Falso documental" },
      { keywordId: 155722, en: "teen comedy", es: "Comedia adolescente" },
      { keywordId: 11860, en: "fish out of water", es: "Fuera de su elemento" },
      { keywordId: 11663, en: "camp", es: "Camp" },
    ],
  },
  {
    genreId: 18,
    es: "Drama",
    subs: [
      {
        keywordId: 9672,
        en: "based on true story",
        es: "Basada en hechos reales",
      },
      { keywordId: 5565, en: "biography", es: "Biografía" },
      { keywordId: 10683, en: "coming of age", es: "Crecer" },
      { keywordId: 6054, en: "friendship", es: "Amistad" },
      { keywordId: 6075, en: "sports", es: "Deporte" },
      { keywordId: 1415, en: "small town", es: "Pueblos pequeños" },
      { keywordId: 378, en: "prison", es: "Cárcel" },
      { keywordId: 10508, en: "teacher", es: "Profesores" },
      { keywordId: 9872, en: "grief", es: "Duelo" },
      { keywordId: 10614, en: "tragedy", es: "Tragedia" },
      { keywordId: 41329, en: "mental illness", es: "Salud mental" },
      { keywordId: 14514, en: "class differences", es: "Clases sociales" },
      { keywordId: 11436, en: "redemption", es: "Redención" },
      { keywordId: 33519, en: "courtroom", es: "Juicios" },
      { keywordId: 6782, en: "addiction", es: "Adicciones" },
      { keywordId: 12279, en: "family drama", es: "Drama familiar" },
      { keywordId: 194451, en: "social issues", es: "Temas sociales" },
      { keywordId: 1900, en: "immigration", es: "Inmigración" },
      { keywordId: 283297, en: "music", es: "Música" },
    ],
  },
  {
    genreId: 878,
    es: "Ciencia ficción",
    subs: [
      { keywordId: 9951, en: "alien", es: "Extraterrestres" },
      { keywordId: 4565, en: "dystopia", es: "Distopía" },
      { keywordId: 4379, en: "time travel", es: "Viajes en el tiempo" },
      { keywordId: 14544, en: "robot", es: "Robots" },
      { keywordId: 9882, en: "space", es: "Espacio" },
      { keywordId: 14909, en: "alien invasion", es: "Invasión alienígena" },
      { keywordId: 12190, en: "cyberpunk", es: "Cyberpunk" },
      { keywordId: 1852, en: "mutant", es: "Mutantes" },
      { keywordId: 3801, en: "space travel", es: "Viajes espaciales" },
      { keywordId: 803, en: "android", es: "Androides" },
      { keywordId: 161176, en: "space opera", es: "Ópera espacial" },
      { keywordId: 188957, en: "virus", es: "Virus" },
      { keywordId: 10854, en: "time loop", es: "Bucle temporal" },
      { keywordId: 402, en: "clone", es: "Clones" },
      {
        keywordId: 163561,
        en: "genetic engineering",
        es: "Ingeniería genética",
      },
    ],
  },
  {
    genreId: 53,
    es: "Suspenso",
    subs: [
      { keywordId: 9826, en: "murder", es: "Asesinatos" },
      { keywordId: 9748, en: "revenge", es: "Venganza" },
      { keywordId: 10714, en: "serial killer", es: "Asesinos en serie" },
      { keywordId: 1930, en: "kidnapping", es: "Secuestros" },
      { keywordId: 703, en: "detective", es: "Detectives" },
      {
        keywordId: 12565,
        en: "psychological thriller",
        es: "Thriller psicológico",
      },
      { keywordId: 470, en: "spy", es: "Espías" },
      { keywordId: 10410, en: "conspiracy", es: "Conspiración" },
      { keywordId: 1562, en: "hostage", es: "Rehenes" },
      { keywordId: 10051, en: "heist", es: "Atracos" },
      { keywordId: 2340, en: "paranoia", es: "Paranoia" },
      { keywordId: 14903, en: "home invasion", es: "Invasión de hogar" },
      { keywordId: 12570, en: "whodunit", es: "Quién fue" },
      { keywordId: 1936, en: "blackmail", es: "Chantaje" },
      { keywordId: 6844, en: "stalker", es: "Acosadores" },
      { keywordId: 207767, en: "erotic thriller", es: "Thriller erótico" },
      { keywordId: 1453, en: "amnesia", es: "Amnesia" },
      { keywordId: 209817, en: "political thriller", es: "Thriller político" },
      { keywordId: 15076, en: "cat and mouse", es: "Gato y ratón" },
    ],
  },
  {
    genreId: 10749,
    es: "Romance",
    subs: [
      { keywordId: 128, en: "love triangle", es: "Triángulo amoroso" },
      { keywordId: 13027, en: "wedding", es: "Bodas" },
      { keywordId: 65, en: "holiday", es: "Romance festivo" },
      { keywordId: 34094, en: "extramarital affair", es: "Infidelidad" },
      { keywordId: 3691, en: "forbidden love", es: "Amor prohibido" },
      { keywordId: 157303, en: "first love", es: "Primer amor" },
      { keywordId: 10048, en: "unrequited love", es: "Amor no correspondido" },
      {
        keywordId: 10131,
        en: "interracial relationship",
        es: "Relaciones interraciales",
      },
      {
        keywordId: 165301,
        en: "opposites attract",
        es: "Los opuestos se atraen",
      },
      { keywordId: 215295, en: "love story", es: "Historia de amor" },
      { keywordId: 34004, en: "second chance", es: "Segunda oportunidad" },
    ],
  },
  {
    genreId: 16,
    es: "Animación",
    subs: [
      { keywordId: 210024, en: "anime", es: "Anime" },
      {
        keywordId: 161919,
        en: "adult animation",
        es: "Animación para adultos",
      },
      { keywordId: 9715, en: "superhero", es: "Superhéroes" },
      { keywordId: 2343, en: "magic", es: "Magia" },
      { keywordId: 4344, en: "musical", es: "Musicales" },
      { keywordId: 6054, en: "friendship", es: "Amistad" },
      { keywordId: 207317, en: "christmas", es: "Navidad" },
      { keywordId: 10121, en: "stop motion", es: "Stop motion" },
      { keywordId: 10683, en: "coming of age", es: "Crecer" },
      { keywordId: 7376, en: "princess", es: "Princesas" },
      { keywordId: 1299, en: "monster", es: "Monstruos" },
      { keywordId: 12554, en: "dragon", es: "Dragones" },
      { keywordId: 14544, en: "robot", es: "Robots" },
      { keywordId: 3205, en: "fairy tale", es: "Cuentos de hadas" },
      { keywordId: 12988, en: "pirate", es: "Piratas" },
      { keywordId: 267848, en: "talking animal", es: "Animales parlantes" },
      { keywordId: 10159, en: "computer animation", es: "Animación digital" },
      { keywordId: 12616, en: "dinosaur", es: "Dinosaurios" },
    ],
  },
  {
    genreId: 14,
    es: "Fantasía",
    subs: [
      { keywordId: 2343, en: "magic", es: "Magia" },
      { keywordId: 616, en: "witch", es: "Brujas" },
      { keywordId: 162846, en: "ghost", es: "Fantasmas" },
      { keywordId: 3205, en: "fairy tale", es: "Cuentos de hadas" },
      { keywordId: 3133, en: "vampire", es: "Vampiros" },
      { keywordId: 12554, en: "dragon", es: "Dragones" },
      { keywordId: 177912, en: "wizard", es: "Magos" },
      { keywordId: 234213, en: "sword and sorcery", es: "Espada y brujería" },
      { keywordId: 2710, en: "fairy", es: "Hadas" },
      { keywordId: 2035, en: "mythology", es: "Mitología" },
      { keywordId: 10541, en: "curse", es: "Maldiciones" },
      { keywordId: 4152, en: "kingdom", es: "Reinos" },
      { keywordId: 290, en: "angel", es: "Ángeles" },
      {
        keywordId: 251513,
        en: "supernatural power",
        es: "Poderes sobrenaturales",
      },
      { keywordId: 207372, en: "quest", es: "Misiones" },
    ],
  },
  {
    genreId: 80,
    es: "Crimen",
    subs: [
      { keywordId: 9826, en: "murder", es: "Asesinatos" },
      { keywordId: 6149, en: "police", es: "Policías" },
      { keywordId: 3149, en: "gangster", es: "Gánsteres" },
      { keywordId: 10714, en: "serial killer", es: "Asesinos en serie" },
      { keywordId: 703, en: "detective", es: "Detectives" },
      { keywordId: 1930, en: "kidnapping", es: "Secuestros" },
      { keywordId: 9807, en: "film noir", es: "Cine negro" },
      { keywordId: 378, en: "prison", es: "Cárcel" },
      { keywordId: 10051, en: "heist", es: "Atracos" },
      { keywordId: 642, en: "robbery", es: "Robos" },
      { keywordId: 2708, en: "hitman", es: "Sicarios" },
      { keywordId: 10291, en: "organized crime", es: "Crimen organizado" },
      { keywordId: 417, en: "corruption", es: "Corrupción" },
      { keywordId: 10391, en: "mafia", es: "Mafia" },
      { keywordId: 10726, en: "gang", es: "Pandillas" },
      { keywordId: 1568, en: "undercover", es: "Agente encubierto" },
      { keywordId: 2149, en: "drug trafficking", es: "Narcotráfico" },
      { keywordId: 33519, en: "courtroom", es: "Juicios" },
      { keywordId: 10453, en: "con artist", es: "Estafadores" },
    ],
  },
  {
    genreId: 9648,
    es: "Misterio",
    subs: [
      { keywordId: 703, en: "detective", es: "Detectives" },
      { keywordId: 10714, en: "serial killer", es: "Asesinos en serie" },
      { keywordId: 5340, en: "investigation", es: "Investigación" },
      { keywordId: 12570, en: "whodunit", es: "Quién fue" },
      { keywordId: 207046, en: "murder mystery", es: "Misterio de asesinato" },
      { keywordId: 1930, en: "kidnapping", es: "Secuestros" },
      { keywordId: 1415, en: "small town", es: "Pueblos pequeños" },
      { keywordId: 9807, en: "film noir", es: "Cine negro" },
      { keywordId: 156091, en: "missing person", es: "Desaparecidos" },
      { keywordId: 10410, en: "conspiracy", es: "Conspiración" },
      { keywordId: 3358, en: "haunted house", es: "Casas embrujadas" },
      { keywordId: 1453, en: "amnesia", es: "Amnesia" },
      { keywordId: 272553, en: "psychological", es: "Psicológico" },
      { keywordId: 295809, en: "secret", es: "Secretos" },
    ],
  },
  {
    genreId: 12,
    es: "Aventura",
    subs: [
      { keywordId: 4379, en: "time travel", es: "Viajes en el tiempo" },
      { keywordId: 10349, en: "survival", es: "Supervivencia" },
      { keywordId: 2041, en: "island", es: "Islas" },
      { keywordId: 12988, en: "pirate", es: "Piratas" },
      { keywordId: 10787, en: "jungle", es: "Selva" },
      { keywordId: 18034, en: "desert", es: "Desierto" },
      { keywordId: 10084, en: "rescue", es: "Rescates" },
      { keywordId: 7312, en: "road trip", es: "Viajes por carretera" },
      { keywordId: 6956, en: "treasure hunt", es: "Búsqueda del tesoro" },
      { keywordId: 189092, en: "journey", es: "Viajes" },
      { keywordId: 3593, en: "wilderness", es: "Naturaleza salvaje" },
      { keywordId: 207372, en: "quest", es: "Misiones" },
      { keywordId: 1262, en: "mountain", es: "Montaña" },
      { keywordId: 2580, en: "shipwreck", es: "Naufragios" },
      { keywordId: 1963, en: "expedition", es: "Expediciones" },
      { keywordId: 270, en: "ocean", es: "Océano" },
    ],
  },
  {
    genreId: 10752,
    es: "Bélica",
    subs: [
      { keywordId: 1956, en: "world war ii", es: "Segunda Guerra Mundial" },
      { keywordId: 13065, en: "soldier", es: "Soldados" },
      { keywordId: 2504, en: "world war i", es: "Primera Guerra Mundial" },
      { keywordId: 6092, en: "army", es: "Ejército" },
      { keywordId: 2957, en: "vietnam war", es: "Guerra de Vietnam" },
      { keywordId: 1968, en: "prisoner of war", es: "Prisioneros de guerra" },
      { keywordId: 14643, en: "battle", es: "Batallas" },
      { keywordId: 162365, en: "military", es: "Militar" },
      { keywordId: 393, en: "civil war", es: "Guerra civil" },
      { keywordId: 165431, en: "anti war", es: "Antibélica" },
      { keywordId: 836, en: "resistance", es: "Resistencia" },
    ],
  },
  {
    genreId: 10751,
    es: "Familia",
    subs: [
      { keywordId: 207317, en: "christmas", es: "Navidad" },
      { keywordId: 4344, en: "musical", es: "Musicales" },
      { keywordId: 65, en: "holiday", es: "Vacaciones" },
      { keywordId: 15162, en: "dog", es: "Perros" },
      { keywordId: 2343, en: "magic", es: "Magia" },
      { keywordId: 6054, en: "friendship", es: "Amistad" },
      { keywordId: 3205, en: "fairy tale", es: "Cuentos de hadas" },
      { keywordId: 13014, en: "orphan", es: "Huérfanos" },
      { keywordId: 1299, en: "monster", es: "Monstruos" },
      {
        keywordId: 10235,
        en: "family relationships",
        es: "Relaciones familiares",
      },
      { keywordId: 267848, en: "talking animal", es: "Animales parlantes" },
      { keywordId: 10873, en: "school", es: "Escuela" },
      { keywordId: 322942, en: "adventure", es: "Aventuras" },
    ],
  },
  {
    genreId: 99,
    es: "Documental",
    subs: [
      { keywordId: 5565, en: "biography", es: "Biografía" },
      { keywordId: 6075, en: "sports", es: "Deporte" },
      { keywordId: 33722, en: "true crime", es: "Crímenes reales" },
      { keywordId: 18330, en: "nature", es: "Naturaleza" },
      { keywordId: 6078, en: "politics", es: "Política" },
    ],
  },
  {
    genreId: 10402,
    es: "Música",
    subs: [
      { keywordId: 4344, en: "musical", es: "Musicales" },
      { keywordId: 5565, en: "biography", es: "Biografía" },
      { keywordId: 6029, en: "concert", es: "Conciertos" },
      { keywordId: 10229, en: "singer", es: "Cantantes" },
      { keywordId: 4048, en: "musician", es: "Músicos" },
      { keywordId: 1691, en: "dance", es: "Baile" },
      { keywordId: 1416, en: "jazz", es: "Jazz" },
      { keywordId: 4470, en: "punk rock", es: "Punk rock" },
      { keywordId: 33922, en: "pop music", es: "Pop" },
    ],
  },
  {
    genreId: 36,
    es: "Historia",
    subs: [
      {
        keywordId: 9672,
        en: "based on true story",
        es: "Basada en hechos reales",
      },
      { keywordId: 5565, en: "biography", es: "Biografía" },
      { keywordId: 1956, en: "world war ii", es: "Segunda Guerra Mundial" },
      { keywordId: 207928, en: "19th century", es: "Siglo XIX" },
      { keywordId: 160279, en: "18th century", es: "Siglo XVIII" },
      { keywordId: 393, en: "civil war", es: "Guerra civil" },
      { keywordId: 5049, en: "ancient rome", es: "Antigua Roma" },
    ],
  },
  {
    genreId: 37,
    es: "Western",
    subs: [
      { keywordId: 10322, en: "native american", es: "Nativos americanos" },
      { keywordId: 9503, en: "outlaw", es: "Forajidos" },
      { keywordId: 155291, en: "cowboy", es: "Vaqueros" },
      { keywordId: 9748, en: "revenge", es: "Venganza" },
      { keywordId: 156212, en: "spaghetti western", es: "Spaghetti western" },
      { keywordId: 75, en: "gunslinger", es: "Pistoleros" },
      { keywordId: 2752, en: "ranch", es: "Ranchos" },
      { keywordId: 2673, en: "horse", es: "Caballos" },
      { keywordId: 798, en: "sheriff", es: "Sheriffs" },
      { keywordId: 1582, en: "saloon", es: "Saloon" },
      { keywordId: 155573, en: "wild west", es: "Lejano oeste" },
      { keywordId: 801, en: "bounty hunter", es: "Cazarrecompensas" },
      { keywordId: 12371, en: "gunfight", es: "Duelos a tiros" },
      { keywordId: 18034, en: "desert", es: "Desierto" },
    ],
  },
];

export function findSuggestionCategory(
  genreId: number,
): SuggestionCategory | undefined {
  return SUGGESTION_CATEGORIES.find((c) => c.genreId === genreId);
}

/** True when `keywordId` is one of the verified subcategories of `genreId`. */
export function isSuggestionSubcategory(
  genreId: number,
  keywordId: number,
): boolean {
  return (
    findSuggestionCategory(genreId)?.subs.some(
      (s) => s.keywordId === keywordId,
    ) ?? false
  );
}

export function categoryLabel(category: SuggestionCategory, locale: Locale) {
  return locale === "es"
    ? category.es
    : (genreName(category.genreId) ?? category.es);
}

export function subcategoryLabel(sub: SuggestionSubcategory, locale: Locale) {
  return locale === "es"
    ? sub.es
    : sub.en.charAt(0).toUpperCase() + sub.en.slice(1);
}

/** A genre's display name, for the genres that have a category. */
export function genreLabel(
  genreId: number,
  locale: Locale,
): string | undefined {
  const category = findSuggestionCategory(genreId);
  return category ? categoryLabel(category, locale) : undefined;
}

/** Decades offered as a filter (start year), oldest first. */
export const SUGGESTION_DECADES: readonly number[] = [
  1960, 1970, 1980, 1990, 2000, 2010, 2020,
];

export function isSuggestionDecade(decade: number): boolean {
  return SUGGESTION_DECADES.includes(decade);
}

export interface SuggestionSelection {
  /** null = "For you", the personalised list. */
  readonly genreId: number | null;
  readonly keywordId: number | null;
  /** Start year of the chosen decade (e.g. 1980). */
  readonly decade: number | null;
}

/** Reads a selection from a query string, dropping anything not offered. */
export function parseSuggestionSelection(search: string): SuggestionSelection {
  const params = new URLSearchParams(search);
  const genre = Number(params.get("genre"));
  const genreId = findSuggestionCategory(genre) ? genre : null;
  const keyword = Number(params.get("keyword"));
  const decade = Number(params.get("decade"));
  return {
    genreId,
    keywordId:
      genreId !== null && isSuggestionSubcategory(genreId, keyword)
        ? keyword
        : null,
    decade: isSuggestionDecade(decade) ? decade : null,
  };
}

/** The query string (with leading "?", or empty) that reopens a selection. */
export function suggestionSelectionToSearch(
  selection: SuggestionSelection,
): string {
  const params = new URLSearchParams();
  if (selection.genreId !== null) {
    params.set("genre", String(selection.genreId));
    if (selection.keywordId !== null) {
      params.set("keyword", String(selection.keywordId));
    }
    if (selection.decade !== null)
      params.set("decade", String(selection.decade));
  }
  const query = params.toString();
  return query ? `?${query}` : "";
}
