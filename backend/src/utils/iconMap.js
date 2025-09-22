const getIconForCategory = (name) => {
  const n = String(name || "").toLowerCase();
  const map = {
    food: "fa-solid fa-utensils",
    transport: "fa-solid fa-bus",
    transportation: "fa-solid fa-bus",
    shopping: "fa-solid fa-bag-shopping",
    entertainment: "fa-solid fa-film",
    health: "fa-solid fa-heart-pulse",
    utilities: "fa-solid fa-bolt",
    education: "fa-solid fa-graduation-cap",
    travel: "fa-solid fa-plane",
    miscellaneous: "fa-solid fa-shapes",
    rent: "fa-solid fa-house",
  };
  return map[n] || "fa-solid fa-shapes";
};

module.exports = { getIconForCategory };
