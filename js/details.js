
import {
  getPokemon,
  getSpecies,
  getArtwork,
  getShinyArtwork,
  getDescription,
  formatNumber
} from "./api.js";

import {
  toggleItem,
  isSaved
} from "./storage.js";

import { playSound } from "./sounds.js";
import { renderEvolution } from "./evolution.js";

const statNames = {
  hp: "HP",
  attack: "Attack",
  defense: "Defense",
  "special-attack": "Sp. Attack",
  "special-defense": "Sp. Defense",
  speed: "Speed"
};

function typeBadge(type) {
  return `<span class="type-badge type-${type}">${type}</span>`;
}

function renderStats(pokemon) {
  return pokemon.stats.map(stat => {
    const value = stat.base_stat;
    const percent = Math.min(value / 255 * 100, 100);

    return `
      <div class="stat-row">
        <div class="stat-top">
          <span>${statNames[stat.stat.name] || stat.stat.name}</span>
          <strong>${value}</strong>
        </div>
        <div class="stat-track">
          <div class="stat-fill" style="width:${percent}%"></div>
        </div>
      </div>
    `;
  }).join("");
}

export async function openPokemon(id) {
  const container = document.getElementById("pokemonDetails");

  container.innerHTML = '<div class="loading">Loading Pokémon data...</div>';

  document.querySelectorAll(".view").forEach(view => {
    view.classList.remove("active");
  });

  document.getElementById("view-details").classList.add("active");

  document.getElementById("pageTitle").textContent = "Pokémon Details";
  document.getElementById("currentPage").textContent = "DETAILS";

  window.scrollTo({ top: 0, behavior: "smooth" });

  try {
    const pokemon = await getPokemon(id);
    const species = await getSpecies(pokemon.id);

    const types = pokemon.types.map(t => t.type.name);
    const abilities = pokemon.abilities.map(a =>
      a.ability.name.replaceAll("-", " ")
    );

    const description = getDescription(species);
    const artwork = getArtwork(pokemon);

    const captured = isSaved("captured", pokemon.id);
    const favorite = isSaved("favorites", pokemon.id);
    const shiny = isSaved("shiny", pokemon.id);

    container.innerHTML = `
      <div class="detail-hero">
        <div>
          <img class="detail-image" src="${artwork}" alt="${pokemon.name}">
        </div>

        <div>
          <span class="detail-number">${formatNumber(pokemon.id)}</span>
          <h2 class="detail-name">${pokemon.name}</h2>

          <div class="type-list">
            ${types.map(typeBadge).join("")}
          </div>

          <p class="detail-description">${description}</p>

          <div class="detail-actions">
            <button class="secondary-button" id="captureAction">
              ${captured ? "✓ Captured" : "+ Mark Captured"}
            </button>

            <button class="secondary-button" id="favoriteAction">
              ${favorite ? "★ Favorite" : "☆ Favorite"}
            </button>

            <button class="secondary-button" id="shinyAction">
              ${shiny ? "✨ Shiny Saved" : "✨ Shiny"}
            </button>
          </div>
        </div>
      </div>

      <div class="detail-section">
        <h3>Base Statistics</h3>
        ${renderStats(pokemon)}
        <p class="muted">Total: ${pokemon.stats.reduce((sum, s) => sum + s.base_stat, 0)}</p>
      </div>

      <div class="detail-section">
        <h3>Physical Information</h3>
        <p class="muted">Height: ${(pokemon.height / 10).toFixed(1)} m</p>
        <p class="muted">Weight: ${(pokemon.weight / 10).toFixed(1)} kg</p>
        <p class="muted">Base experience: ${pokemon.base_experience ?? "Unknown"}</p>
      </div>

      <div class="detail-section">
        <h3>Abilities</h3>
        <div class="type-list">
          ${abilities.map(a => `<span class="type-badge">${a}</span>`).join("")}
        </div>
      </div>

      <div class="detail-section">
        <h3>Moves</h3>
        <div class="type-list">
          ${pokemon.moves.slice(0, 20).map(m =>
            `<span class="type-badge">${m.move.name.replaceAll("-", " ")}</span>`
          ).join("")}
        </div>
        <p class="muted">Showing up to 20 available moves.</p>
      </div>

      <div class="detail-section">
        <h3>Evolution Chain</h3>
        <div id="evolutionContainer"></div>
      </div>
    `;

    document.getElementById("captureAction").onclick = () => {
      const active = toggleItem("captured", pokemon.id);
      document.getElementById("captureAction").textContent =
        active ? "✓ Captured" : "+ Mark Captured";
      updateCollectionStats();
    };

    document.getElementById("favoriteAction").onclick = () => {
      const active = toggleItem("favorites", pokemon.id);
      document.getElementById("favoriteAction").textContent =
        active ? "★ Favorite" : "☆ Favorite";
      updateCollectionStats();
    };

    document.getElementById("shinyAction").onclick = () => {
      const active = toggleItem("shiny", pokemon.id);
      document.getElementById("shinyAction").textContent =
        active ? "✨ Shiny Saved" : "✨ Shiny";
      playSound("shiny");
      updateCollectionStats();
    };

    await renderEvolution(species);

  } catch (error) {
    container.innerHTML = `
      <div class="error-message">
        Unable to load this Pokémon. Check your internet connection and try again.
      </div>
    `;
    console.error(error);
  }
}

function updateCollectionStats() {
  document.dispatchEvent(new Event("collectionupdate"));
}
