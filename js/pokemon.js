
import {
  getPokemonList,
  getPokemon,
  getArtwork,
  formatNumber
} from "./api.js";

import { isSaved } from "./storage.js";

const COLORS = {
  normal: "#A8A77A", fire: "#EE8130", water: "#6390F0",
  electric: "#F7D02C", grass: "#7AC74C", ice: "#96D9D6",
  fighting: "#C22E28", poison: "#A33EA1", ground: "#E2BF65",
  flying: "#A98FF3", psychic: "#F95587", bug: "#A6B91A",
  rock: "#B6A136", ghost: "#735797", dragon: "#6F35FC",
  dark: "#705746", steel: "#B7B7CE", fairy: "#D685AD"
};

let allNames = [];
let visiblePokemon = [];
let offset = 0;
let loading = false;
let searchTerm = "";
let selectedType = "";

const PAGE_SIZE = 24;

export async function initializePokemon() {
  const grid = document.getElementById("pokemonGrid");

  try {
    const data = await getPokemonList();

    allNames = data.results;
    document.getElementById("totalPokemon").textContent =
      data.count.toLocaleString();

    visiblePokemon = allNames;
    await renderNextPage();

    document.getElementById("pokemonSearch").addEventListener("input", event => {
      searchTerm = event.target.value.toLowerCase().trim();
      applyFilters();
    });

    document.getElementById("typeFilter").addEventListener("change", event => {
      selectedType = event.target.value;
      applyFilters();
    });

    document.getElementById("loadMoreButton").addEventListener("click", () => {
      renderNextPage();
    });

  } catch (error) {
    grid.innerHTML = `
      <div class="error-message">
        Could not connect to PokéAPI. Check your internet connection.
      </div>
    `;
  }
}

async function applyFilters() {
  offset = 0;
  visiblePokemon = allNames;

  if (searchTerm) {
    visiblePokemon = visiblePokemon.filter(item => {
      const id = item.url.split("/").filter(Boolean).pop();

      return item.name.includes(searchTerm) ||
        String(id) === searchTerm.replace(/^#/, "");
    });
  }

  if (selectedType) {
    try {
      const typeData = await (
        await import("./api.js")
      ).getType(selectedType);

      const ids = new Set(
        typeData.pokemon.map(item => item.pokemon.name)
      );

      visiblePokemon = visiblePokemon.filter(item => ids.has(item.name));

    } catch (error) {
      console.error(error);
    }
  }

  document.getElementById("pokemonGrid").innerHTML = "";
  await renderNextPage();
}

export async function renderNextPage() {
  if (loading) return;

  loading = true;

  const grid = document.getElementById("pokemonGrid");
  const button = document.getElementById("loadMoreButton");

  button.disabled = true;
  button.textContent = "LOADING...";

  const page = visiblePokemon.slice(offset, offset + PAGE_SIZE);

  if (!page.length && offset === 0) {
    grid.innerHTML = '<div class="empty-state">No Pokémon found.</div>';
  }

  try {
    const results = await Promise.all(
      page.map(async item => {
        try {
          const pokemon = await getPokemon(item.name);
          return pokemon;
        } catch {
          return null;
        }
      })
    );

    results.filter(Boolean).forEach(pokemon => {
      grid.insertAdjacentHTML("beforeend", createCard(pokemon));
    });

    grid.querySelectorAll(".pokemon-card:not([data-bound])").forEach(card => {
      card.dataset.bound = "true";

      card.addEventListener("click", () => {
        document.dispatchEvent(
          new CustomEvent("openpokemon", {
            detail: { id: card.dataset.id }
          })
        );
      });
    });

    offset += page.length;

  } finally {
    loading = false;
    button.disabled = false;
    button.textContent = "LOAD MORE POKÉMON";

    button.style.display =
      offset >= visiblePokemon.length ? "none" : "block";
  }
}

function createCard(pokemon) {
  const types = pokemon.types.map(t => t.type.name);

  const color = COLORS[types[0]] || "#353846";
  const favorite = isSaved("favorites", pokemon.id);
  const shiny = isSaved("shiny", pokemon.id);

  return `
    <article
      class="pokemon-card ${shiny ? "shiny-glow" : ""}"
      data-id="${pokemon.id}"
      style="--pokemon-color:${color}"
    >
      <span class="card-number">${formatNumber(pokemon.id)}</span>
      ${favorite ? '<span class="favorite-mark">★</span>' : ""}
      <img
        class="pokemon-image"
        src="${getArtwork(pokemon)}"
        alt="${pokemon.name}"
        loading="lazy"
      >
      <h4>${pokemon.name}</h4>
      <div class="type-list">
        ${types.map(type => `
          <span class="type-badge" style="background:${COLORS[type]}">
            ${type}
          </span>
        `).join("")}
      </div>
    </article>
  `;
}

export function refreshPokemonCards() {
  const cards = document.querySelectorAll("#pokemonGrid .pokemon-card");

  cards.forEach(card => {
    card.classList.toggle(
      "shiny-glow",
      isSaved("shiny", card.dataset.id)
    );

    const mark = card.querySelector(".favorite-mark");
    const favorite = isSaved("favorites", card.dataset.id);

    if (favorite && !mark) {
      card.insertAdjacentHTML(
        "beforeend",
        '<span class="favorite-mark">★</span>'
      );
    } else if (!favorite && mark) {
      mark.remove();
    }
  });
}
