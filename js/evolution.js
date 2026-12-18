
import {
  getEvolutionChain,
  getPokemon,
  getArtwork
} from "./api.js";

function collectEvolution(chain, result = []) {
  result.push({
    name: chain.species.name,
    id: chain.species.url.split("/").filter(Boolean).pop(),
    details: chain.evolution_details || []
  });

  chain.evolves_to.forEach(next => {
    collectEvolution(next, result);
  });

  return result;
}

export async function renderEvolution(species) {
  const container = document.getElementById("evolutionContainer");

  if (!container) return;

  container.innerHTML = '<div class="loading">Loading evolution chain...</div>';

  try {
    const chain = await getEvolutionChain(species.evolution_chain.url);
    const evolutions = collectEvolution(chain.chain);

    const cards = await Promise.all(
      evolutions.map(async item => {
        const pokemon = await getPokemon(item.id);

        const conditions = item.details.map(detail => {
          if (detail.min_level) return `Level ${detail.min_level}`;
          if (detail.item) return detail.item.name.replaceAll("-", " ");
          if (detail.trigger?.name) {
            return detail.trigger.name.replaceAll("-", " ");
          }
          return "";
        }).filter(Boolean);

        return `
          <div class="evolution-item" data-id="${item.id}">
            <img src="${getArtwork(pokemon)}" alt="${item.name}" loading="lazy">
            <strong>${item.name}</strong>
            <small>${conditions.join(", ")}</small>
          </div>
        `;
      })
    );

    container.innerHTML = `
      <div class="evolution-grid">
        ${cards.join('<span class="evolution-arrow">→</span>')}
      </div>
    `;

    container.querySelectorAll("[data-id]").forEach(card => {
      card.addEventListener("click", () => {
        document.dispatchEvent(
          new CustomEvent("openpokemon", {
            detail: { id: card.dataset.id }
          })
        );
      });
    });

  } catch (error) {
    container.innerHTML = '<p class="error-message">Evolution information unavailable.</p>';
  }
}
