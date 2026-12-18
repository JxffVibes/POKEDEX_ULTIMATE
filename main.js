
import { initializeNavigation, navigate } from "./navigation.js";
import { initializePokemon } from "./pokemon.js";
import {
  initializeCollection,
  updateCollectionStats
} from "./collection.js";
import { initializeCompare } from "./compare.js";
import { openPokemon } from "./details.js";
import { getType } from "./api.js";
import {
  getData,
  updateSetting,
  resetData
} from "./storage.js";
import { playSound } from "./sounds.js";

function showToast(message) {
  const toast = document.getElementById("toast");

  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(showToast.timeout);

  showToast.timeout = setTimeout(() => {
    toast.classList.remove("show");
  }, 2500);
}

async function initializeTypeChart() {
  const container = document.getElementById("typeChart");

  const types = [
    "normal", "fire", "water", "electric", "grass",
    "ice", "fighting", "poison", "ground", "flying",
    "psychic", "bug", "rock", "ghost", "dragon",
    "dark", "steel", "fairy"
  ];

  container.innerHTML = "";

  types.forEach(type => {
    const card = document.createElement("div");
    card.className = "type-chart-card";

    const button = document.createElement("button");
    button.textContent = type;
    button.style.background = "#353846";

    button.addEventListener("click", async () => {
      const info = document.getElementById("typeInfo");

      info?.remove();

      try {
        const data = await getType(type);
        const relations = data.damage_relations;

        const list = (items) =>
          items.length
            ? items.map(item => item.name).join(", ")
            : "None";

        const section = document.createElement("div");
        section.id = "typeInfo";
        section.className = "type-info";

        section.innerHTML = `
          <h3>${type.toUpperCase()} TYPE</h3>
          <p><strong>Super effective against:</strong> ${list(relations.double_damage_to)}</p>
          <p><strong>Weak against:</strong> ${list(relations.double_damage_from)}</p>
          <p><strong>Resistant to:</strong> ${list(relations.half_damage_from)}</p>
          <p><strong>Not effective against:</strong> ${list(relations.no_damage_from)}</p>
        `;

        container.after(section);

        section.scrollIntoView({
          behavior: "smooth",
          block: "nearest"
        });

        playSound("success");

      } catch {
        showToast("Could not load type information.");
      }
    });

    card.appendChild(button);
    container.appendChild(card);
  });
}

function initializeSettings() {
  const data = getData();

  const soundToggle = document.getElementById("soundToggle");
  const shinyToggle = document.getElementById("shinyToggle");

  soundToggle.checked = data.settings.sounds;
  shinyToggle.checked = data.settings.shinyEffects;

  soundToggle.addEventListener("change", event => {
    updateSetting("sounds", event.target.checked);
    showToast(event.target.checked ? "Sounds enabled!" : "Sounds disabled!");
  });

  shinyToggle.addEventListener("change", event => {
    updateSetting("shinyEffects", event.target.checked);
    showToast("Preferences updated.");
  });

  document.getElementById("soundButton").addEventListener("click", () => {
    const enabled = !getData().settings.sounds;

    updateSetting("sounds", enabled);
    soundToggle.checked = enabled;

    showToast(enabled ? "Sounds enabled!" : "Sounds disabled!");

    if (enabled) playSound("success");
  });

  document.getElementById("resetButton").addEventListener("click", () => {
    const confirmed = confirm(
      "Are you sure? This will delete your entire personal collection and settings."
    );

    if (!confirmed) return;

    resetData();

    soundToggle.checked = true;
    shinyToggle.checked = true;

    updateCollectionStats();

    document.dispatchEvent(new Event("collectionupdate"));

    showToast("Your personal data has been reset.");
  });
}

function initializeBackButton() {
  document.getElementById("backButton").addEventListener("click", () => {
    navigate("pokedex");
  });
}

function initializeGlobalEvents() {
  document.addEventListener("openpokemon", event => {
    openPokemon(event.detail.id);
  });
}

async function initializeApp() {
  initializeNavigation();
  initializeCollection();
  initializeCompare();
  initializeSettings();
  initializeBackButton();
  initializeGlobalEvents();

  await initializePokemon();

  updateCollectionStats();

  initializeTypeChart();

  showToast("Pokédex Ultimate is ready!");

  console.log("POKÉDEX ULTIMATE initialized successfully.");
}

document.addEventListener("DOMContentLoaded", initializeApp);
