
import {
  getData,
  getStats
} from "./storage.js";

import {
  getPokemon,
  getArtwork,
  getShinyArtwork,
  formatNumber
} from "./api.js";

import { refreshPokemonCards } from "./pokemon.js";

let currentFilter = "captured";
let rendering = false;

export function initializeCollection() {
  document.querySelectorAll(".collection-tab").forEach(button => {
    button.addEventListener("click", () => {
      currentFilter = button.dataset.filter;

      document.querySelectorAll(".collection-tab").forEach(tab => {
        tab.classList.toggle("active", tab === button);
      });

      renderCollection();
    });
  });

  document.addEventListener("collectionupdate", () => {
    renderCollection();
    updateCollectionStats();
    refreshPokemonCards();
  });

  renderCollection();
  updateCollectionStats();
}

export async function renderCollection() {
  if (rendering) return;

  rendering = true;

  const grid = document.getElementById("collectionGrid");
  const data = getData();

  const ids = data[currentFilter] || [];

  if (!ids.length) {
    grid.innerHTML = `
      <div class="empty-state">
        <h3>Your collection is empty.</h3>
        <p>Explore Pokémon and start building your collection!</p>
      </div>
    `;
    rendering = false;
    return;
  }

  grid.innerHTML = '<div class="loading">Loading collection...</div>';

  try {
    const pokemonList = await Promise.all(
      ids.map(id => getPokemon(id).catch(() => null))
    );

    grid.innerHTML = "";

    pokemonList.filter(Boolean).forEach(pokemon => {
      const shiny = currentFilter === "shiny";

      const image = shiny
        ? getShinyArtwork(pokemon)
        : getArtwork(pokemon);

      const types = pokemon.types.map(t => t.type.name);

      grid.insertAdjacentHTML("beforeend", `
        <article class="pokemon-card ${shiny ? "shiny-glow" : ""}" data-id="${pokemon.id}">
          <span class="card-number">${formatNumber(pokemon.id)}</span>
          <img class="pokemon-image" src="${image}" alt="${pokemon.name}" loading="lazy">
          <h4>${pokemon.name}</h4>
          <div class="type-list">
            ${types.map(type => `<span class="type-badge">${type}</span>`).join("")}
          </div>
        </article>
      `);
    });

    grid.querySelectorAll(".pokemon-card").forEach(card => {
      card.addEventListener("click", () => {
        document.dispatchEvent(
          new CustomEvent("openpokemon", {
            detail: { id: card.dataset.id }
          })
        );
      });
    });

  } catch (error) {
    grid.innerHTML = '<div class="error-message">Could not load collection.</div>';
  } finally {
    rendering = false;
  }
}

export function updateCollectionStats() {
  const stats = getStats(Number(
    document.getElementById("totalPokemon").textContent.replaceAll(",", "")
  ) || 0);

  document.getElementById("caughtTotal").textContent = stats.captured;
  document.getElementById("completionTotal").textContent = `${stats.completion}%`;

  document.getElementById("collectionCaught").textContent = stats.captured;
  document.getElementById("collectionFavorite").textContent = stats.favorites;
  document.getElementById("collectionShiny").textContent = stats.shiny;
}
