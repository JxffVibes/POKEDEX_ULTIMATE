
const BASE = "https://pokeapi.co/api/v2";

const pokemonCache = new Map();
const speciesCache = new Map();
const evolutionCache = new Map();

async function request(url) {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error("Error connecting to PokéAPI");
  }

  return response.json();
}

export async function getPokemonList(limit = 2000) {
  return request(`${BASE}/pokemon?limit=${limit}&offset=0`);
}

export async function getPokemon(id) {
  const key = String(id).toLowerCase();

  if (pokemonCache.has(key)) {
    return pokemonCache.get(key);
  }

  const result = await request(`${BASE}/pokemon/${key}`);

  pokemonCache.set(key, result);
  pokemonCache.set(String(result.id), result);

  return result;
}

export async function getSpecies(id) {
  const key = String(id).toLowerCase();

  if (speciesCache.has(key)) {
    return speciesCache.get(key);
  }

  const result = await request(`${BASE}/pokemon-species/${key}`);

  speciesCache.set(key, result);
  speciesCache.set(String(result.id), result);

  return result;
}

export async function getEvolutionChain(url) {
  if (evolutionCache.has(url)) {
    return evolutionCache.get(url);
  }

  const result = await request(url);
  evolutionCache.set(url, result);

  return result;
}

export async function getType(name) {
  return request(`${BASE}/type/${name}`);
}

export function getArtwork(pokemon) {
  return pokemon.sprites.other?.["official-artwork"]?.front_default
    || pokemon.sprites.front_default
    || "";
}

export function getShinyArtwork(pokemon) {
  return pokemon.sprites.other?.["official-artwork"]?.front_shiny
    || pokemon.sprites.front_shiny
    || getArtwork(pokemon);
}

export function getDescription(species) {
  const entry = species.flavor_text_entries.find(
    item => item.language.name === "en"
  ) || species.flavor_text_entries.find(
    item => item.language.name === "es"
  );

  return entry
    ? entry.flavor_text.replace(/[\n\f]/g, " ")
    : "No description available.";
}

export function formatNumber(number) {
  return `#${String(number).padStart(4, "0")}`;
}
