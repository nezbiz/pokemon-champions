// team.js – Mon Équipe : résumé complet + édition + slots vides interactifs
// Dépendances : pokemon-list.js, ability-translations.js, move-translations.js

var currentTeam        = [null, null, null, null, null, null];
var currentBuilderData = [];
var SLOT_DETAILS       = {};   // slotIndex -> { stats, moves, abilities }

const POKEMON_DATA_CACHE = {};
const MOVE_TYPE_CACHE    = {};

// ── Natures ──────────────────────────────────────────────────
const NATURES = [
  { fr:"Hardi",    plus:null,       minus:null },
  { fr:"Solo",     plus:"Att",      minus:"Def" },
  { fr:"Brave",    plus:"Att",      minus:"Vit" },
  { fr:"Rigide",   plus:"Att",      minus:"Att Spé" },
  { fr:"Mauvais",  plus:"Att",      minus:"Def Spé" },
  { fr:"Assuré",   plus:"Def",      minus:"Att" },
  { fr:"Docile",   plus:null,       minus:null },
  { fr:"Relax",    plus:"Def",      minus:"Vit" },
  { fr:"Malin",    plus:"Def",      minus:"Att Spé" },
  { fr:"Lâche",    plus:"Def",      minus:"Def Spé" },
  { fr:"Timide",   plus:"Vit",      minus:"Att" },
  { fr:"Pressé",   plus:"Vit",      minus:"Def" },
  { fr:"Sérieux",  plus:null,       minus:null },
  { fr:"Jovial",   plus:"Vit",      minus:"Att Spé" },
  { fr:"Naïf",     plus:"Vit",      minus:"Def Spé" },
  { fr:"Modeste",  plus:"Att Spé",  minus:"Att" },
  { fr:"Doux",     plus:"Att Spé",  minus:"Def" },
  { fr:"Discret",  plus:"Att Spé",  minus:"Vit" },
  { fr:"Pudique",  plus:null,       minus:null },
  { fr:"Foufou",   plus:"Att Spé",  minus:"Def Spé" },
  { fr:"Calme",    plus:"Def Spé",  minus:"Att" },
  { fr:"Gentil",   plus:"Def Spé",  minus:"Def" },
  { fr:"Malpoli",  plus:"Def Spé",  minus:"Vit" },
  { fr:"Prudent",  plus:"Def Spé",  minus:"Att Spé" },
  { fr:"Bizarre",  plus:null,       minus:null },
];

const NATURE_LABEL_TO_KEY = {
  "Att":"atk","Def":"def","Att Spé":"spatk","Def Spé":"spdef","Vit":"vit"
};

const TYPE_CSS = {
  "Normal":"Normal","Feu":"Feu","Eau":"Eau","Plante":"Plante",
  "Électrik":"Electrik","Glace":"Glace","Combat":"Combat","Poison":"Poison",
  "Sol":"Sol","Vol":"Vol","Psy":"Psy","Insecte":"Insecte","Roche":"Roche",
  "Spectre":"Spectre","Dragon":"Dragon","Ténèbres":"Tenebres","Acier":"Acier","Fée":"Fee"
};

const STAT_BAR_COLORS = {
  hp:"#A7DB8D", atk:"#FAE078", def:"#F5AC78",
  spatk:"#8ddde5", spdef:"#8da4f5", vit:"#c982f1"
};

const ITEM_SLUGS = {
  // ── Baies – Soin ──────────────────────────────────────────────
  "Baie Willia":"aspear-berry","Baie Ceriz":"cheri-berry","Baie Maron":"chesto-berry",
  "Baie Mepo":"leppa-berry","Baie Prine":"lum-berry","Baie Oran":"oran-berry",
  "Baie Pecha":"pecha-berry","Baie Kika":"persim-berry","Baie Fraive":"rawst-berry",
  "Baie Sitrus":"sitrus-berry",
  // ── Baies – Résistance ────────────────────────────────────────
  "Baie Babiri":"babiri-berry","Baie Charti":"charti-berry","Baie Zalis":"chilan-berry",
  "Baie Pomroz":"chople-berry","Baie Cobaba":"coba-berry","Baie Lampou":"colbur-berry",
  "Baie Fraigo":"haban-berry","Baie Sedra":"kasib-berry","Baie Kebia":"kebia-berry",
  "Baie Chocco":"occa-berry","Baie Pocpoc":"passho-berry","Baie Yapap":"payapa-berry",
  "Baie Ratam":"rindo-berry","Baie Selro":"roseli-berry","Baie Jouca":"shuca-berry",
  "Baie Panga":"tanga-berry","Baie Parma":"wacan-berry","Baie Nanone":"yache-berry",
  // ── Objets tenus – Premium ───────────────────────────────────
  "Balle Lumiere":"light-ball","Herbe Mental":"mental-herb","Lentilscope":"scope-lens",
  // ── Objets tenus – Soin/Regen ────────────────────────────────
  "Grelot Coque":"shell-bell",
  // ── Objets tenus – Starter ───────────────────────────────────
  "Poudre Claire":"bright-powder","Mouchoir Choix":"choice-scarf","Bandeau":"focus-band",
  "Ceinture Force":"focus-sash","Roche Royale":"kings-rock","Restes":"leftovers",
  "Vive Griffe":"quick-claw","Herbe Blanche":"white-herb",
  // ── Objets tenus – Boost de type ─────────────────────────────
  "Ceinture Noire":"black-belt","Lunettes Noires":"black-glasses","Charbon":"charcoal",
  "Croc Dragon":"dragon-fang","Plume Enchantee":"fairy-feather","Pierre Dure":"hard-stone",
  "Aimant":"magnet","Peau Metal":"metal-coat","Graine Miracle":"miracle-seed",
  "Eau Mystique":"mystic-water","Glace Eternelle":"never-melt-ice","Pic Venin":"poison-barb",
  "Bec Pointu":"sharp-beak","Mouchoir Soie":"silk-scarf","Poudre Argentee":"silver-powder",
  "Sable Doux":"soft-sand","Rune Sort":"spell-tag","Cuillere Tordue":"twisted-spoon",
  // ── Objet rare ───────────────────────────────────────────────
  "Omni-Anneau":"omni-ring",
  // ── Méga-Gemmes ──────────────────────────────────────────────
  "Absolite":"absolite","Airmurite":"skarmorite","Alakazamite":"alakazite",
  "Aligatueurite":"feraligite","Altarite":"altarianite","Amphinolite":"greninjite",
  "Baggaïdite":"baggaidite","Blindépiquite":"chesnaughtite","Blizzarite":"abomasnowite",
  "Branettite":"banettite","Braségalite":"blazikenite","Brutalibrite":"hawluchanite",
  "Brutapodite":"brutapodite","Caméruptite":"cameruptite","Carchacrokite":"garchompite",
  "Charminite":"medichamite","Cizayoxite":"scizorite","Crabominablite":"crabominite",
  "Dardargnite":"beedrillite","Dracolossite":"dragoninite","Draïeulite":"drampanite",
  "Dracaufite X":"charizardite-x","Dracaufite Y":"charizardite-y",
  "Démolossite":"houndoominite","Ectoplasmite":"gengarite","Empiflorite":"victreebelite",
  "Éokite":"chimechite","Étouraptorite":"etouraptorite","Élecsprintite":"manectite",
  "Flagadossite":"slowbronite","Floettite":"floettite","Floréclatite":"glimmoranite",
  "Florizarrite":"venusaurite","Galekingite":"galekingite","Gallamite":"galladite",
  "Gardevoirite":"gardevoirite","Golgopathite":"golgopathite","Golemastokite":"golurkite",
  "Goupelinite":"delphoxite","Hexadronite":"hexadronite","Jungkite":"sceptilite",
  "Kangourexite":"kangaskhanite","Kravarekite":"kravarekite","Laggronite":"swampertite",
  "Léviatorite":"gyaradosite","Lockpinite":"lopunnite","Lucarite":"lucarionite",
  "Lugulabrite":"chandelurite","Méganiumite":"meganiumite","Métalossite":"metagrossite",
  "Mélodelfite":"clefablite","Mistigrixite":"meowsticite","Minotaupite":"excadrite",
  "Momartikite":"froslassite","Mysdibulite":"mawilite","Nanméouïte":"audinite",
  "Néméliosite":"nemelosite","Ohmassacrite":"ohmassacrite","Oniglalite":"glalitite",
  "Pharampite":"ampharosite","Ptéraïte":"aerodactylite","Raichuïte X":"raichuite-x",
  "Raichuïte Y":"raichuite-y","Roitiflamite":"emboarite","Roucarnagite":"pidgeotite",
  "Scarabruite":"pinsirite","Scarhinoïte":"heracronite","Scovilainite":"scovillainite",
  "Sépiatrocite":"sepiatrocite","Sharpedite":"sharpedonite","Starossite":"starminite",
  "Steelixite":"steelixite","Ténéfixite":"sablenite","Tortankite":"blastoisinite",
  "Tyranocivite":"tyranitarite",
};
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
// Ensemble des noms FR de méga-gemmes (exclus du menu déroulant normal)
var MEGA_STONE_NAMES = new Set(Object.values(MEGA_STONE_MAP));
var ITEM_NAMES_SORTED = Object.keys(ITEM_SLUGS)
  .filter(function(k){ return !MEGA_STONE_NAMES.has(k); })
  .sort(function(a,b){ return a.localeCompare(b,"fr",{sensitivity:"base"}); });

const STATS_DEF = [
  {key:"hp",    label:"PV",      isHP:true,  max:300},
  {key:"atk",   label:"Att",     isHP:false, max:220},
  {key:"def",   label:"Déf",     isHP:false, max:220},
  {key:"spatk", label:"Att Spé", isHP:false, max:220},
  {key:"spdef", label:"Déf Spé", isHP:false, max:220},
  {key:"vit",   label:"Vit",     isHP:false, max:220},
];

// ── Utilitaires ──────────────────────────────────────────────
function getNature(name) {
  return NATURES.find(function(n){return n.fr===name;}) || {fr:name||"",plus:null,minus:null};
}
function getNatureMult(natureName, statKey) {
  var n = getNature(natureName);
  if (!n||!n.plus) return 1.0;
  if (NATURE_LABEL_TO_KEY[n.plus]  === statKey) return 1.1;
  if (NATURE_LABEL_TO_KEY[n.minus] === statKey) return 0.9;
  return 1.0;
}
function calcStat(base, ev, isHP, mult) {
  var iv=31, level=50, evF=Math.floor(ev/4);
  if (isHP) return Math.floor((2*base+iv+evF)*level/100)+level+10;
  return Math.floor((Math.floor((2*base+iv+evF)*level/100)+5)*mult);
}
function getBadgeHtml(forme) {
  if (forme==="mega")     return '<span class="badge-mega">MÉGA</span>';
  if (forme==="regional") return '<span class="badge-regional">RÉGIONALE</span>';
  if (forme==="special")  return '<span class="badge-special">SPÉCIALE</span>';
  return "";
}
function getNatureEffectHtml(natureName) {
  var n = getNature(natureName);
  if (!n||!n.plus) return '<span class="tc-neutral">neutre</span>';
  return '<span class="stat-up">+'+n.plus+'</span> <span class="stat-down">−'+n.minus+'</span>';
}

// ── API ───────────────────────────────────────────────────────
async function fetchDetails(slug) {
  if (POKEMON_DATA_CACHE[slug]) return POKEMON_DATA_CACHE[slug];
  var res = await fetch("https://pokeapi.co/api/v2/pokemon/"+slug);
  if (!res.ok) throw new Error("API error");
  var data = await res.json();

  // Sprite (official artwork > front_default)
  var sprite = "";
  if (data.sprites && data.sprites.other && data.sprites.other["official-artwork"])
    sprite = data.sprites.other["official-artwork"].front_default || "";
  if (!sprite && data.sprites) sprite = data.sprites.front_default || "";

  // Types en français (même logique qu'index.js)
  var typesFr = data.types.map(function(t){ return translateType(t.type.name); });

  var statMap = {hp:"hp",attack:"atk",defense:"def",
    "special-attack":"spatk","special-defense":"spdef",speed:"vit"};
  var stats = {};
  data.stats.forEach(function(s){ if(statMap[s.stat.name]) stats[statMap[s.stat.name]]=s.base_stat; });
  var moves = data.moves
    .map(function(m){return m.move.name;})
    .filter(function(s){return typeof CHAMPIONS_MOVES!=="undefined"?CHAMPIONS_MOVES.has(s):true;})
    .sort(function(a,b){
      var fA=typeof translateMove==="function"?translateMove(a):a;
      var fB=typeof translateMove==="function"?translateMove(b):b;
      return fA.localeCompare(fB,"fr",{sensitivity:"base"});
    });
  var abilities = data.abilities.map(function(a){return a.ability.name;});
  POKEMON_DATA_CACHE[slug] = {stats:stats, moves:moves, abilities:abilities, sprite:sprite, typesFr:typesFr};
  return POKEMON_DATA_CACHE[slug];
}
async function fetchMoveType(slug) {
  if (!slug) return null;
  if (MOVE_TYPE_CACHE[slug]!==undefined) return MOVE_TYPE_CACHE[slug];
  try {
    var res = await fetch("https://pokeapi.co/api/v2/move/"+slug);
    if (!res.ok){MOVE_TYPE_CACHE[slug]=null;return null;}
    var data = await res.json();
    var typeFr = data.type?translateType(data.type.name):null;
    MOVE_TYPE_CACHE[slug]=typeFr; return typeFr;
  } catch(e){MOVE_TYPE_CACHE[slug]=null;return null;}
}

// ── Sauvegarde ────────────────────────────────────────────────
function saveTeamData() {
  try{localStorage.setItem("pokemon_champions_team",JSON.stringify(currentTeam));}catch(e){}
}
function saveBuildData() {
  try{localStorage.setItem("pkm_builder_data",JSON.stringify(currentBuilderData));}catch(e){}
}

// ── Stats HTML (réutilisable, ex: rechargement à la nature) ──
function buildStatsHtml(bs, bd) {
  var nat=getNature(bd.nature||"");
  var plusKey =nat.plus ?NATURE_LABEL_TO_KEY[nat.plus] :null;
  var minusKey=nat.minus?NATURE_LABEL_TO_KEY[nat.minus]:null;
  var evs=bd.evs||{hp:0,atk:0,def:0,spatk:0,spdef:0,vit:0};
  return STATS_DEF.map(function(sd){
    var mult=sd.isHP?1.0:getNatureMult(bd.nature,sd.key);
    var calc=calcStat(bs[sd.key]||0,evs[sd.key]||0,sd.isHP,mult);
    var pct =Math.min(100,Math.round((calc/sd.max)*100));
    var isUp=sd.key===plusKey, isDn=sd.key===minusKey;
    var lbl =sd.label+(isUp?" ▲":isDn?" ▼":"");
    var cls =isUp?"stat-up":isDn?"stat-down":"";
    return(
      '<div class="tc-stat-row">'+
        '<span class="tc-stat-label '+cls+'">'+lbl+'</span>'+
        '<span class="tc-stat-base">'+(bs[sd.key]||"–")+'</span>'+
        '<div class="tc-stat-bar-wrap"><div class="tc-stat-bar-fill" style="width:'+pct+'%;background:'+STAT_BAR_COLORS[sd.key]+'"></div></div>'+
        '<span class="tc-stat-calc '+cls+'">'+calc+'</span>'+
      '</div>'
    );
  }).join("");
}

// ── Mise à jour image objet (display:none quand absente → ne prend pas de place) ──
function updateItemImage(slotIndex, itemName) {
  var img=document.getElementById("tc-item-img-"+slotIndex);
  if (!img) return;
  var slug=itemName&&ITEM_SLUGS[itemName];
  if (slug) {
    img.src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/"+slug+".png";
    img.style.display="";
  } else {
    img.src=""; img.style.display="none";
  }
}

// ── HTML de la carte (selects vides, remplis après) ──────────
function buildCardHtml(slotIndex, pokemon, bd) {
  var typesHtml=(pokemon.types||[]).map(function(t){
    return '<span class="type-badge type-'+(TYPE_CSS[t]||t)+'">'+t+'</span>';
  }).join(" ");
  var evs=bd.evs||{hp:0,atk:0,def:0,spatk:0,spdef:0,vit:0};
  var totalEV=Object.values(evs).reduce(function(a,b){return a+b;},0);
  var movesHtml="";
  for(var mi=0;mi<4;mi++){
    movesHtml+=
      '<div class="tc-move-row">'+
        '<span class="type-badge tc-mtype" id="mtype-'+slotIndex+'-'+mi+'"></span>'+
        '<select class="tc-move-sel" id="tc-move-sel-'+slotIndex+'-'+mi+'"></select>'+
      '</div>';
  }
  return(
    '<button class="tc-remove-btn" onclick="removePokemon('+slotIndex+')">×</button>'+
    '<div class="tc-card-header">'+
      '<div class="tc-identity">'+
        '<img class="tc-sprite" src="'+pokemon.sprite+'" alt="'+pokemon.nomFr+'">'+
        '<div class="tc-identity-text">'+
          '<div class="tc-name">'+pokemon.nomFr+'</div>'+
          (getBadgeHtml(pokemon.forme) ? '<div class="tc-badge-row">'+getBadgeHtml(pokemon.forme)+'</div>' : '')+
          '<div class="tc-types">'+typesHtml+'</div>'+
          '<div class="tc-level">Niv. <strong>50</strong></div>'+
        '</div>'+
      '</div>'+
      '<div class="tc-details">'+
        '<div class="tc-detail-row">'+
          '<span class="tc-detail-label">Objet</span>'+
          '<span class="tc-detail-value tc-item-row">'+
            '<select id="tc-item-sel-'+slotIndex+'" class="tc-detail-sel"></select>'+
            '<img class="tc-item-img" id="tc-item-img-'+slotIndex+'" onerror="this.style.display=\'none\'" style="display:none">'+
          '</span>'+
        '</div>'+
        '<div class="tc-detail-row">'+
          '<span class="tc-detail-label">Talent</span>'+
          '<span class="tc-detail-value">'+
            '<select id="tc-ability-sel-'+slotIndex+'" class="tc-detail-sel"></select>'+
          '</span>'+
        '</div>'+
        '<div class="tc-detail-row">'+
          '<span class="tc-detail-label">Nature</span>'+
          '<span class="tc-detail-value tc-nature-row">'+
            '<select id="tc-nature-sel-'+slotIndex+'" class="tc-detail-sel"></select>'+
            '<span id="tc-nature-eff-'+slotIndex+'" class="tc-nature-eff">'+getNatureEffectHtml(bd.nature)+'</span>'+
          '</span>'+
        '</div>'+
        '<div class="tc-detail-row">'+
          '<span class="tc-detail-label">EV total</span>'+
          '<span class="tc-detail-value'+(totalEV>508?" stat-down":"")+'">'+totalEV+' / 508</span>'+
        '</div>'+
      '</div>'+
    '</div>'+
    '<div class="tc-card-body">'+
      '<div class="tc-moves-col">'+
        '<div class="tc-section-title">⚔️ Attaques</div>'+
        '<div class="tc-moves-list">'+movesHtml+'</div>'+
      '</div>'+
      '<div class="tc-stats-col">'+
        '<div class="tc-section-title">📊 Statistiques</div>'+
        '<div class="tc-stats-list"></div>'+
      '</div>'+
    '</div>'
  );
}

// ── Remplissage des selects ───────────────────────────────────
function populateItemSelect(slotIndex, bd) {
  var sel=document.getElementById("tc-item-sel-"+slotIndex);
  if (!sel) return;
  sel.innerHTML="";
  var pokemon=currentTeam[slotIndex];
  var stone=pokemon&&pokemon.forme==="mega"?(MEGA_STONE_MAP[pokemon.slug]||null):null;
  if (stone) {
    // Méga-Gemme forcée : select verrouillé avec la seule option possible
    var opt=document.createElement("option"); opt.value=stone; opt.textContent=stone;
    sel.appendChild(opt);
    sel.disabled=true;
    sel.title="Méga-Gemme attribuée automatiquement";
    bd.item=stone;
    saveBuildData();
  } else {
    sel.disabled=false;
    sel.title="";
    var o=document.createElement("option"); o.value=""; o.textContent="— Aucun —";
    sel.appendChild(o);
    if (bd.item && !ITEM_SLUGS[bd.item]) {
      var oX=document.createElement("option"); oX.value=bd.item; oX.textContent=bd.item; oX.selected=true;
      sel.appendChild(oX);
    }
    ITEM_NAMES_SORTED.forEach(function(name){
      var opt=document.createElement("option");
      opt.value=name; opt.textContent=name;
      if (bd.item===name) opt.selected=true;
      sel.appendChild(opt);
    });
    sel.onchange=function(){ bd.item=this.value; saveBuildData(); updateItemImage(slotIndex,this.value); };
  }
  updateItemImage(slotIndex, stone||bd.item);
}

function populateAbilitySelect(slotIndex, bd, abilities) {
  var sel=document.getElementById("tc-ability-sel-"+slotIndex);
  if (!sel) return;

  // Pas d'option vide — même comportement que le Builder
  // Ajouter le talent courant s'il n'est plus dans la liste (ex: changement de pokémon)
  if (bd.ability && abilities.indexOf(bd.ability)===-1) {
    var oX=document.createElement("option"); oX.value=bd.ability;
    oX.textContent=typeof translateAbility==="function"?translateAbility(bd.ability):bd.ability;
    sel.appendChild(oX);
  }
  abilities.forEach(function(slug){
    var opt=document.createElement("option");
    opt.value=slug;
    opt.textContent=typeof translateAbility==="function"?translateAbility(slug):slug;
    sel.appendChild(opt);
  });

  // Toujours pré-sélectionner le premier talent si aucun n'est configuré
  if (!bd.ability && abilities.length>0) {
    bd.ability=abilities[0];
    saveBuildData();
  }
  if (abilities.length>0) {
    sel.value=bd.ability||abilities[0];
  }

  sel.onchange=function(){ bd.ability=this.value; saveBuildData(); };
}

function populateNatureSelect(slotIndex, bd) {
  var sel=document.getElementById("tc-nature-sel-"+slotIndex);
  if (!sel) return;
  var o=document.createElement("option"); o.value=""; o.textContent="— Aucune —";
  sel.appendChild(o);
  NATURES.forEach(function(n){
    var opt=document.createElement("option");
    opt.value=n.fr;
    opt.textContent=n.fr+(n.plus?" (+"+n.plus+" / −"+n.minus+")":" (neutre)");
    if (bd.nature===n.fr) opt.selected=true;
    sel.appendChild(opt);
  });
  sel.onchange=function(){
    bd.nature=this.value; saveBuildData();
    var effEl=document.getElementById("tc-nature-eff-"+slotIndex);
    if (effEl) effEl.innerHTML=getNatureEffectHtml(bd.nature);
    var det=SLOT_DETAILS[slotIndex];
    if (det){ var card=document.getElementById("tc-card-"+slotIndex);
      var sl2=card&&card.querySelector(".tc-stats-list");
      if (sl2) sl2.innerHTML=buildStatsHtml(det.stats,bd); }
  };
}

function populateMoveSelects(slotIndex, bd, availableMoves) {
  for (var i=0;i<4;i++) {
    (function(moveIdx){
      var sel=document.getElementById("tc-move-sel-"+slotIndex+"-"+moveIdx);
      if (!sel) return;
      var o=document.createElement("option"); o.value=""; o.textContent="— Aucune —";
      sel.appendChild(o);
      availableMoves.forEach(function(slug){
        var opt=document.createElement("option");
        opt.value=slug;
        opt.textContent=typeof translateMove==="function"?translateMove(slug):slug;
        if (bd.moves[moveIdx]===slug) opt.selected=true;
        sel.appendChild(opt);
      });
      sel.onchange=async function(){
        bd.moves[moveIdx]=this.value; saveBuildData();
        refreshMoveConstraints(slotIndex,bd);
        await updateMoveBadge(slotIndex,moveIdx,this.value);
      };
      if (bd.moves[moveIdx]) updateMoveBadge(slotIndex,moveIdx,bd.moves[moveIdx]);
    })(i);
  }
}

function refreshMoveConstraints(slotIndex, bd) {
  var chosen=(bd.moves||[]).filter(function(m){return m!=="";});
  for (var i=0;i<4;i++){
    var sel=document.getElementById("tc-move-sel-"+slotIndex+"-"+i);
    if (!sel) continue;
    var own=bd.moves[i];
    Array.from(sel.options).forEach(function(opt){
      if (opt.value===""){opt.disabled=false;return;}
      var taken=chosen.indexOf(opt.value)!==-1&&opt.value!==own;
      opt.disabled=taken; opt.style.color=taken?"#555":"";
    });
  }
}

async function updateMoveBadge(slotIndex, moveIdx, slug) {
  var badge=document.getElementById("mtype-"+slotIndex+"-"+moveIdx);
  if (!badge) return;
  if (!slug){badge.textContent="";badge.className="type-badge tc-mtype";return;}
  var typeFr=await fetchMoveType(slug);
  if (typeFr){
    badge.textContent=typeFr;
    badge.className="type-badge tc-mtype tc-mtype-vis type-"+(TYPE_CSS[typeFr]||typeFr);
  } else {badge.textContent="";badge.className="type-badge tc-mtype";}
}

// ── Rendu complet d'une carte ─────────────────────────────────
async function fillCard(slotIndex, pokemon, bd, card) {
  var details;
  try { details=await fetchDetails(pokemon.slug); }
  catch(e){ card.innerHTML='<div class="tc-error">❌ Impossible de charger '+pokemon.nomFr+'</div>'; return; }
  SLOT_DETAILS[slotIndex]=details;
  card.innerHTML=buildCardHtml(slotIndex,pokemon,bd);
  populateItemSelect(slotIndex,bd);
  populateAbilitySelect(slotIndex,bd,details.abilities);
  populateNatureSelect(slotIndex,bd);
  populateMoveSelects(slotIndex,bd,details.moves);
  var sl=card.querySelector(".tc-stats-list");
  if (sl) sl.innerHTML=buildStatsHtml(details.stats,bd);
  refreshMoveConstraints(slotIndex,bd);
}

// ── Slot vide ─────────────────────────────────────────────────
function buildEmptySlotHtml(slotIndex) {
  return(
    '<div class="tc-empty-body" id="tc-empty-body-'+slotIndex+'">'+
      '<div class="tc-empty-plus">+</div>'+
      '<div class="tc-empty-label">Ajouter un Pokémon</div>'+
    '</div>'+
    '<div class="tc-empty-search" id="tc-search-'+slotIndex+'" style="display:none">'+
      '<input type="text" class="tc-search-input" id="tc-search-input-'+slotIndex+'" placeholder="🔍 Rechercher un Pokémon...">'+
      '<div class="tc-search-results" id="tc-search-results-'+slotIndex+'"></div>'+
    '</div>'
  );
}

function setupEmptySlotHandlers(slotIndex) {
  var body=document.getElementById("tc-empty-body-"+slotIndex);
  if (body) body.addEventListener("click",function(e){
    e.stopPropagation(); openSlotSearch(slotIndex);
  });
  var input=document.getElementById("tc-search-input-"+slotIndex);
  if (input){
    input.addEventListener("click",function(e){e.stopPropagation();});
    input.addEventListener("input",function(){doSlotSearch(slotIndex,this.value);});
  }
  var res=document.getElementById("tc-search-results-"+slotIndex);
  if (res) res.addEventListener("click",function(e){e.stopPropagation();});
}

function openSlotSearch(slotIndex) {
  var div=document.getElementById("tc-search-"+slotIndex);
  if (!div) return;
  div.style.display="block";
  var inp=document.getElementById("tc-search-input-"+slotIndex);
  if (inp){inp.value="";inp.focus();}
  var res=document.getElementById("tc-search-results-"+slotIndex);
  if (res) res.innerHTML="";
}

function doSlotSearch(slotIndex, query) {
  var res=document.getElementById("tc-search-results-"+slotIndex);
  if (!res) return;
  res.innerHTML="";
  function deaccent(s){ return s.normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase(); }
  query=deaccent((query||"").trim());
  if (query.length<2) return;
  var list=typeof POKEMON_LIST!=="undefined"?POKEMON_LIST:[];
  var matches=list.filter(function(p){
    return p.nomFr&&deaccent(p.nomFr).indexOf(query)!==-1;
  }).slice(0,50);
  matches.forEach(function(pokemon){
    var item=document.createElement("div");
    item.className="tc-search-item";
    item.style.cursor="pointer";
    // Mini sprite via numéro ; onerror masque si invalide
    var thumbSrc="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/"+pokemon.id+".png";
    item.innerHTML=
      '<img src="'+thumbSrc+'" width="28" height="28" style="object-fit:contain;flex-shrink:0" onerror="this.style.display=\'none\'">'+
      '<span>'+pokemon.nomFr+'</span>'+
      '<button class="tc-search-add-btn" tabindex="-1">+</button>';
    // Toute la ligne est cliquable
    item.addEventListener("click",function(e){
      e.stopPropagation(); addPokemonToSlot(slotIndex,pokemon);
    });
    res.appendChild(item);
  });
}

// Ferme toutes les recherches ouvertes au clic en dehors
document.addEventListener("click",function(){
  for(var i=0;i<6;i++){
    var s=document.getElementById("tc-search-"+i);
    if (s) s.style.display="none";
  }
});

// ── Supprimer / Ajouter un Pokémon ───────────────────────────
function removePokemon(slotIndex) {
  currentTeam[slotIndex]=null;
  saveTeamData();   // localStorage mis à jour — index.js + coverage.js verront le changement
  var card=document.getElementById("tc-card-"+slotIndex);
  if (!card) return;
  card.className="tc-empty-card";
  card.innerHTML=buildEmptySlotHtml(slotIndex);
  setupEmptySlotHandlers(slotIndex);
  equalizeIdentityWidths();
}

function tcToast(msg, type) {
  var d=document.createElement("div");
  d.className="tc-toast tc-toast-"+(type||"info");
  d.textContent=msg;
  document.body.appendChild(d);
  setTimeout(function(){if(d.parentNode)d.parentNode.removeChild(d);},3000);
}

async function addPokemonToSlot(slotIndex, pokemon) {
  // ── 1a. Restriction : une seule Méga-Évolution ──
  if (pokemon.forme === "mega") {
    var hasMega=currentTeam.some(function(t,i){return t&&t.forme==="mega"&&i!==slotIndex;});
    if (hasMega){
      tcToast("❌ Il ne peut y avoir qu'une seule Méga-Évolution dans l'équipe !","error");
      return;
    }
  }

  // ── 1b. Vérifier les doublons par id ──
  var duplicate = currentTeam.some(function(slot, i){
    return i !== slotIndex && slot !== null && slot.id === pokemon.id;
  });
  if (duplicate) {
    var res=document.getElementById("tc-search-results-"+slotIndex);
    if (res){
      res.innerHTML='<div style="color:#e66;padding:8px;font-size:12px;text-align:center;">'+
        '❌ '+pokemon.nomFr+' (ou une de ses formes) est déjà dans l\'équipe !'+'</div>';
    }
    return;
  }

  // ── 2. Masquer la recherche et afficher le loader ──
  var searchDiv=document.getElementById("tc-search-"+slotIndex);
  if (searchDiv) searchDiv.style.display="none";
  var card=document.getElementById("tc-card-"+slotIndex);
  if (!card) return;
  card.className="tc-card";
  card.innerHTML='<div class="tc-loading">⏳ Chargement de '+pokemon.nomFr+'…</div>';

  // ── 3. Récupérer sprite + types depuis l'API ──
  var details;
  try { details=await fetchDetails(pokemon.slug); }
  catch(e){ card.innerHTML='<div class="tc-error">❌ Impossible de charger '+pokemon.nomFr+'</div>'; return; }

  // ── 4. Construire l'objet complet (même format qu'index.js) ──
  var fullPokemon={
    id:     pokemon.id,
    slug:   pokemon.slug,
    nomFr:  pokemon.nomFr,
    forme:  pokemon.forme,
    sprite: details.sprite,   // URL official-artwork récupérée de l'API
    types:  details.typesFr   // types en français, attendus par index.js + coverage.js
  };

  // ── 5. Réinitialiser tout pour le nouveau Pokémon ──
  currentBuilderData[slotIndex]={
    moves:  ["","","",""],
    ability:"",
    item:   MEGA_STONE_MAP[pokemon.slug]||"",
    nature: "",
    evs:    {hp:0,atk:0,def:0,spatk:0,spdef:0,vit:0}
  };

  currentTeam[slotIndex]=fullPokemon;
  saveTeamData();
  saveBuildData();

  await fillCard(slotIndex,fullPokemon,currentBuilderData[slotIndex],card);
  equalizeIdentityWidths();
}

// ── Alignement des blocs identité ────────────────────────────
function equalizeIdentityWidths() {
  var ids=Array.from(document.querySelectorAll(".tc-identity"));
  ids.forEach(function(el){el.style.minWidth="";});
  if (ids.length===0) return;
  var maxW=Math.max.apply(null,ids.map(function(el){return el.getBoundingClientRect().width;}));
  ids.forEach(function(el){el.style.minWidth=maxW+"px";});
}

// ── Point d'entrée ────────────────────────────────────────────
async function renderTeam() {
  try {
    var st=localStorage.getItem("pokemon_champions_team");
    var sd=localStorage.getItem("pkm_builder_data");
    if (st){var t=JSON.parse(st);if(Array.isArray(t)&&t.length===6)currentTeam=t;}
    if (sd){var d=JSON.parse(sd);if(Array.isArray(d))currentBuilderData=d;}
  } catch(e){console.error(e);}

  var emptyBD=function(){return{moves:["","","",""],ability:"",item:"",nature:"",evs:{hp:0,atk:0,def:0,spatk:0,spdef:0,vit:0}};};
  while(currentBuilderData.length<6) currentBuilderData.push(emptyBD());

  var grid=document.getElementById("tc-grid");
  if (!grid) return;

  // Toujours afficher 6 slots
  for(var i=0;i<6;i++){
    var card=document.createElement("div");
    card.id="tc-card-"+i;
    if (currentTeam[i]){
      card.className="tc-card";
      card.innerHTML='<div class="tc-loading">⏳ Chargement de '+currentTeam[i].nomFr+'…</div>';
    } else {
      card.className="tc-empty-card";
      card.innerHTML=buildEmptySlotHtml(i);
    }
    grid.appendChild(card);
  }

  // Attacher les handlers des slots vides
  for(var i=0;i<6;i++){
    if (!currentTeam[i]) setupEmptySlotHandlers(i);
  }

  // Remplir les cartes en parallèle
  var tasks=[];
  for(var i=0;i<6;i++){
    if (currentTeam[i]){
      tasks.push(fillCard(i,currentTeam[i],currentBuilderData[i],document.getElementById("tc-card-"+i)));
    }
  }
  await Promise.all(tasks);

  equalizeIdentityWidths();
}

window.addEventListener("DOMContentLoaded", renderTeam);
