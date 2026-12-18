
import { playSound } from "./sounds.js";

const titles = {
  pokedex: ["Pokémon Database", "EXPLORE"],
  collection: ["My Collection", "COLLECTION"],
  compare: ["Pokémon Comparison", "COMPARE"],
  types: ["Type Chart", "TYPE CHART"],
  settings: ["Settings", "PREFERENCES"]
};

export function navigate(section) {
  if (!titles[section]) return;

  document.querySelectorAll(".view").forEach(view => {
    view.classList.remove("active");
  });

  document.querySelectorAll("[data-section]").forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.section === section
    );
  });

  const target = document.getElementById(`view-${section}`);

  if (target) {
    target.classList.add("active");
  }

  document.getElementById("pageTitle").textContent = titles[section][0];
  document.getElementById("currentPage").textContent = titles[section][1];

  playSound("click");

  window.scrollTo({ top: 0, behavior: "smooth" });

  document.dispatchEvent(
    new CustomEvent("sectionchange", {
      detail: { section }
    })
  );
}

export function initializeNavigation() {
  document.querySelectorAll("[data-section]").forEach(button => {
    button.addEventListener("click", () => {
      navigate(button.dataset.section);
    });
  });
}
