// ============================================================
// builder.js — Logique de la page Builder
// Dépendances : pokemon-list.js, ability-translations.js
// ============================================================

// ============================================================
// 1. ÉTAT
// ============================================================
let team = [null, null, null, null, null, null];

// Données de configuration pour chaque slot
let builderData = Array.from({ length: 6 }, () => ({
  moves:   ["", "", "", ""],
  ability: "",
  item:    "",
  nature:  "",
  evs:     { hp: 0, atk: 0, def: 0, spatk: 0, spdef: 0, vit: 0 }
}));

let selectedSlot = null; // Index du slot actuellement ouvert dans le panel
const POKEMON_DATA_CACHE = {};
const MOVE_TYPE_CACHE = {}; // Cache type d'attaque : slug → typeFr

async function fetchMoveType(moveSlug) {
  if (MOVE_TYPE_CACHE[moveSlug]) return MOVE_TYPE_CACHE[moveSlug];
  try {
    const res = await fetch("https://pokeapi.co/api/v2/move/" + moveSlug);
    if (!res.ok) return null;
    const data = await res.json();
    const typeEn = data.type ? data.type.name : null;
    const typeFr = typeEn ? translateType(typeEn) : null;
    MOVE_TYPE_CACHE[moveSlug] = typeFr;
    return typeFr;
  } catch(e) {
    return null;
  }
}

// ============================================================
// 2. TABLE DES TYPES (nécessaire pour la recherche avancée)
// ============================================================
const TYPE_CHART = {
  Normal:   { Normal:1, Feu:1, Eau:1, Plante:1, Électrik:1, Glace:1, Combat:1, Poison:1, Sol:1, Vol:1, Psy:1, Insecte:1, Roche:0.5, Spectre:0, Dragon:1, Ténèbres:1, Acier:0.5, Fée:1 },
  Feu:      { Normal:1, Feu:0.5, Eau:0.5, Plante:2, Électrik:1, Glace:2, Combat:1, Poison:1, Sol:1, Vol:1, Psy:1, Insecte:2, Roche:0.5, Spectre:1, Dragon:0.5, Ténèbres:1, Acier:2, Fée:1 },
  Eau:      { Normal:1, Feu:2, Eau:0.5, Plante:0.5, Électrik:1, Glace:1, Combat:1, Poison:1, Sol:2, Vol:1, Psy:1, Insecte:1, Roche:2, Spectre:1, Dragon:0.5, Ténèbres:1, Acier:1, Fée:1 },
  Plante:   { Normal:1, Feu:0.5, Eau:2, Plante:0.5, Électrik:1, Glace:1, Combat:1, Poison:0.5, Sol:2, Vol:0.5, Psy:1, Insecte:0.5, Roche:2, Spectre:1, Dragon:0.5, Ténèbres:1, Acier:0.5, Fée:1 },
  Électrik: { Normal:1, Feu:1, Eau:2, Plante:0.5, Électrik:0.5, Glace:1, Combat:1, Poison:1, Sol:0, Vol:2, Psy:1, Insecte:1, Roche:1, Spectre:1, Dragon:0.5, Ténèbres:1, Acier:1, Fée:1 },
  Glace:    { Normal:1, Feu:0.5, Eau:0.5, Plante:2, Électrik:1, Glace:0.5, Combat:1, Poison:1, Sol:2, Vol:2, Psy:1, Insecte:1, Roche:1, Spectre:1, Dragon:2, Ténèbres:1, Acier:0.5, Fée:1 },
  Combat:   { Normal:2, Feu:1, Eau:1, Plante:1, Électrik:1, Glace:2, Combat:1, Poison:0.5, Sol:1, Vol:0.5, Psy:0.5, Insecte:0.5, Roche:2, Spectre:0, Dragon:1, Ténèbres:2, Acier:2, Fée:0.5 },
  Poison:   { Normal:1, Feu:1, Eau:1, Plante:2, Électrik:1, Glace:1, Combat:1, Poison:0.5, Sol:0.5, Vol:1, Psy:1, Insecte:1, Roche:0.5, Spectre:0.5, Dragon:1, Ténèbres:1, Acier:0, Fée:2 },
  Sol:      { Normal:1, Feu:2, Eau:1, Plante:0.5, Électrik:2, Glace:1, Combat:1, Poison:2, Sol:1, Vol:0, Psy:1, Insecte:0.5, Roche:2, Spectre:1, Dragon:1, Ténèbres:1, Acier:2, Fée:1 },
  Vol:      { Normal:1, Feu:1, Eau:1, Plante:2, Électrik:0.5, Glace:1, Combat:2, Poison:1, Sol:1, Vol:1, Psy:1, Insecte:2, Roche:0.5, Spectre:1, Dragon:1, Ténèbres:1, Acier:0.5, Fée:1 },
  Psy:      { Normal:1, Feu:1, Eau:1, Plante:1, Électrik:1, Glace:1, Combat:2, Poison:2, Sol:1, Vol:1, Psy:0.5, Insecte:1, Roche:1, Spectre:1, Dragon:1, Ténèbres:0, Acier:0.5, Fée:1 },
  Insecte:  { Normal:1, Feu:0.5, Eau:1, Plante:2, Électrik:1, Glace:1, Combat:0.5, Poison:0.5, Sol:1, Vol:0.5, Psy:2, Insecte:1, Roche:1, Spectre:0.5, Dragon:1, Ténèbres:2, Acier:0.5, Fée:0.5 },
  Roche:    { Normal:1, Feu:2, Eau:1, Plante:1, Électrik:1, Glace:2, Combat:0.5, Poison:1, Sol:0.5, Vol:2, Psy:1, Insecte:2, Roche:1, Spectre:1, Dragon:1, Ténèbres:1, Acier:0.5, Fée:1 },
  Spectre:  { Normal:0, Feu:1, Eau:1, Plante:1, Électrik:1, Glace:1, Combat:1, Poison:1, Sol:1, Vol:1, Psy:2, Insecte:1, Roche:1, Spectre:2, Dragon:1, Ténèbres:0.5, Acier:1, Fée:1 },
  Dragon:   { Normal:1, Feu:1, Eau:1, Plante:1, Électrik:1, Glace:1, Combat:1, Poison:1, Sol:1, Vol:1, Psy:1, Insecte:1, Roche:1, Spectre:1, Dragon:2, Ténèbres:1, Acier:0.5, Fée:0 },
  Ténèbres: { Normal:1, Feu:1, Eau:1, Plante:1, Électrik:1, Glace:1, Combat:0.5, Poison:1, Sol:1, Vol:1, Psy:2, Insecte:1, Roche:1, Spectre:2, Dragon:1, Ténèbres:0.5, Acier:1, Fée:0.5 },
  Acier:    { Normal:1, Feu:0.5, Eau:0.5, Plante:1, Électrik:0.5, Glace:2, Combat:1, Poison:1, Sol:1, Vol:1, Psy:1, Insecte:1, Roche:2, Spectre:1, Dragon:1, Ténèbres:1, Acier:0.5, Fée:2 },
  Fée:      { Normal:1, Feu:0.5, Eau:1, Plante:1, Électrik:1, Glace:1, Combat:2, Poison:0.5, Sol:1, Vol:1, Psy:1, Insecte:1, Roche:1, Spectre:1, Dragon:2, Ténèbres:2, Acier:0.5, Fée:1 },
};

const ALL_TYPES = ["Normal","Feu","Eau","Plante","Électrik","Glace","Combat","Poison","Sol","Vol","Psy","Insecte","Roche","Spectre","Dragon","Ténèbres","Acier","Fée"];

// ============================================================
// 3. CORRESPONDANCE TYPE → CLASSE CSS
// ============================================================
const TYPE_CSS = {
  "Normal":"Normal","Feu":"Feu","Eau":"Eau","Plante":"Plante",
  "Électrik":"Electrik","Glace":"Glace","Combat":"Combat","Poison":"Poison",
  "Sol":"Sol","Vol":"Vol","Psy":"Psy","Insecte":"Insecte","Roche":"Roche",
  "Spectre":"Spectre","Dragon":"Dragon","Ténèbres":"Tenebres","Acier":"Acier","Fée":"Fee"
};

// ============================================================
// 4. NATURES (25 natures Pokémon avec effets)
// ============================================================
const NATURES = [
  { fr: "Hardi",      plus: null,       minus: null },
  { fr: "Solitaire",  plus: "Att",      minus: "Def" },
  { fr: "Brave",      plus: "Att",      minus: "Vit" },
  { fr: "Ferme",      plus: "Att",      minus: "Att Spé" },
  { fr: "Mauvais",    plus: "Att",      minus: "Def Spé" },
  { fr: "Assuré",     plus: "Def",      minus: "Att" },
  { fr: "Docile",     plus: null,       minus: null },
  { fr: "Relâché",    plus: "Def",      minus: "Vit" },
  { fr: "Malin",      plus: "Def",      minus: "Att Spé" },
  { fr: "Lâche",      plus: "Def",      minus: "Def Spé" },
  { fr: "Timide",     plus: "Vit",      minus: "Att" },
  { fr: "Hâtif",      plus: "Vit",      minus: "Def" },
  { fr: "Sérieux",    plus: null,       minus: null },
  { fr: "Jovial",     plus: "Vit",      minus: "Att Spé" },
  { fr: "Naïf",       plus: "Vit",      minus: "Def Spé" },
  { fr: "Modeste",    plus: "Att Spé",  minus: "Att" },
  { fr: "Doux",       plus: "Att Spé",  minus: "Def" },
  { fr: "Discret",    plus: "Att Spé",  minus: "Vit" },
  { fr: "Pudique",    plus: null,       minus: null },
  { fr: "Fougueux",   plus: "Att Spé",  minus: "Def Spé" },
  { fr: "Calme",      plus: "Def Spé",  minus: "Att" },
  { fr: "Gentil",     plus: "Def Spé",  minus: "Def" },
  { fr: "Bizarre",    plus: "Def Spé",  minus: "Vit" },
  { fr: "Méticuleux", plus: "Def Spé",  minus: "Att Spé" },
  { fr: "Étrange",    plus: null,       minus: null },
];

// ============================================================
// 5. OBJETS COMPÉTITIFS (liste de suggestions)
// ============================================================
const ITEMS_LIST = [
  // Baies – Soin
  "Baie Willia","Baie Ceriz","Baie Maron","Baie Mepo","Baie Prine",
  "Baie Oran","Baie Pecha","Baie Kika","Baie Fraive","Baie Sitrus",
  // Baies – Résistance
  "Baie Babiri","Baie Charti","Baie Zalis","Baie Pomroz","Baie Cobaba",
  "Baie Lampou","Baie Fraigo","Baie Sedra","Baie Kebia","Baie Chocco",
  "Baie Pocpoc","Baie Yapap","Baie Ratam","Baie Selro","Baie Jouca",
  "Baie Panga","Baie Parma","Baie Nanone",
  // Objets tenus
  "Balle Lumiere","Herbe Mental","Lentilscope","Grelot Coque",
  "Poudre Claire","Mouchoir Choix","Bandeau","Ceinture Force",
  "Roche Royale","Restes","Vive Griffe","Herbe Blanche",
  "Ceinture Noire","Lunettes Noires","Charbon","Croc Dragon",
  "Plume Enchantee","Pierre Dure","Aimant","Peau Metal",
  "Graine Miracle","Eau Mystique","Glace Eternelle","Pic Venin",
  "Bec Pointu","Mouchoir Soie","Poudre Argentee","Sable Doux",
  "Rune Sort","Cuillere Tordue",
  // Objet rare
  "Omni-Anneau",
];

// Slug Pokémon méga → nom FR de la méga-gemme forcée
const MEGA_STONE_MAP = {
  "venusaur-mega":      "Florizarrite",
  "charizard-mega-x":   "Dracaufite X",
  "charizard-mega-y":   "Dracaufite Y",
  "blastoise-mega":     "Tortankite",
  "beedrill-mega":      "Dardargnite",
  "pidgeot-mega":       "Roucarnagite",
  "raichu-mega-x":      "Raichuïte X",
  "raichu-mega-y":      "Raichuïte Y",
  "clefable-mega":      "Mélodelfite",
  "alakazam-mega":      "Alakazamite",
  "victreebel-mega":    "Empiflorite",
  "slowbro-mega":       "Flagadossite",
  "gengar-mega":        "Ectoplasmite",
  "kangaskhan-mega":    "Kangourexite",
  "starmie-mega":       "Starossite",
  "pinsir-mega":        "Scarabruite",
  "gyarados-mega":      "Léviatorite",
  "aerodactyl-mega":    "Ptéraïte",
  "dragonite-mega":     "Dracolossite",
  "meganium-mega":      "Méganiumite",
  "feraligatr-mega":    "Aligatueurite",
  "ampharos-mega":      "Pharampite",
  "steelix-mega":       "Steelixite",
  "scizor-mega":        "Cizayoxite",
  "heracross-mega":     "Scarhinoïte",
  "skarmory-mega":      "Airmurite",
  "houndoom-mega":      "Démolossite",
  "tyranitar-mega":     "Tyranocivite",
  "sceptile-mega":      "Jungkite",
  "blaziken-mega":      "Braségalite",
  "swampert-mega":      "Laggronite",
  "gardevoir-mega":     "Gardevoirite",
  "sableye-mega":       "Ténéfixite",
  "mawile-mega":        "Mysdibulite",
  "aggron-mega":        "Galekingite",
  "medicham-mega":      "Charminite",
  "manectric-mega":     "Élecsprintite",
  "sharpedo-mega":      "Sharpedite",
  "camerupt-mega":      "Caméruptite",
  "altaria-mega":       "Altarite",
  "banette-mega":       "Branettite",
  "chimecho-mega":      "Éokite",
  "absol-mega":         "Absolite",
  "glalie-mega":        "Oniglalite",
  "metagross-mega":     "Métalossite",
  "staraptor-mega":     "Étouraptorite",
  "lopunny-mega":       "Lockpinite",
  "garchomp-mega":      "Carchacrokite",
  "lucario-mega":       "Lucarite",
  "abomasnow-mega":     "Blizzarite",
  "gallade-mega":       "Gallamite",
  "froslass-mega":      "Momartikite",
  "emboar-mega":        "Roitiflamite",
  "excadrill-mega":     "Minotaupite",
  "audino-mega":        "Nanméouïte",
  "scolipede-mega":     "Brutapodite",
  "scrafty-mega":       "Baggaïdite",
  "chandelure-mega":    "Lugulabrite",
  "eelektross-mega":    "Ohmassacrite",
  "golurk-mega":        "Golemastokite",
  "chesnaught-mega":    "Blindépiquite",
  "delphox-mega":       "Goupelinite",
  "greninja-mega":      "Amphinolite",
  "floette-mega":       "Floettite",
  "meowstic-mega":      "Mistigrixite",
  "pyroar-mega":        "Néméliosite",
  "malamar-mega":       "Sépiatrocite",
  "barbaracle-mega":    "Golgopathite",
  "hawlucha-mega":      "Brutalibrite",
  "dragalge-mega":      "Kravarekite",
  "crabominable-mega":  "Crabominablite",
  "drampa-mega":        "Draïeulite",
  "falinks-mega":       "Hexadronite",
  "scovillain-mega":    "Scovilainite",
  "glimmora-mega":      "Floréclatite",
};

// ============================================================
// 6. SAUVEGARDE / CHARGEMENT (localStorage)
// ============================================================
function sauvegarderEquipe() {
  try {
    localStorage.setItem("pokemon_champions_team", JSON.stringify(team));   // Clé partagée avec team.js
    localStorage.setItem("pkm_builder_data",       JSON.stringify(builderData));
  } catch(e) {
    console.error("Erreur sauvegarde:", e);
  }
}

function appliquerChargementEquipe() {
  try {
    const savedTeam = localStorage.getItem("pokemon_champions_team");  // Même clé que team.js
    const savedData = localStorage.getItem("pkm_builder_data");
    if (savedTeam) {
      const t = JSON.parse(savedTeam);
      if (Array.isArray(t) && t.length === 6) team = t;
    }
    if (savedData) {
      const d = JSON.parse(savedData);
      if (Array.isArray(d) && d.length === 6) builderData = d;
    }
  } catch(e) {
    console.error("Erreur chargement:", e);
  }
}

// ============================================================
// 7. UTILITAIRES
// ============================================================
function normalize(str) {
  return str.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

// Formule officielle Pokémon niveau 50, 31 IV
// Champions joue à niveau 50 avec tous les IV à 31
function calculerStat(base, ev, isHP, natureMult) {
  natureMult = natureMult || 1.0;
  const iv = 31, level = 50;
  const evFloor = Math.floor(ev / 4);
  if (isHP) {
    return Math.floor((2 * base + iv + evFloor) * level / 100) + level + 10;
  }
  return Math.floor((Math.floor((2 * base + iv + evFloor) * level / 100) + 5) * natureMult);
}

// Mapping label nature → clé de stat
const NATURE_STAT_TO_KEY = {
  "Att": "atk", "Def": "def", "Att Spé": "spatk", "Def Spé": "spdef", "Vit": "vit"
};

function getNatureMultiplier(natureName, statKey) {
  const n = NATURES.find(function(x) { return x.fr === natureName; });
  if (!n || !n.plus) return 1.0;
  if (NATURE_STAT_TO_KEY[n.plus]  === statKey) return 1.1;
  if (NATURE_STAT_TO_KEY[n.minus] === statKey) return 0.9;
  return 1.0;
}


function getBadgeHtml(forme) {
  if (forme === "mega")     return '<span class="badge-mega">MÉGA</span>';
  if (forme === "regional") return '<span class="badge-regional">RÉGIONALE</span>';
  if (forme === "special")  return '<span class="badge-special">SPÉCIALE</span>';
  return "";
}

function getMultiplier(attackingType, defenderTypes) {
  let mult = 1;
  defenderTypes.forEach(function(defType) {
    const row = TYPE_CHART[attackingType];
    if (row && row[defType] !== undefined) mult *= row[defType];
  });
  return mult;
}

function showMessage(text, type) {
  const el = document.getElementById("team-message");
  if (!el) return;
  el.textContent = text;
  el.className = "team-message " + type;
  clearTimeout(el._timeout);
  el._timeout = setTimeout(function() { el.textContent = ""; el.className = "team-message"; }, 3500);
}

// Convertit un slug d'attaque en nom lisible : "flare-blitz" → "Flare Blitz"
function cleanMoveName(slug) {
  return slug.split("-").map(function(w) {
    return w.charAt(0).toUpperCase() + w.slice(1);
  }).join(" ");
}

async function fetchPokemonDetails(slug) {
  if (POKEMON_DATA_CACHE[slug]) return POKEMON_DATA_CACHE[slug];

  const res = await fetch("https://pokeapi.co/api/v2/pokemon/" + slug);
  if (!res.ok) throw new Error("Erreur API");
  const data = await res.json();

  const stats = {};
  data.stats.forEach(function(s) {
    if (s.stat.name === "hp")              stats.hp    = s.base_stat;
    if (s.stat.name === "attack")          stats.atk   = s.base_stat;
    if (s.stat.name === "defense")         stats.def   = s.base_stat;
    if (s.stat.name === "special-attack")  stats.spatk = s.base_stat;
    if (s.stat.name === "special-defense") stats.spdef = s.base_stat;
    if (s.stat.name === "speed")           stats.vit   = s.base_stat;
  });

  const typesEn = data.types.map(function(t) { return t.type.name; });
  const typesFr  = typesEn.map(translateType);
  const talents  = data.abilities.map(function(a) { return a.ability.name; });
  const sprite   = (data.sprites && data.sprites.other && data.sprites.other["official-artwork"])
                    ? data.sprites.other["official-artwork"].front_default
                    : (data.sprites ? data.sprites.front_default : "");

  // Attaques : on les trie alphabétiquement par leur nom nettoyé
  const moves = data.moves
    .map(function(m) { return m.move.name; })
    .sort(function(a, b) { return cleanMoveName(a).localeCompare(cleanMoveName(b), "fr"); });

  POKEMON_DATA_CACHE[slug] = { stats, types: typesFr, sprite, talents, moves };
  return POKEMON_DATA_CACHE[slug];
}

// ============================================================
// 8. RECHERCHE & SUGGESTIONS
// ============================================================
function initSearch() {
  const searchInput = document.getElementById("team-search");
  if (!searchInput) return;

  searchInput.addEventListener("input", function() {
    const query = normalize(this.value.trim());
    const container = document.getElementById("team-suggestions");
    if (!container) return;
    container.innerHTML = "";
    if (query.length < 2) return;

    const results = POKEMON_LIST.filter(function(p) {
      return normalize(p.nomFr).includes(query);
    }).slice(0, 12);

    if (results.length === 0) {
      container.innerHTML = '<div class="suggestion-empty">Aucun résultat</div>';
      return;
    }

    results.forEach(function(p) {
      const spriteUrl = "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/" + p.id + ".png";
      const div = document.createElement("div");
      div.className = "suggestion-item";
      div.innerHTML =
        '<img src="' + spriteUrl + '" alt="' + p.nomFr + '" onerror="this.style.visibility=\'hidden\'">' +
        '<span class="suggestion-name">' + p.nomFr + '</span>' +
        getBadgeHtml(p.forme);
      div.addEventListener("click", function() { addToTeam(p); });
      container.appendChild(div);
    });
  });

  document.addEventListener("click", function(e) {
    if (!e.target.closest("#team-search-zone")) {
      const sug = document.getElementById("team-suggestions");
      if (sug) sug.innerHTML = "";
    }
  });
}

// ============================================================
// 9. GESTION DE L'ÉQUIPE
// ============================================================
async function addToTeam(pokemon) {
  const sug = document.getElementById("team-suggestions");
  if (sug) sug.innerHTML = "";
  const sInput = document.getElementById("team-search");
  if (sInput) sInput.value = "";

  // Empêcher les doublons (par ID, inclut les formes alternatives)
  const pokemonId = pokemon.id;
  if (team.some(function(t) {
    if (!t) return false;
    const orig = POKEMON_LIST.find(function(p) { return p.slug === t.slug; });
    return orig && orig.id === pokemonId;
  })) {
    showMessage("❌ " + pokemon.nomFr + " (ou une de ses formes) est déjà dans l'équipe !", "error");
    return;
  }

  // Restriction : une seule Méga-Évolution par équipe
  if (pokemon.forme === "mega" && team.some(function(t) { return t && t.forme === "mega"; })) {
    showMessage("❌ Il ne peut y avoir qu'une seule Méga-Évolution dans l'équipe !", "error");
    return;
  }

  const slotIndex = team.findIndex(function(t) { return t === null; });
  if (slotIndex === -1) {
    showMessage("⛔ L'équipe est déjà complète (6/6) !", "error");
    return;
  }

  showMessage("⏳ Chargement de " + pokemon.nomFr + "...", "info");
  try {
    const details = await fetchPokemonDetails(pokemon.slug);
    team[slotIndex] = {
      slug:  pokemon.slug,
      nomFr: pokemon.nomFr,
      forme: pokemon.forme,
      sprite: details.sprite,
      types:  details.types
    };

    // Pré-remplir le talent avec le premier disponible si le slot est vierge
    if (!builderData[slotIndex].ability && details.talents.length > 0) {
      builderData[slotIndex].ability = details.talents[0];
    }
    // Méga-Gemme automatique pour les formes méga
    if (pokemon.forme === "mega" && MEGA_STONE_MAP[pokemon.slug]) {
      builderData[slotIndex].item = MEGA_STONE_MAP[pokemon.slug];
    }

    renderSlot(slotIndex);
    sauvegarderEquipe();
    actualiserCompteurEquipe();
    showMessage("✅ " + pokemon.nomFr + " ajouté ! Cliquez sur son slot pour le configurer.", "success");

    // Ouvrir automatiquement le builder panel pour ce slot
    selectSlot(slotIndex);

  } catch(e) {
    showMessage("❌ Impossible de charger " + pokemon.nomFr, "error");
  }
}

function removeFromTeam(slotIndex) {
  const name = team[slotIndex] ? team[slotIndex].nomFr : "";
  team[slotIndex] = null;

  // Réinitialiser les données de build
  builderData[slotIndex] = {
    moves:   ["", "", "", ""],
    ability: "",
    item:    "",
    nature:  "",
    evs:     { hp: 0, atk: 0, def: 0, spatk: 0, spdef: 0, vit: 0 }
  };

  renderSlot(slotIndex);
  sauvegarderEquipe();
  actualiserCompteurEquipe();

  // Fermer le panel si le slot supprimé était sélectionné
  if (selectedSlot === slotIndex) {
    selectedSlot = null;
    const panel = document.getElementById("builder-panel");
    if (panel) panel.classList.add("hidden");
  }

  showMessage("🗑️ " + name + " retiré.", "info");
}

function actualiserCompteurEquipe() {
  const count = team.filter(function(t) { return t !== null; }).length;
  const counterEl = document.getElementById("team-counter");
  if (counterEl) counterEl.textContent = count + " / 6 Pokémon dans l'équipe";
}

function renderSlot(index) {
  const slot = document.getElementById("slot-" + index);
  if (!slot) return;
  const data = team[index];

  // Slot vide
  if (!data) {
    slot.className = "team-slot empty";
    slot.innerHTML = '<span class="slot-placeholder">Ajouter<br>un Pokémon</span>';
    slot.onclick = function() {
      const zoneAvancee = document.getElementById("advanced-search-zone");
      if (zoneAvancee) {
        zoneAvancee.classList.remove("hidden");
        zoneAvancee.scrollIntoView({ behavior: "smooth" });
      }
    };
    return;
  }

  // Slot rempli
  const isSelected = (selectedSlot === index);
  slot.className = "team-slot filled" + (isSelected ? " slot-selected" : "");

  const bd = builderData[index];
  const movesCount = bd.moves.filter(function(m) { return m !== ""; }).length;
  const totalEV = Object.values(bd.evs).reduce(function(a, b) { return a + b; }, 0);

  // Mini-résumé du build
  const talentLabel  = bd.ability ? '✓ Talent' : '○ Talent';
  const objetLabel   = bd.item    ? '✓ Objet'  : '○ Objet';
  const movesLabel   = movesCount + "/4 attaques";
  const evLabel      = totalEV > 0 ? totalEV + " EV" : "";
  const builtClass   = (bd.ability && bd.item && movesCount === 4) ? "built" : "";

  slot.innerHTML =
    '<button class="slot-remove" onclick="event.stopPropagation(); removeFromTeam(' + index + ')">✕</button>' +
    (data.sprite ? '<img class="slot-sprite" src="' + data.sprite + '" alt="' + data.nomFr + '">' : '<div class="slot-no-sprite">?</div>') +
    '<div class="slot-name" title="' + data.nomFr + '">' + data.nomFr + '</div>' +
    '<div class="slot-badge">' + getBadgeHtml(data.forme) + '</div>' +
    '<div class="slot-types">' +
      data.types.map(function(t) {
        return '<span class="type-badge type-' + (TYPE_CSS[t] || t) + '">' + t + '</span>';
      }).join("") +
    '</div>' +
    '<div class="slot-build-summary ' + builtClass + '">' +
      talentLabel + ' · ' + objetLabel + '<br>' + movesLabel +
      (evLabel ? ' · ' + evLabel : '') +
    '</div>';

  slot.onclick = function(e) {
    if (e.target.classList.contains("slot-remove")) return;
    selectSlot(index);
  };
}

function rafraichirTousLesSlots() {
  for (let i = 0; i < 6; i++) renderSlot(i);
}

// ============================================================
// 10. BUILDER PANEL
// ============================================================
function selectSlot(index) {
  if (!team[index]) return;
  selectedSlot = index;
  rafraichirTousLesSlots(); // Met à jour le highlight des slots
  renderBuilderPanel(index);

  const panel = document.getElementById("builder-panel");
  if (panel) {
    panel.classList.remove("hidden");
    // Scroll vers le panel avec un léger délai pour laisser le DOM se mettre à jour
    setTimeout(function() {
      panel.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 50);
  }
}

async function renderBuilderPanel(index) {
  const panel = document.getElementById("builder-panel");
  if (!panel || !team[index]) return;

  const pokemon = team[index];
  const bd      = builderData[index];

  // Titre
  const titleEl = document.getElementById("builder-title");
  if (titleEl) titleEl.textContent = "🔧 Configuration — " + pokemon.nomFr;

  // Sprite
  const spriteEl = document.getElementById("builder-sprite");
  if (spriteEl) { spriteEl.src = pokemon.sprite || ""; spriteEl.alt = pokemon.nomFr; }

  // Nom
  const nameEl = document.getElementById("builder-name");
  if (nameEl) nameEl.innerHTML = pokemon.nomFr + " " + getBadgeHtml(pokemon.forme);

  // Types
  const typesEl = document.getElementById("builder-types");
  if (typesEl) {
    typesEl.innerHTML = pokemon.types.map(function(t) {
      return '<span class="type-badge type-' + (TYPE_CSS[t] || t) + '">' + t + '</span>';
    }).join(" ");
  }

  // Chargement des détails API
  const movesGrid = document.getElementById("builder-moves-grid");
  if (movesGrid) movesGrid.innerHTML = '<p class="builder-loading">⏳ Chargement des données...</p>';

  let details;
  try {
    details = await fetchPokemonDetails(pokemon.slug);
  } catch(e) {
    if (movesGrid) movesGrid.innerHTML = '<p style="color:#f44;">❌ Erreur de chargement. Vérifiez votre connexion.</p>';
    return;
  }

  // Stats de base
  const statsEl = document.getElementById("builder-base-stats");
  if (statsEl && details.stats) {
    const s = details.stats;
    statsEl.innerHTML =
      '<span title="PV">❤️ ' + s.hp + '</span>' +
      '<span title="Attaque">⚔️ ' + s.atk + '</span>' +
      '<span title="Défense">🛡️ ' + s.def + '</span>' +
      '<span title="Att. Spé">✨ ' + s.spatk + '</span>' +
      '<span title="Def. Spé">🔮 ' + s.spdef + '</span>' +
      '<span title="Vitesse">💨 ' + s.vit + '</span>';
  }

  // ─── Talent ─── (premier talent pré-sélectionné par défaut)
  const abilitySelect = document.getElementById("builder-ability");
  if (abilitySelect) {
    abilitySelect.innerHTML = ''; // pas d'option vide
    details.talents.forEach(function(talent) {
      const opt = document.createElement("option");
      opt.value = talent;
      opt.textContent = (typeof translateAbility === "function") ? translateAbility(talent) : cleanMoveName(talent);
      if (bd.ability === talent) opt.selected = true;
      abilitySelect.appendChild(opt);
    });
    // Toujours pré-sélectionner le premier talent disponible
    if (!bd.ability && details.talents.length > 0) {
      builderData[index].ability = details.talents[0];
    }
    if (details.talents.length > 0) {
      abilitySelect.value = builderData[index].ability || details.talents[0];
    }
    abilitySelect.onchange = function() {
      builderData[index].ability = this.value;
      sauvegarderEquipe();
      renderSlot(index);
    };
  }

  // ─── Objet — méga-gemme forcée ou select normal ───
  const itemSelect = document.getElementById("builder-item");
  if (itemSelect) {
    const megaStone = pokemon.forme === "mega" ? (MEGA_STONE_MAP[pokemon.slug] || null) : null;
    itemSelect.innerHTML = "";
    if (megaStone) {
      const opt = document.createElement("option");
      opt.value = megaStone; opt.textContent = megaStone;
      itemSelect.appendChild(opt);
      itemSelect.disabled = true;
      itemSelect.title = "Méga-Gemme attribuée automatiquement";
      if (builderData[index].item !== megaStone) {
        builderData[index].item = megaStone;
        sauvegarderEquipe();
      }
      itemSelect.onchange = null;
    } else {
      const sortedItems = ITEMS_LIST.slice().sort(function(a, b) {
        return a.localeCompare(b, "fr", { sensitivity: "base" });
      });
      itemSelect.innerHTML = '<option value="">— Aucun —</option>';
      sortedItems.forEach(function(item) {
        const opt = document.createElement("option");
        opt.value = item; opt.textContent = item;
        if (bd.item === item) opt.selected = true;
        itemSelect.appendChild(opt);
      });
      itemSelect.disabled = false;
      itemSelect.title = "";
      itemSelect.onchange = function() {
        builderData[index].item = this.value;
        sauvegarderEquipe();
        renderSlot(index);
      };
    }
  }

  // ─── Nature ───
  const natureSelect = document.getElementById("builder-nature");
  if (natureSelect) {
    natureSelect.innerHTML = '<option value="">— Indifférente —</option>';
    NATURES.forEach(function(n) {
      const opt = document.createElement("option");
      opt.value = n.fr;
      if (n.plus) {
        opt.textContent = n.fr + "  (+" + n.plus + " / -" + n.minus + ")";
      } else {
        opt.textContent = n.fr + "  (neutre)";
      }
      if (bd.nature === n.fr) opt.selected = true;
      natureSelect.appendChild(opt);
    });
    natureSelect.onchange = function() {
      builderData[index].nature = this.value;
      sauvegarderEquipe();
      renderEVBars(index); // recalcule les stats et le radar avec la nouvelle nature
    };
  }

  // ─── Attaques ─── filtrées aux attaques disponibles dans Champions
  if (movesGrid) {
    movesGrid.innerHTML = "";
    // Filtrer aux attaques Champions puis trier par nom français
    const moves = (details.moves || [])
      .filter(function(slug) {
        return typeof CHAMPIONS_MOVES !== "undefined"
          ? CHAMPIONS_MOVES.has(slug)
          : true;
      })
      .sort(function(a, b) {
        const frA = (typeof translateMove === "function") ? translateMove(a) : cleanMoveName(a);
        const frB = (typeof translateMove === "function") ? translateMove(b) : cleanMoveName(b);
        return frA.localeCompare(frB, "fr", { sensitivity: "base" });
      });

    for (let i = 0; i < 4; i++) {
      const wrapper = document.createElement("div");
      wrapper.className = "builder-move-slot";

      const label = document.createElement("label");
      label.textContent = "Attaque " + (i + 1);

      // Wrapper select + badge type
      const selectRow = document.createElement("div");
      selectRow.className = "move-select-wrapper";

      const select = document.createElement("select");
      select.id = "builder-move-" + i;

      const emptyOpt = document.createElement("option");
      emptyOpt.value = "";
      emptyOpt.textContent = "— Aucune —";
      select.appendChild(emptyOpt);

      moves.forEach(function(moveName) {
        const opt = document.createElement("option");
        opt.value = moveName;
        opt.textContent = (typeof translateMove === "function")
          ? translateMove(moveName)
          : cleanMoveName(moveName);
        if (bd.moves[i] === moveName) opt.selected = true;
        select.appendChild(opt);
      });

      // Badge de type (caché tant qu'aucune attaque n'est choisie)
      const typeBadge = document.createElement("span");
      typeBadge.className = "type-badge move-type-tag";

      // Afficher le badge pour l'attaque déjà sauvegardée
      if (bd.moves[i]) {
        (async function(badge, slug) {
          const typeFr = await fetchMoveType(slug);
          if (typeFr) {
            badge.textContent = typeFr;
            badge.className = "type-badge move-type-tag visible type-" + (TYPE_CSS[typeFr] || typeFr);
          }
        })(typeBadge, bd.moves[i]);
      }

      const moveIndex = i;
      select.onchange = async function() {
        builderData[index].moves[moveIndex] = this.value;
        sauvegarderEquipe();
        renderSlot(index);
        // Désactiver les doublons dans les autres slots
        refreshMoveConstraints(index);

        // Mettre à jour le badge de type
        if (this.value) {
          const typeFr = await fetchMoveType(this.value);
          if (typeFr) {
            typeBadge.textContent = typeFr;
            typeBadge.className = "type-badge move-type-tag visible type-" + (TYPE_CSS[typeFr] || typeFr);
          } else {
            typeBadge.className = "type-badge move-type-tag";
          }
        } else {
          typeBadge.className = "type-badge move-type-tag";
        }
      };

      // Badge AVANT le select (visuellement dans le champ)
      selectRow.appendChild(typeBadge);
      selectRow.appendChild(select);
      wrapper.appendChild(label);
      wrapper.appendChild(selectRow);
      movesGrid.appendChild(wrapper);
    }
    // Appliquer les contraintes anti-doublons sur les 4 slots rendus
    refreshMoveConstraints(index);
  }

  // ─── EVs ───
  renderEVBars(index);

  // Bouton réinitialiser les EVs
  const evResetBtn = document.getElementById("ev-reset-btn");
  if (evResetBtn) {
    evResetBtn.onclick = function() {
      builderData[index].evs = { hp: 0, atk: 0, def: 0, spatk: 0, spdef: 0, vit: 0 };
      sauvegarderEquipe();
      renderEVBars(index);
      renderSlot(index);
    };
  }

  // Bouton réinitialiser les attaques
  const movesResetBtn = document.getElementById("moves-reset-btn");
  if (movesResetBtn) {
    movesResetBtn.onclick = function() {
      builderData[index].moves = ["", "", "", ""];
      sauvegarderEquipe();
      renderSlot(index);
      for (let j = 0; j < 4; j++) {
        const sel = document.getElementById("builder-move-" + j);
        if (sel) {
          sel.value = "";
          const wrapper = sel.closest(".move-select-wrapper");
          if (wrapper) {
            const badge = wrapper.querySelector(".move-type-tag");
            if (badge) badge.className = "type-badge move-type-tag";
          }
        }
      }
      refreshMoveConstraints(index);
    };
  }
}


function renderEVBars(index) {
  const evGrid = document.getElementById("builder-ev-grid");
  const totalEl = document.getElementById("ev-total");
  if (!evGrid) return;

  const bd      = builderData[index];
  const pokemon = team[index];
  const cached  = pokemon ? POKEMON_DATA_CACHE[pokemon.slug] : null;
  const baseStats = cached ? cached.stats : {};

  const total = Object.values(bd.evs).reduce(function(a, b) { return a + b; }, 0);
  if (totalEl) {
    totalEl.textContent = total;
    totalEl.className = total > 508 ? "ev-over" : "";
  }

  const STATS = [
    { key: "hp",    label: "PV",      isHP: true  },
    { key: "atk",   label: "Att",     isHP: false },
    { key: "def",   label: "Def",     isHP: false },
    { key: "spatk", label: "Att Spé", isHP: false },
    { key: "spdef", label: "Def Spé", isHP: false },
    { key: "vit",   label: "Vit",     isHP: false },
  ];

  // Précalcul pour radar
  const calcStatsForRadar = {};

  evGrid.innerHTML = "";

  STATS.forEach(function(stat) {
    const base = (baseStats && baseStats[stat.key]) ? baseStats[stat.key] : 0;
    const ev   = bd.evs[stat.key] !== undefined ? bd.evs[stat.key] : 0;
    const mult = stat.isHP ? 1.0 : getNatureMultiplier(bd.nature, stat.key);
    const calc = calculerStat(base, ev, stat.isHP, mult);
    calcStatsForRadar[stat.key] = calc;

    const row = document.createElement("div");
    row.className = "ev-row";

    // Colonne 1 : label stat — coloré selon nature
    const label = document.createElement("span");
    label.className = "ev-label";
    label.textContent = stat.label;
    if (!stat.isHP) {
      if (mult > 1)      label.style.color = "#7ddb7d";
      else if (mult < 1) label.style.color = "#e66";
      // else: couleur par défaut (#ccc via CSS)
    }

    // Colonne 2 : base stat
    const baseEl = document.createElement("span");
    baseEl.className = "ev-base-stat";
    baseEl.title = "Stat de base";
    baseEl.textContent = base || "—";

    // Colonne 3 : conteneur curseur avec piste colorée
    const sliderContainer = document.createElement("div");
    sliderContainer.className = "ev-slider-container";

    const trackBg = document.createElement("div");
    trackBg.className = "ev-slider-track-bg";

    const trackFill = document.createElement("div");
    trackFill.className = "ev-slider-track-fill";
    const initPct = (ev / 252) * 100;
    trackFill.style.width = initPct + "%";
    trackFill.style.backgroundColor = "#457b9d"; // toujours la même couleur

    // Curseur
    const slider = document.createElement("input");
    slider.type  = "range";
    slider.className = "ev-slider";
    slider.min = 0;
    slider.max = 252;
    slider.step = 4;
    slider.value = ev;

    sliderContainer.appendChild(trackBg);
    sliderContainer.appendChild(trackFill);
    sliderContainer.appendChild(slider);

    // Colonne 4 : input numérique
    const input = document.createElement("input");
    input.type = "number";
    input.className = "ev-input";
    input.min = 0;
    input.max = 252;
    input.value = ev;

    // Colonne 5 : stat calculée
    const calcEl = document.createElement("span");
    calcEl.className = "ev-calc-stat";
    calcEl.id = "calc-" + stat.key + "-" + index;
    calcEl.textContent = calc;
    if (mult > 1)      calcEl.style.color = "#7ddb7d";
    else if (mult < 1) calcEl.style.color = "#e66";

    // ─── Handler partagé slider + input ───
    const statKey = stat.key;
    const isHP    = stat.isHP;

    function applyEV(val) {
      val = Math.max(0, Math.min(252, val || 0));
      const currentTotal = Object.values(builderData[index].evs).reduce(function(a, b) { return a + b; }, 0);
      const diff = val - builderData[index].evs[statKey];
      if (currentTotal + diff > 508) {
        val = builderData[index].evs[statKey] + (508 - currentTotal);
        if (val < 0) val = 0;
      }
      builderData[index].evs[statKey] = val;

      // Sync les deux contrôles
      slider.value = val;
      input.value  = val;

      // Mettre à jour la piste colorée
      const pct = (val / 252) * 100;
      trackFill.style.width = pct + "%";

      // Recalcul stat + mise à jour affichage
      const newMult = isHP ? 1.0 : getNatureMultiplier(builderData[index].nature, statKey);
      const newCalc = calculerStat(base, val, isHP, newMult);
      calcEl.textContent = newCalc;

      // Mise à jour total
      const newTotal = Object.values(builderData[index].evs).reduce(function(a, b) { return a + b; }, 0);
      if (totalEl) {
        totalEl.textContent = newTotal;
        totalEl.className = newTotal > 508 ? "ev-over" : "";
      }

      sauvegarderEquipe();
      renderSlot(index);
      updateRadarChart(index);
    }

    slider.oninput = function() { applyEV(parseInt(this.value, 10)); };
    input.oninput  = function() { applyEV(parseInt(this.value, 10)); };

    row.appendChild(label);
    row.appendChild(baseEl);
    row.appendChild(sliderContainer);
    row.appendChild(input);
    row.appendChild(calcEl);
    evGrid.appendChild(row);
  });

  // Dessin initial du radar
  renderRadarChart(calcStatsForRadar, baseStats);
}

// ─── Empêche de choisir deux fois la même attaque ───────────
function refreshMoveConstraints(index) {
  const bd = builderData[index];
  // Récupère les 4 attaques actuellement choisies (non vides)
  const chosen = bd.moves.filter(function(m) { return m !== ""; });

  for (let i = 0; i < 4; i++) {
    const select = document.getElementById("builder-move-" + i);
    if (!select) continue;
    const ownValue = bd.moves[i]; // valeur actuelle de CE slot

    Array.from(select.options).forEach(function(opt) {
      if (opt.value === "") { opt.disabled = false; return; } // "Aucune" toujours dispo
      // Désactiver si cette attaque est déjà prise par un AUTRE slot
      const takenByOther = chosen.includes(opt.value) && opt.value !== ownValue;
      opt.disabled = takenByOther;
      opt.style.color = takenByOther ? "#555" : "";
    });
  }
}


// Normes : HP max ~310 à Lv50 / autres ~220
const RADAR_MAX    = { hp: 310, atk: 220, def: 220, spatk: 220, spdef: 220, vit: 220 };
const RADAR_ORDER  = ["hp", "atk", "def", "spdef", "spatk", "vit"];
const RADAR_LABELS = ["PV", "Att", "Def", "SpD", "SpA", "Vit"]; // abréviations courtes

function renderRadarChart(calcStats, baseStats) {
  const canvas = document.getElementById("builder-radar");
  if (!canvas || !canvas.getContext) return;
  const ctx = canvas.getContext("2d");

  // Canvas 240×240, centre 120, rayon 80
  const W = 240, H = 240;
  const cx = 120, cy = 120, R = 80;
  const n = 6;
  const angleStep   = (2 * Math.PI) / n;
  const angleOffset = -Math.PI / 2;

  ctx.clearRect(0, 0, W, H);

  // ─── Grille de fond ───
  for (let ring = 1; ring <= 4; ring++) {
    const r = (ring / 4) * R;
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const a = angleOffset + i * angleStep;
      i === 0 ? ctx.moveTo(cx + r * Math.cos(a), cy + r * Math.sin(a))
              : ctx.lineTo(cx + r * Math.cos(a), cy + r * Math.sin(a));
    }
    ctx.closePath();
    ctx.strokeStyle = ring === 4 ? "rgba(255,255,255,0.16)" : "rgba(255,255,255,0.06)";
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  // ─── Axes ───
  for (let i = 0; i < n; i++) {
    const a = angleOffset + i * angleStep;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + R * Math.cos(a), cy + R * Math.sin(a));
    ctx.strokeStyle = "rgba(255,255,255,0.1)";
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  // ─── Polygone base stats (moins visible, en pointillé) ───
  if (baseStats) {
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const key = RADAR_ORDER[i];
      const isHP = key === "hp";
      const baseLv50 = calculerStat(baseStats[key] || 0, 0, isHP, 1.0);
      const ratio = Math.min(baseLv50 / RADAR_MAX[key], 1);
      const r = ratio * R;
      const a = angleOffset + i * angleStep;
      i === 0 ? ctx.moveTo(cx + r * Math.cos(a), cy + r * Math.sin(a))
              : ctx.lineTo(cx + r * Math.cos(a), cy + r * Math.sin(a));
    }
    ctx.closePath();
    ctx.fillStyle   = "rgba(255,255,255,0.04)";
    ctx.fill();
    ctx.setLineDash([3, 4]);
    ctx.strokeStyle = "rgba(255,255,255,0.22)";
    ctx.lineWidth   = 1;
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // ─── Polygone EV (principal) ───
  ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const key   = RADAR_ORDER[i];
    const ratio = Math.min((calcStats[key] || 0) / RADAR_MAX[key], 1);
    const r = ratio * R;
    const a = angleOffset + i * angleStep;
    i === 0 ? ctx.moveTo(cx + r * Math.cos(a), cy + r * Math.sin(a))
            : ctx.lineTo(cx + r * Math.cos(a), cy + r * Math.sin(a));
  }
  ctx.closePath();
  ctx.fillStyle   = "rgba(69, 123, 157, 0.35)";
  ctx.fill();
  ctx.strokeStyle = "#6ab8e0";
  ctx.lineWidth   = 2;
  ctx.stroke();

  // ─── Points aux sommets ───
  for (let i = 0; i < n; i++) {
    const key   = RADAR_ORDER[i];
    const ratio = Math.min((calcStats[key] || 0) / RADAR_MAX[key], 1);
    const r = ratio * R;
    const a = angleOffset + i * angleStep;
    ctx.beginPath();
    ctx.arc(cx + r * Math.cos(a), cy + r * Math.sin(a), 3, 0, 2 * Math.PI);
    ctx.fillStyle = "#6ab8e0";
    ctx.fill();
  }

  // ─── Labels + valeurs (positionnement directionnel, jamais hors canvas) ───
  ctx.textBaseline = "middle";
  for (let i = 0; i < n; i++) {
    const a    = angleOffset + i * angleStep;
    const cosA = Math.cos(a);
    const sinA = Math.sin(a);

    // Position du label (stat name), plus loin du centre que le polygone max
    const lDist = R + 16;
    const lx = cx + lDist * cosA;
    const ly = cy + lDist * sinA;

    // Alignement horizontal selon la moitié droite/gauche/centre
    if      (cosA >  0.4) ctx.textAlign = "left";
    else if (cosA < -0.4) ctx.textAlign = "right";
    else                  ctx.textAlign = "center";

    // Label (nom de la stat)
    ctx.fillStyle = "#bbb";
    ctx.font = "bold 9px Arial, sans-serif";
    ctx.fillText(RADAR_LABELS[i], lx, ly);

    // Valeur calculée : directement sous le label (même alignement, +11px vertical)
    const val = calcStats[RADAR_ORDER[i]] || 0;
    ctx.fillStyle = "#6ab8e0";
    ctx.font = "9px Arial, sans-serif";
    ctx.fillText(val, lx, ly + 11);
  }
  ctx.textAlign = "center";
}

// Recalcule toutes les stats et redessine le radar
function updateRadarChart(index) {
  const bd      = builderData[index];
  const pokemon = team[index];
  const cached  = pokemon ? POKEMON_DATA_CACHE[pokemon.slug] : null;
  if (!cached) return;

  const calcStats = {};
  ["hp","atk","def","spatk","spdef","vit"].forEach(function(key) {
    const isHP = key === "hp";
    const mult = isHP ? 1.0 : getNatureMultiplier(bd.nature, key);
    calcStats[key] = calculerStat(cached.stats[key] || 0, bd.evs[key] || 0, isHP, mult);
  });
  renderRadarChart(calcStats, cached.stats);
}



// ============================================================
// 11. FILTRES AVANCÉS (identique à team.js, sans couverture déf.)
// ============================================================
function gererDesactivationTypes() {
  const selectType1 = document.getElementById("filter-type1");
  const selectType2 = document.getElementById("filter-type2");
  if (!selectType1 || !selectType2) return;

  const val1 = selectType1.value;
  const val2 = selectType2.value;

  Array.from(selectType2.options).forEach(function(opt) {
    if (opt.value !== "" && opt.value === val1) {
      opt.disabled = true; opt.style.color = "#AAAAAA";
    } else {
      opt.disabled = false; opt.style.color = "";
    }
  });
  Array.from(selectType1.options).forEach(function(opt) {
    if (opt.value !== "" && opt.value === val2) {
      opt.disabled = true; opt.style.color = "#AAAAAA";
    } else {
      opt.disabled = false; opt.style.color = "";
    }
  });
}

async function genererFiltresAvances() {
  const grilleTypes  = document.getElementById("advanced-type-filters");
  const selectType1  = document.getElementById("filter-type1");
  const selectType2  = document.getElementById("filter-type2");
  const selectTalent = document.getElementById("filter-talent");

  if (!grilleTypes) return;
  grilleTypes.innerHTML = "";

  ALL_TYPES.forEach(function(typeFr) {
    const classCss = TYPE_CSS[typeFr] || typeFr;
    const item = document.createElement("div");
    item.className = "type-filter-item";
    item.innerHTML =
      '<span class="type-badge type-' + classCss + '">' + typeFr + '</span>' +
      '<select id="rel-' + classCss.toLowerCase() + '" class="filter-relation" data-type="' + typeFr + '">' +
        '<option value="">Indifférent</option>' +
        '<option value="immunise">Immunisé (x0)</option>' +
        '<option value="resiste">Résiste (x0.25 ou x0.5)</option>' +
        '<option value="neutre">N\'est pas faible (&lt;= x1)</option>' +
        '<option value="faible">Faible (x2 ou x4)</option>' +
      '</select>';
    grilleTypes.appendChild(item);

    if (selectType1) {
      const opt = document.createElement("option");
      opt.value = typeFr; opt.textContent = typeFr;
      selectType1.appendChild(opt);
    }
    if (selectType2) {
      const opt = document.createElement("option");
      opt.value = typeFr; opt.textContent = typeFr;
      selectType2.appendChild(opt);
    }
  });

  // Filtre par attaque — peuplé depuis MOVE_TRANSLATIONS (ordre alphabétique FR)
  const selectMove = document.getElementById("filter-move");
  if (selectMove && typeof MOVE_TRANSLATIONS !== "undefined") {
    const sortedSlugs = Object.keys(MOVE_TRANSLATIONS).sort(function(a, b) {
      return MOVE_TRANSLATIONS[a].localeCompare(MOVE_TRANSLATIONS[b], "fr", { sensitivity: "base" });
    });
    selectMove.innerHTML = '<option value="">Toutes</option>';
    sortedSlugs.forEach(function(slug) {
      const opt = document.createElement("option");
      opt.value = slug;
      opt.textContent = MOVE_TRANSLATIONS[slug];
      selectMove.appendChild(opt);
    });
  }

  // Chargement des talents
  if (selectTalent) {
    selectTalent.innerHTML = '<option value="">⏳ Chargement des talents...</option>';
    try {
      const BATCH_SIZE = 25;
      const talentsUniques = new Set();
      for (let i = 0; i < POKEMON_LIST.length; i += BATCH_SIZE) {
        const batch = POKEMON_LIST.slice(i, i + BATCH_SIZE);
        const detailsList = await Promise.all(
          batch.map(function(p) { return fetchPokemonDetails(p.slug).catch(function() { return null; }); })
        );
        detailsList.forEach(function(details) {
          if (details && details.talents) details.talents.forEach(function(t) { talentsUniques.add(t); });
        });
      }
      const triees = Array.from(talentsUniques).sort(function(a, b) {
        const frA = (typeof translateAbility === "function") ? translateAbility(a) : a;
        const frB = (typeof translateAbility === "function") ? translateAbility(b) : b;
        return frA.localeCompare(frB, "fr", { sensitivity: "base" });
      });
      selectTalent.innerHTML = '<option value="">Tous</option>';
      triees.forEach(function(talent) {
        const opt = document.createElement("option");
        opt.value = talent;
        opt.textContent = (typeof translateAbility === "function") ? translateAbility(talent) : cleanMoveName(talent);
        selectTalent.appendChild(opt);
      });
      selectTalent.removeAttribute("disabled");
    } catch(err) {
      console.error("Erreur chargement talents:", err);
      selectTalent.innerHTML = '<option value="">Tous (erreur de chargement)</option>';
    }
  }
}

async function executerRechercheAvancee(withScroll) {
  const resultsContainer = document.getElementById("advanced-results-container");
  const resultsGrid      = document.getElementById("advanced-results-grid");
  if (!resultsGrid || !resultsContainer) return;

  resultsGrid.innerHTML = '<p style="color:white;font-weight:bold;">⏳ Analyse en cours...</p>';
  resultsContainer.classList.remove("hidden");

  const t1            = document.getElementById("filter-type1").value;
  const t2            = document.getElementById("filter-type2").value;
  const filterTalent  = document.getElementById("filter-talent") ? document.getElementById("filter-talent").value : "";
  const filterMove    = document.getElementById("filter-move")   ? document.getElementById("filter-move").value   : "";
  const filterMegaOnly = document.getElementById("filter-mega-only") ? document.getElementById("filter-mega-only").checked : false;

  const statsList   = ["hp","atk","def","spatk","spdef","vit"];
  const statFilters = {};
  statsList.forEach(function(s) {
    const val = parseInt(document.getElementById("filter-val-" + s).value, 10);
    if (!isNaN(val)) {
      statFilters[s] = { op: document.getElementById("filter-op-" + s).value, val: val };
    }
  });

  const relationFilters = [];
  document.querySelectorAll(".filter-relation").forEach(function(select) {
    if (select.value !== "") {
      relationFilters.push({ attackingType: select.getAttribute("data-type"), wanted: select.value });
    }
  });

  const matched = [];
  for (const pokemon of POKEMON_LIST) {
    try {
      const details = await fetchPokemonDetails(pokemon.slug);
      if (filterTalent && (!details.talents || !details.talents.includes(filterTalent))) continue;
      if (filterMove   && (!details.moves   || !details.moves.includes(filterMove)))    continue;
      if (filterMegaOnly && pokemon.forme !== "mega") continue;
      if (t1 && !details.types.includes(t1)) continue;
      if (t2 && !details.types.includes(t2)) continue;
      if (t1 && t2 && details.types.length < 2) continue;

      let statMatch = true;
      for (const [sk, f] of Object.entries(statFilters)) {
        const rv = details.stats[sk] || 0;
        if (f.op === ">" && !(rv > f.val)) statMatch = false;
        if (f.op === "<" && !(rv < f.val)) statMatch = false;
        if (f.op === "=" && !(rv === f.val)) statMatch = false;
      }
      if (!statMatch) continue;

      let relMatch = true;
      for (const f of relationFilters) {
        const mult = getMultiplier(f.attackingType, details.types);
        if (f.wanted === "immunise" && mult !== 0)          relMatch = false;
        if (f.wanted === "resiste"  && (mult === 0 || mult >= 1)) relMatch = false;
        if (f.wanted === "neutre"   && mult > 1)             relMatch = false;
        if (f.wanted === "faible"   && mult <= 1)            relMatch = false;
      }
      if (!relMatch) continue;

      matched.push({ ...pokemon, details });
    } catch(err) {
      continue;
    }
  }

  resultsGrid.innerHTML = "";
  if (matched.length === 0) {
    resultsGrid.innerHTML = '<p style="color:white;font-weight:bold;">❌ Aucun Pokémon ne correspond à ces critères.</p>';
    if (withScroll) setTimeout(function() {
      document.getElementById("results-anchor").scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100);
    return;
  }

  matched.forEach(function(p) {
    const card = document.createElement("div");
    card.className = "pokemon-card";
    card.style.cssText = "background-color:#333;border:1px solid #444;color:white;padding:12px;border-radius:8px;width:160px;min-height:230px;text-align:center;position:relative;box-shadow:0 4px 6px rgba(0,0,0,.3);display:flex;flex-direction:column;justify-content:space-between;align-items:center;";

    const typesHtml = p.details.types.map(function(t) {
      return '<span class="type-badge type-' + (TYPE_CSS[t] || t) + '" style="font-size:10px;padding:2px 5px;margin:2px;display:inline-block;">' + t + '</span>';
    }).join("");

    card.innerHTML =
      '<img src="' + p.details.sprite + '" alt="' + p.nomFr + '" style="width:90px;height:90px;object-fit:contain;margin-bottom:5px;" onerror="this.src=\'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/' + p.id + '.png\'">' +
      '<div style="font-weight:bold;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-bottom:4px;" title="' + p.nomFr + '">' + p.nomFr + '</div>' +
      '<div style="margin-bottom:8px;">' + getBadgeHtml(p.forme) + '</div>' +
      '<div style="margin-bottom:10px;">' + typesHtml + '</div>' +
      '<button class="add-from-advanced" style="background-color:#4CAF50;color:white;border:none;border-radius:4px;padding:6px 12px;font-weight:bold;cursor:pointer;width:100%;font-size:12px;">+ Ajouter</button>';

    card.querySelector(".add-from-advanced").addEventListener("click", async function() {
      await addToTeam(p);
      const zoneSlots = document.getElementById("team-slots");
      if (zoneSlots) {
        zoneSlots.scrollIntoView({ behavior: "smooth", block: "start" });
        zoneSlots.style.transition = "transform 0.2s ease-in-out";
        zoneSlots.style.transform  = "scale(1.01)";
        setTimeout(function() { zoneSlots.style.transform = "scale(1)"; }, 200);
      }
    });

    resultsGrid.appendChild(card);
  });

  // Ancrage automatique vers les résultats (uniquement si demandé = clic bouton)
  if (withScroll) setTimeout(function() {
    document.getElementById("results-anchor").scrollIntoView({ behavior: "smooth", block: "start" });
  }, 150);
}

function initResetAdvanced() {
  const btnReset     = document.getElementById("btn-reset-advanced");
  const zoneAvancee  = document.getElementById("advanced-search-zone");
  const resultsContainer = document.getElementById("advanced-results-container");
  if (!btnReset || !zoneAvancee) return;
  btnReset.addEventListener("click", function() {
    const zoneSlots = document.getElementById("team-slots");
    if (zoneSlots) zoneSlots.scrollIntoView({ behavior: "smooth", block: "start" });
    zoneAvancee.classList.add("hidden");
    if (resultsContainer) resultsContainer.classList.add("hidden");
  });
}

function initClearAdvancedButton() {
  const btnClear = document.getElementById("btn-clear-advanced");
  const resultsContainer = document.getElementById("advanced-results-container");
  if (!btnClear) return;
  btnClear.addEventListener("click", function() {
    document.querySelectorAll("#advanced-search-zone input[type='number']").forEach(function(input) { input.value = ""; });
    document.querySelectorAll("#advanced-search-zone select").forEach(function(select) { select.selectedIndex = 0; });
    const megaCheck = document.getElementById("filter-mega-only");
    if (megaCheck) megaCheck.checked = false;
    gererDesactivationTypes();
    if (resultsContainer) resultsContainer.classList.add("hidden");
    showMessage("🔄 Filtres réinitialisés !", "info");
  });
}

function initAdvancedSearchButton() {
  const btnSearch = document.getElementById("btn-search-advanced");
  if (btnSearch) btnSearch.addEventListener("click", function() { executerRechercheAvancee(true); });
}

function initAutoSearchOnStats() {
  document.querySelectorAll(".stats-group input[type='number'], .stats-group select").forEach(function(el) {
    el.addEventListener("change", executerRechercheAvancee);
  });
}

function initAutoSearchOnTypesAndRelations() {
  const s1 = document.getElementById("filter-type1");
  const s2 = document.getElementById("filter-type2");
  const st = document.getElementById("filter-talent");
  const sm = document.getElementById("filter-move");
  const mega = document.getElementById("filter-mega-only");
  if (s1) s1.addEventListener("change", function() { gererDesactivationTypes(); executerRechercheAvancee(); });
  if (s2) s2.addEventListener("change", function() { gererDesactivationTypes(); executerRechercheAvancee(); });
  if (st) st.addEventListener("change", executerRechercheAvancee);
  if (sm) sm.addEventListener("change", executerRechercheAvancee);
  if (mega) mega.addEventListener("change", executerRechercheAvancee);
  document.querySelectorAll(".filter-relation").forEach(function(select) {
    select.addEventListener("change", executerRechercheAvancee);
  });
}

// ============================================================
// 12. DÉMARRAGE GLOBAL
// ============================================================
window.addEventListener("DOMContentLoaded", function() {

  // Chargement depuis localStorage
  appliquerChargementEquipe();
  rafraichirTousLesSlots();
  actualiserCompteurEquipe();

  // Recherche rapide
  initSearch();

  // Recherche avancée visible par défaut
  const zoneAvancee = document.getElementById("advanced-search-zone");
  if (zoneAvancee) zoneAvancee.classList.remove("hidden");

  genererFiltresAvances();
  gererDesactivationTypes();
  initResetAdvanced();
  initClearAdvancedButton();
  initAdvancedSearchButton();
  initAutoSearchOnStats();
  initAutoSearchOnTypesAndRelations();

  // Bouton fermeture du builder panel
  const closeBtn = document.getElementById("builder-close-btn");
  if (closeBtn) {
    closeBtn.addEventListener("click", function() {
      selectedSlot = null;
      rafraichirTousLesSlots();
      const panel = document.getElementById("builder-panel");
      if (panel) panel.classList.add("hidden");
    });
  }
});
