
const STORAGE_KEY = "pokedex_ultimate_v1";

const DEFAULT_DATA = {
  captured: [],
  favorites: [],
  shiny: [],
  settings: {
    sounds: true,
    shinyEffects: true
  }
};

function loadData() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));

    if (!saved) return structuredClone(DEFAULT_DATA);

    return {
      ...DEFAULT_DATA,
      ...saved,
      settings: {
        ...DEFAULT_DATA.settings,
        ...(saved.settings || {})
      }
    };
  } catch {
    return structuredClone(DEFAULT_DATA);
  }
}

let data = loadData();

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function getData() {
  return data;
}

export function toggleItem(category, id) {
  if (!["captured", "favorites", "shiny"].includes(category)) return false;

  id = Number(id);

  const list = data[category];
  const index = list.indexOf(id);

  if (index >= 0) {
    list.splice(index, 1);
    saveData();
    return false;
  }

  list.push(id);
  saveData();
  return true;
}

export function isSaved(category, id) {
  return data[category].includes(Number(id));
}

export function updateSetting(key, value) {
  data.settings[key] = value;
  saveData();
}

export function resetData() {
  data = structuredClone(DEFAULT_DATA);
  saveData();
}

export function getStats(total) {
  return {
    captured: data.captured.length,
    favorites: data.favorites.length,
    shiny: data.shiny.length,
    completion: total
      ? Math.round(data.captured.length / total * 100)
      : 0
  };
}
