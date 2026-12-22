export const decks = ["Heritage", "Astral", "Botanica", "Prism"] as const;
export const themeKey = "tysiac.deck";

// Only application constants enter the script. Read the preference before first paint.
export const initializeDeck = `try {
  const deck = localStorage.getItem("${themeKey}");
  if (${JSON.stringify(decks)}.includes(deck)) document.documentElement.dataset.deck = deck;
} catch {}`;
