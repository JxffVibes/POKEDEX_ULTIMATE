
import {
  getPokemon,
  getArtwork,
  formatNumber
} from "./api.js";

const statNames = [
  "HP",
  "Attack",
  "Defense",
  "Special Attack",
  "Special Defense",
  "Speed"
];

export function initializeCompare() {
  document.getElementById("compareButton").addEventListener(
    "click",
    comparePokemon
  );
}

async function comparePokemon() {
  const first = document.getElementById("compareOne").value.trim();
  const second = document.getElementById("compareTwo").value.trim();
  const result = document.getElementById("compareResult");

  if (!first || !second) {
    result.innerHTML = '<p class="error-message">Enter two Pokémon names or numbers.</p>';
    return;
  }

  result.innerHTML = '<div class="loading">Comparing Pokémon...</div>';

  try {
    const [a, b] = await Promise.all([
      getPokemon(first.toLowerCase().replace(/^#/, "")),
      getPokemon(second.toLowerCase().replace(/^#/, ""))
    ]);

    const totalA = a.stats.reduce((sum, stat) => sum + stat.base_stat, 0);
    const totalB = b.stats.reduce((sum, stat) => sum + stat.base_stat, 0);

    const renderStats = (pokemon, other) => pokemon.stats.map((stat, index) => {
      const value = stat.base_stat;
      const otherValue = other.stats[index].base_stat;
      const winner = value > otherValue;

      return `
        <div class="stat-row">
          <div class="stat-top">
            <span>${statNames[index]}</span>
            <strong>${value}</strong>
          </div>
          <div class="stat-track">
            <div class="stat-fill" style="width:${Math.min(value / 255 * 100, 100)}%"></div>
          </div>
          ${winner ? '<small class="muted">Higher stat</small>' : ""}
        </div>
      `;
    }).join("");

    result.innerHTML = `
      <div class="compare-result">
        <div class="compare-pokemon">
          <span class="card-number">${formatNumber(a.id)}</span>
          <img src="${getArtwork(a)}" alt="${a.name}">
          <h3>${a.name}</h3>
          <strong>${totalA} total stats</strong>
          ${renderStats(a, b)}
        </div>

        <div class="compare-pokemon">
          <span class="card-number">${formatNumber(b.id)}</span>
          <img src="${getArtwork(b)}" alt="${b.name}">
          <h3>${b.name}</h3>
          <strong>${totalB} total stats</strong>
          ${renderStats(b, a)}
        </div>
      </div>
    `;

  } catch (error) {
    result.innerHTML = `
      <p class="error-message">
        Pokémon not found. Check the names and try again.
      </p>
    `;
  }
}
