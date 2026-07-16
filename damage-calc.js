// ============================================================
// damage-calc.js — Calculateur de Dégâts Pokémon Champions (Niv. 50)
// Dépendances : pokemon-list.js, move-translations.js, ability-translations.js
// ============================================================

// ─── Type Chart (FR → FR) ─────────────────────────────────────
const TYPE_CHART = {
  "Normal":    {"Roche":0.5,"Acier":0.5,"Spectre":0},
  "Feu":       {"Plante":2,"Glace":2,"Insecte":2,"Acier":2,"Feu":0.5,"Eau":0.5,"Roche":0.5,"Dragon":0.5},
  "Eau":       {"Feu":2,"Sol":2,"Roche":2,"Eau":0.5,"Plante":0.5,"Dragon":0.5},
  "Plante":    {"Eau":2,"Sol":2,"Roche":2,"Feu":0.5,"Plante":0.5,"Poison":0.5,"Vol":0.5,"Insecte":0.5,"Dragon":0.5,"Acier":0.5},
  "Électrik":  {"Eau":2,"Vol":2,"Électrik":0.5,"Plante":0.5,"Dragon":0.5,"Sol":0},
  "Glace":     {"Plante":2,"Sol":2,"Vol":2,"Dragon":2,"Feu":0.5,"Eau":0.5,"Glace":0.5,"Acier":0.5},
  "Combat":    {"Normal":2,"Glace":2,"Roche":2,"Ténèbres":2,"Acier":2,"Poison":0.5,"Vol":0.5,"Psy":0.5,"Insecte":0.5,"Fée":0.5,"Spectre":0},
  "Poison":    {"Plante":2,"Fée":2,"Poison":0.5,"Sol":0.5,"Roche":0.5,"Spectre":0.5,"Acier":0},
  "Sol":       {"Feu":2,"Électrik":2,"Poison":2,"Roche":2,"Acier":2,"Plante":0.5,"Insecte":0.5,"Vol":0},
  "Vol":       {"Plante":2,"Combat":2,"Insecte":2,"Électrik":0.5,"Roche":0.5,"Acier":0.5},
  "Psy":       {"Combat":2,"Poison":2,"Psy":0.5,"Acier":0.5,"Ténèbres":0},
  "Insecte":   {"Plante":2,"Psy":2,"Ténèbres":2,"Feu":0.5,"Combat":0.5,"Vol":0.5,"Spectre":0.5,"Acier":0.5,"Fée":0.5},
  "Roche":     {"Feu":2,"Glace":2,"Vol":2,"Insecte":2,"Combat":0.5,"Sol":0.5,"Acier":0.5},
  "Spectre":   {"Spectre":2,"Psy":2,"Ténèbres":0.5,"Normal":0},
  "Dragon":    {"Dragon":2,"Acier":0.5,"Fée":0},
  "Ténèbres":  {"Psy":2,"Spectre":2,"Combat":0.5,"Ténèbres":0.5,"Fée":0.5},
  "Acier":     {"Glace":2,"Roche":2,"Fée":2,"Feu":0.5,"Eau":0.5,"Électrik":0.5,"Acier":0.5},
  "Fée":       {"Combat":2,"Dragon":2,"Ténèbres":2,"Feu":0.5,"Poison":0.5,"Acier":0.5},
};

function getTypeEff(atkType, defTypes) {
  const row = TYPE_CHART[atkType] || {};
  let m = 1;
  for (const dt of defTypes) {
    if (row[dt] === 0) return 0;
    if (row[dt] !== undefined) m *= row[dt];
  }
  return m;
}

// ─── Natures ──────────────────────────────────────────────────
const NATURES = {
  "Solo":    {b:"atk",  r:"def"},
  "Brave":   {b:"atk",  r:"vit"},
  "Rigide":  {b:"atk",  r:"spatk"},
  "Mauvais": {b:"atk",  r:"spdef"},
  "Assuré":  {b:"def",  r:"atk"},
  "Relax":   {b:"def",  r:"vit"},
  "Malin":   {b:"def",  r:"spatk"},
  "Lâche":   {b:"def",  r:"spdef"},
  "Timide":  {b:"vit",  r:"atk"},
  "Pressé":  {b:"vit",  r:"def"},
  "Jovial":  {b:"vit",  r:"spatk"},
  "Naïf":    {b:"vit",  r:"spdef"},
  "Modeste": {b:"spatk",r:"atk"},
  "Doux":    {b:"spatk",r:"def"},
  "Discret": {b:"spatk",r:"vit"},
  "Foufou":  {b:"spatk",r:"spdef"},
  "Calme":   {b:"spdef",r:"atk"},
  "Gentil":  {b:"spdef",r:"def"},
  "Malpoli": {b:"spdef",r:"vit"},
  "Prudent": {b:"spdef",r:"spatk"},
  "Bizarre": null,
  "Docile":  null,
  "Hardi":   null,
  "Pudique": null,
  "Sérieux": null,
};
function getNatMult(nature, stat) {
  const n = NATURES[nature];
  if (!n) return 1;
  return n.b===stat ? 1.1 : n.r===stat ? 0.9 : 1;
}

// ─── Ability effects on damage ────────────────────────────────
const ABILITY_FX = {
  // Attaquant : mult conditionnel
  "blaze":           {side:"atk",mult:1.5,cond:"lowHp",moveType:"Feu"},
  "torrent":         {side:"atk",mult:1.5,cond:"lowHp",moveType:"Eau"},
  "overgrow":        {side:"atk",mult:1.5,cond:"lowHp",moveType:"Plante"},
  "swarm":           {side:"atk",mult:1.5,cond:"lowHp",moveType:"Insecte"},
  "sand-force":      {side:"atk",mult:1.3,cond:"sand",moveTypes:["Roche","Acier","Sol"]},
  // Attaquant : mult direct (conditions complexes pas trackées → toujours actif)
  "adaptability":    {side:"atk",adaptability:true},
  "technician":      {side:"atk",mult:1.5,cond:"lowPow"},
  "sheer-force":     {side:"atk",mult:1.3},
  "tough-claws":     {side:"atk",mult:1.3},
  "strong-jaw":      {side:"atk",mult:1.5},
  "iron-fist":       {side:"atk",mult:1.2},
  "reckless":        {side:"atk",mult:1.2},
  "mega-launcher":   {side:"atk",mult:1.5},
  // Attaquant : boost stat
  "huge-power":      {side:"atk",statBoost:{atk:2}},
  "pure-power":      {side:"atk",statBoost:{atk:2}},
  "hustle":          {side:"atk",statBoost:{atk:1.5}},
  "solar-power":     {side:"atk",statBoost:{spatk:1.5},cond:"sun"},
  "guts":            {side:"atk",statBoost:{atk:1.5},cond:"burn"},
  // Défenseur : réduction
  "multiscale":      {side:"def",mult:0.5,cond:"fullHp"},
  "shadow-shield":   {side:"def",mult:0.5,cond:"fullHp"},
  "thick-fat":       {side:"def",mult:0.5,cond:"thickFat"},
  "filter":          {side:"def",mult:0.75,cond:"superEff"},
  "solid-rock":      {side:"def",mult:0.75,cond:"superEff"},
  "prism-armor":     {side:"def",mult:0.75,cond:"superEff"},
  "fluffy":          {side:"def",mult:0.5,cond:"phys"},
  "fur-coat":        {side:"def",mult:0.5,cond:"phys"},
  "ice-scales":      {side:"def",mult:0.5,cond:"spec"},
  "heatproof":       {side:"def",mult:0.5,cond:"fire"},
  "dry-skin":        {side:"def",mult:1.25,cond:"fire"},
  // Défenseur : immunité
  "water-absorb":    {side:"def",immune:true,cond:"isWater"},
  "volt-absorb":     {side:"def",immune:true,cond:"isElec"},
  "flash-fire":      {side:"def",immune:true,cond:"isFire"},
  "motor-drive":     {side:"def",immune:true,cond:"isElec"},
  "storm-drain":     {side:"def",immune:true,cond:"isWater"},
  "earth-eater":     {side:"def",immune:true,cond:"isGround"},
  "levitate":        {side:"def",immune:true,cond:"isGround"},
  "sap-sipper":      {side:"def",immune:true,cond:"isGrass"},
  "lightning-rod":   {side:"def",immune:true,cond:"isElec"},
  "wonder-guard":    {side:"def",wonderGuard:true},
};

// ─── Item effects on damage ────────────────────────────────────
const ITEM_FX = {
  "Lentilscope":     {statBoost:{spatk:1.5}},
  "Bandeau":         {mult:1.2,cond:"superEff"},
  "Ceinture Noire":  {mult:1.2,moveType:"Combat"},
  "Lunettes Noires": {mult:1.2,moveType:"Ténèbres"},
  "Charbon":         {mult:1.2,moveType:"Feu"},
  "Croc Dragon":     {mult:1.2,moveType:"Dragon"},
  "Plume Enchantee": {mult:1.2,moveType:"Vol"},
  "Bec Pointu":      {mult:1.2,moveType:"Vol"},
  "Pierre Dure":     {mult:1.2,moveType:"Roche"},
  "Aimant":          {mult:1.2,moveType:"Électrik"},
  "Peau Metal":      {mult:1.2,moveType:"Acier"},
  "Graine Miracle":  {mult:1.2,moveType:"Plante"},
  "Eau Mystique":    {mult:1.2,moveType:"Eau"},
  "Glace Eternelle": {mult:1.2,moveType:"Glace"},
  "Pic Venin":       {mult:1.2,moveType:"Poison"},
  "Mouchoir Soie":   {mult:1.2,moveType:"Normal"},
  "Poudre Argentee": {mult:1.2,moveType:"Insecte"},
  "Sable Doux":      {mult:1.2,moveType:"Sol"},
  "Rune Sort":       {mult:1.2,moveType:"Spectre"},
  "Cuillere Tordue": {mult:1.2,moveType:"Psy"},
};

// Tous les objets disponibles dans le jeu (pour le sélecteur)
const ALL_ITEMS = [
  "Baie Willia","Baie Ceriz","Baie Maron","Baie Mepo","Baie Prine",
  "Baie Oran","Baie Pecha","Baie Kika","Baie Fraive","Baie Sitrus",
  "Baie Babiri","Baie Charti","Baie Zalis","Baie Pomroz","Baie Cobaba",
  "Baie Lampou","Baie Fraigo","Baie Sedra","Baie Kebia","Baie Chocco",
  "Baie Pocpoc","Baie Yapap","Baie Ratam","Baie Selro","Baie Jouca",
  "Baie Panga","Baie Parma","Baie Nanone",
  "Aimant","Balle Lumiere","Bandeau","Bec Pointu","Ceinture Force",
  "Ceinture Noire","Charbon","Croc Dragon","Cuillere Tordue",
  "Eau Mystique","Glace Eternelle","Graine Miracle","Grelot Coque",
  "Herbe Blanche","Herbe Mental","Lentilscope","Lunettes Noires",
  "Mouchoir Choix","Mouchoir Soie","Omni-Anneau","Peau Metal",
  "Pic Venin","Pierre Dure","Plume Enchantee","Poudre Argentee",
  "Poudre Claire","Restes","Roche Royale","Rune Sort","Sable Doux",
  "Vive Griffe",
];

const WEATHER_FX = {
  "Ensoleillement":   {"Feu":1.5,"Eau":0.5},
  "Pluie":            {"Eau":1.5,"Feu":0.5},
  "Grêle":            {},
  "Tempête de Sable": {},
};

const TERRAIN_FX = {
  "Terrain Électrique": {"Électrik":1.3},
  "Terrain Herbeux":    {"Plante":1.3},
  "Terrain Psychique":  {"Psy":1.3},
  "Terrain Brumeux":    {"Dragon":0.5},
};

const STAT_KEYS   = ["hp","atk","def","spatk","spdef","vit"];
const STAT_LABELS = {hp:"PV",atk:"Att",def:"Déf",spatk:"Atk Spé",spdef:"Déf Spé",vit:"Vit"};
const STAT_COLORS = {hp:"#A7DB8D",atk:"#FAE078",def:"#F5AC78",spatk:"#8ddde5",spdef:"#8da4f5",vit:"#c982f1"};

// ─── Stat formulas (niveau 50 fixe) ───────────────────────────
function calcStat(base, ev, iv, nm) {
  return Math.floor((Math.floor((2*base + iv + Math.floor(ev/4)) * 50/100) + 5) * nm);
}
function calcHP(base, ev, iv) {
  return Math.floor((2*base + iv + Math.floor(ev/4)) * 50/100) + 60;
}

// ─── State ────────────────────────────────────────────────────
function makeSlot() {
  return {slug:"",apiData:null,nature:"Sérieux",abilitySlug:"",item:"",
    evs:{hp:0,atk:0,def:0,spatk:0,spdef:0,vit:0},
    ivs:{hp:31,atk:31,def:31,spatk:31,spdef:31,vit:31},
    hpPct:100,burned:false};
}
const S = {
  atk:makeSlot(), def:makeSlot(),
  moveSlug:"", moveData:null, movePower:null,
  weather:"", terrain:"", critical:false,
};

// ─── API + cache ──────────────────────────────────────────────
const PCACHE={}, MCACHE={};
async function apiPoke(slug) {
  if (PCACHE[slug]) return PCACHE[slug];
  const r = await fetch("https://pokeapi.co/api/v2/pokemon/"+slug);
  if (!r.ok) throw new Error("Pokémon introuvable : "+slug);
  const d = await r.json();
  const stats={};
  d.stats.forEach(s=>{
    const m={hp:"hp",attack:"atk",defense:"def","special-attack":"spatk","special-defense":"spdef",speed:"vit"};
    if(m[s.stat.name]) stats[m[s.stat.name]]=s.base_stat;
  });
  const validMoves=typeof CHAMPIONS_MOVES!=="undefined"?CHAMPIONS_MOVES:null;
  const moves=new Set(d.moves.map(m=>m.move.name).filter(s=>!validMoves||validMoves.has(s)));
  return (PCACHE[slug]={
    stats, types:d.types.map(t=>translateType(t.type.name)),
    abilities:d.abilities.map(a=>a.ability.name),
    sprite:d.sprites?.other?.["official-artwork"]?.front_default||d.sprites?.front_default||"",
    moves
  });
}
async function apiMove(slug) {
  if (MCACHE[slug]) return MCACHE[slug];
  const r = await fetch("https://pokeapi.co/api/v2/move/"+slug);
  if (!r.ok) throw new Error("Attaque introuvable : "+slug);
  const d = await r.json();
  return (MCACHE[slug]={
    power:d.power, type:translateType(d.type.name),
    category:d.damage_class?d.damage_class.name:"status"
  });
}

// ─── Helpers ──────────────────────────────────────────────────
function deaccent(s){ return s.normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase(); }
function typeCss(t){ const m={"Électrik":"Electrik","Ténèbres":"Tenebres","Fée":"Fee"}; return "type-badge type-"+(m[t]||t); }

// ─── Effective stats (with ability/item stat boosts) ──────────
function effStats(slot) {
  if (!slot.apiData) return null;
  const {stats}=slot.apiData, res={};
  STAT_KEYS.forEach(k=>{
    res[k]=k==="hp"?calcHP(stats.hp,slot.evs.hp,slot.ivs.hp)
                   :calcStat(stats[k],slot.evs[k],slot.ivs[k],getNatMult(slot.nature,k));
  });
  const aFx=ABILITY_FX[slot.abilitySlug];
  if (aFx?.side==="atk"&&aFx.statBoost) {
    const ok=!aFx.cond||(aFx.cond==="sun"&&S.weather==="Ensoleillement")||(aFx.cond==="burn"&&slot.burned);
    if (ok) Object.entries(aFx.statBoost).forEach(([k,m])=>{res[k]=Math.floor(res[k]*m);});
  }
  const iFx=ITEM_FX[slot.item];
  if (iFx?.statBoost) Object.entries(iFx.statBoost).forEach(([k,m])=>{res[k]=Math.floor(res[k]*m);});
  return res;
}

// Moves whose power scales with the user's remaining HP (max base power → variable)
const HP_POWER_ATK = {"eruption":150,"water-spout":150};

function effectivePower() {
  const base=HP_POWER_ATK[S.moveSlug];
  if (base!=null) return Math.max(1, Math.floor(base * S.atk.hpPct / 100));
  return S.movePower;
}

// ─── Main calculation ─────────────────────────────────────────
function calcDmg() {
  if (!S.atk.apiData||!S.def.apiData||!S.moveData) return null;
  const pow=effectivePower(); if (!pow||pow<=0||S.moveData.category==="status") return null;
  const isPhys=S.moveData.category==="physical", mt=S.moveData.type;
  const aStats=effStats(S.atk), dStats=effStats(S.def);
  if (!aStats||!dStats) return null;

  const att=isPhys?aStats.atk:aStats.spatk, def=isPhys?dStats.def:dStats.spdef;
  const atkTypes=S.atk.apiData.types, defTypes=S.def.apiData.types;

  // Type effectiveness
  const eff=getTypeEff(mt,defTypes);
  if (eff===0) return {immune:true};

  // Defender ability: immunity / wonder guard
  const dAFx=ABILITY_FX[S.def.abilitySlug];
  if (dAFx?.wonderGuard&&eff<=1) return {immune:true};
  if (dAFx?.immune) {
    const c=dAFx.cond;
    if((c==="isWater"&&mt==="Eau")||(c==="isElec"&&mt==="Électrik")||
       (c==="isFire"&&mt==="Feu")||(c==="isGround"&&mt==="Sol")||(c==="isGrass"&&mt==="Plante"))
      return {immune:true};
  }

  // STAB
  let stab=atkTypes.includes(mt)?1.5:1;
  if (ABILITY_FX[S.atk.abilitySlug]?.adaptability&&atkTypes.includes(mt)) stab=2;

  // Weather / terrain
  const wm=(WEATHER_FX[S.weather]||{})[mt]??1;
  const tm=(TERRAIN_FX[S.terrain]||{})[mt]??1;

  // Critical
  const cm=S.critical?1.5:1;

  // Burn
  const bm=(S.atk.burned&&isPhys&&S.atk.abilitySlug!=="guts")?0.5:1;

  // Attacker ability mult
  let aAMult=1;
  const aFx=ABILITY_FX[S.atk.abilitySlug];
  if (aFx?.side==="atk"&&aFx.mult) {
    const c=aFx.cond; let ok=true;
    if(c==="lowHp")  ok=S.atk.hpPct<=33&&mt===aFx.moveType;
    if(c==="lowPow") ok=pow<=60;
    if(c==="sand")   ok=S.weather==="Tempête de Sable"&&(aFx.moveTypes||[]).includes(mt);
    if(ok) aAMult=aFx.mult;
  }

  // Defender ability mult
  let dAMult=1;
  if (dAFx?.side==="def"&&dAFx.mult) {
    const c=dAFx.cond; let ok=true;
    if(c==="fullHp")   ok=S.def.hpPct>=100;
    if(c==="superEff") ok=eff>1;
    if(c==="thickFat") ok=["Feu","Glace"].includes(mt);
    if(c==="phys")     ok=isPhys;
    if(c==="spec")     ok=!isPhys;
    if(c==="fire")     ok=mt==="Feu";
    if(ok) dAMult=dAFx.mult;
  }

  // Item mult (attacker)
  let iMult=1;
  const iFx=ITEM_FX[S.atk.item];
  if (iFx?.mult) {
    let ok=true;
    if(iFx.cond==="superEff") ok=eff>1;
    if(iFx.moveType) ok=ok&&mt===iFx.moveType;
    if(ok) iMult=iFx.mult;
  }

  // Base (Gen VI, niv 50 : floor(50×0.4+2)=22)
  const base=Math.floor(Math.floor(22*att*pow/def)/50+2);

  const apply=roll=>Math.floor(Math.floor(Math.floor(Math.floor(Math.floor(
    base*cm)*roll)*stab)*eff)*bm*wm*tm*aAMult*dAMult*iMult);

  const dmgMin=apply(0.85), dmgMax=apply(1.00);
  const fullHP=dStats.hp, curHP=Math.max(1,Math.floor(fullHP*S.def.hpPct/100));
  return {dmgMin,dmgMax,fullHP,curHP,
    pctMin:(dmgMin/fullHP*100).toFixed(1), pctMax:(dmgMax/fullHP*100).toFixed(1),
    hitsToKO:Math.ceil(curHP/dmgMax), eff, stab};
}

// ─── Render result ────────────────────────────────────────────
function renderResult() {
  const el=document.getElementById("dc-result"); if(!el) return;
  if (!S.atk.apiData||!S.def.apiData||!S.moveData) {
    el.innerHTML='<div class="dc-ph">Sélectionnez un attaquant, un défenseur et une attaque</div>'; return;
  }
  if (!S.movePower||S.moveData.category==="status") {
    el.innerHTML='<div class="dc-ph">Attaque sans dégâts ou puissance variable</div>'; return;
  }
  // Update displayed power for HP-scaled moves
  if (HP_POWER_ATK[S.moveSlug]!=null) {
    const sp=document.getElementById("dc-move-pow");
    if (sp) sp.textContent=` · ${effectivePower()} pts (${S.atk.hpPct}% PV)`;
  }
  const res=calcDmg();
  if (!res) { el.innerHTML='<div class="dc-ph">Calcul impossible</div>'; return; }
  if (res.immune) { el.innerHTML='<div class="dc-immune">Aucun effet !</div>'; return; }

  const {dmgMin,dmgMax,fullHP,pctMin,pctMax,hitsToKO,eff}=res;
  const koLbl=hitsToKO<=1?"1HKO assuré !":hitsToKO===2?"2HKO possible":hitsToKO===3?"3HKO possible":"Survit";
  const koCls=hitsToKO<=1?"ko1":hitsToKO===2?"ko2":hitsToKO===3?"ko3":"kosur";
  const effLbl=eff>=4?"Super efficace ×4 !":eff>=2?"Super efficace ×2":eff<1?"Pas très efficace ×"+eff:"";
  const fill=Math.max(0,Math.min(100,100-dmgMax/fullHP*100));
  const barC=fill>50?"#4caf50":fill>20?"#ffc107":"#f44336";

  el.innerHTML=`
    <div class="dc-pct">${pctMin}% – ${pctMax}%</div>
    <div class="dc-hp-txt">${dmgMin}–${dmgMax} / ${fullHP} PV</div>
    ${effLbl?`<div class="dc-eff">${effLbl}</div>`:""}
    <div class="dc-hpbar"><div class="dc-hpfill" style="width:${fill}%;background:${barC}"></div></div>
    <div class="dc-ko ${koCls}">${koLbl}</div>`;
}

// ─── Update stat display ──────────────────────────────────────
function updStats(side) {
  const slot=S[side], p="dc-"+side;
  if (!slot.apiData) return;
  let tot=0;
  STAT_KEYS.forEach(k=>{
    const nm=k==="hp"?1:getNatMult(slot.nature,k);
    const v=k==="hp"?calcHP(slot.apiData.stats.hp,slot.evs.hp,slot.ivs.hp)
                    :calcStat(slot.apiData.stats[k],slot.evs[k],slot.ivs[k],nm);
    const calcEl=document.getElementById(p+"-calc-"+k);
    const lblEl =document.getElementById(p+"-lbl-"+k);
    const color=nm>1?"#7ddb7d":nm<1?"#e66":"#888";
    if(calcEl){calcEl.textContent=v; calcEl.style.color=nm>1?"#7ddb7d":nm<1?"#e66":"#eee";}
    if(lblEl) lblEl.style.color=color;
    tot+=slot.evs[k];
  });
  const te=document.getElementById(p+"-ev-total");
  if(te){te.textContent="EV : "+tot+" / 508"; te.style.color=tot>508?"#e63946":"#666";}
}

// ─── Select pokémon ───────────────────────────────────────────
async function selectPokemon(side, slug, name) {
  const slot=S[side], p="dc-"+side;
  slot.slug=slug; slot.apiData=null;
  const info=document.getElementById(p+"-info");
  info.style.display="block"; info.textContent="Chargement…";
  try {
    const d=await apiPoke(slug); slot.apiData=d;
    const types=d.types.map(t=>`<span class="${typeCss(t)}">${t}</span>`).join("");
    const spr=d.sprite?`<img src="${d.sprite}" class="dc-sprite" alt="${name}">`:"";
    info.innerHTML=`<div class="dc-ph-info">${spr}<div><strong>${name}</strong><br>${types}</div></div>`;
    const aSel=document.getElementById(p+"-ability");
    aSel.innerHTML='<option value="">— Aucun —</option>';
    d.abilities.forEach(sl=>{
      const fr=(typeof ABILITY_TRANSLATIONS!=="undefined"&&ABILITY_TRANSLATIONS[sl])||sl;
      const o=document.createElement("option"); o.value=sl; o.textContent=fr; aSel.appendChild(o);
    });
    slot.abilitySlug=d.abilities[0]||""; aSel.value=slot.abilitySlug;
    STAT_KEYS.forEach(k=>{const e=document.getElementById(p+"-base-"+k); if(e)e.textContent=d.stats[k];});
    // Si l'attaquant change et ne peut plus utiliser l'attaque en cours, on la réinitialise
    if (side==="atk" && S.moveSlug && !d.moves.has(S.moveSlug)) {
      S.moveSlug=""; S.moveData=null; S.movePower=null;
      const mi=document.getElementById("dc-move-search"), minfo=document.getElementById("dc-move-info");
      if(mi) mi.value="";
      if(minfo) minfo.style.display="none";
    }
    updStats(side); renderResult();
  } catch(e){info.textContent="Erreur de chargement"; console.error(e);}
}

// ─── Select move ──────────────────────────────────────────────
async function selectMove(slug, name) {
  S.moveSlug=slug; S.moveData=null; S.movePower=null;
  const info=document.getElementById("dc-move-info");
  info.style.display="block"; info.textContent="Chargement…";
  try {
    const d=await apiMove(slug); S.moveData=d; S.movePower=d.power;
    const catL=d.category==="physical"?"Physique":d.category==="special"?"Spécial":"Statut";
    const catC=d.category==="physical"?"cat-phys":d.category==="special"?"cat-spec":"cat-stat";
    const powTxt=d.power!=null?`<span id="dc-move-pow" style="color:#aaa;font-size:11px"> · ${d.power} pts</span>`:`<span id="dc-move-pow" style="color:#888;font-size:11px"> · Variable</span>`;
    info.innerHTML=`<span class="${typeCss(d.type)}">${d.type}</span> <span class="dc-cat ${catC}">${catL}</span> <strong>${name}</strong>${powTxt}`;
    renderResult();
  } catch(e){info.textContent="Erreur"; console.error(e);}
}

// ─── HTML builders ────────────────────────────────────────────
function natureOptionLabel(name) {
  const n=NATURES[name]; if(!n) return name;
  const sl={atk:"Att",def:"Déf",spatk:"Atk Spé",spdef:"Déf Spé",vit:"Vit"};
  return `${name} (+${sl[n.b]} / -${sl[n.r]})`;
}

function panelHTML(side) {
  const lbl=side==="atk"?"ATTAQUANT":"DÉFENSEUR", p="dc-"+side;
  return `
<div class="dc-panel" id="${p}">
  <div class="dc-panel-lbl">${lbl}</div>
  <div class="dc-sw">
    <input id="${p}-search" class="dc-input" type="text" placeholder="Chercher un Pokémon…" autocomplete="off"/>
    <div id="${p}-drop" class="dc-drop" style="display:none"></div>
  </div>
  <div id="${p}-info" class="dc-info" style="display:none"></div>
  <div class="dc-row"><span class="dc-lbl">Nature</span>
    <select id="${p}-nature" class="dc-sel">
      ${Object.keys(NATURES).map(n=>`<option value="${n}"${n==="Sérieux"?" selected":""}>${natureOptionLabel(n)}</option>`).join("")}
    </select>
  </div>
  <div class="dc-row"><span class="dc-lbl">Talent</span>
    <select id="${p}-ability" class="dc-sel"><option value="">— Aucun —</option></select>
  </div>
  <div class="dc-row"><span class="dc-lbl">Objet</span>
    <select id="${p}-item" class="dc-sel">
      <option value="">— Aucun —</option>
      ${ALL_ITEMS.map(i=>`<option value="${i}">${i}${ITEM_FX[i]?" ✦":""}</option>`).join("")}
    </select>
  </div>
  <div class="dc-row"><span class="dc-lbl">PV actuels</span>
    <input id="${p}-hppct" type="range" min="1" max="100" value="100" class="dc-slider"/>
    <span id="${p}-hppct-v" class="dc-sv">100%</span>
  </div>
  <div class="dc-row"><span class="dc-lbl">Brûlure</span>
    <input id="${p}-burn" type="checkbox"/></div>
  <div class="dc-stats-hd">
    <span></span><span class="dc-sh">Base</span><span class="dc-sh">EV</span><span class="dc-sh">IV</span><span class="dc-sh">Stat</span>
  </div>
  ${STAT_KEYS.map(k=>`
  <div class="dc-sr">
    <span class="dc-sl dc-sl-nat" id="${p}-lbl-${k}">${STAT_LABELS[k]}</span>
    <span class="dc-sb" id="${p}-base-${k}">—</span>
    <input id="${p}-ev-${k}" type="number" class="dc-si" value="0" min="0" max="252"/>
    <input id="${p}-iv-${k}" type="number" class="dc-si dc-iv" value="31" readonly/>
    <span class="dc-sc" id="${p}-calc-${k}">—</span>
  </div>`).join("")}
  <div class="dc-ev-tot" id="${p}-ev-total">EV : 0 / 508</div>
</div>`;
}

function centerHTML() {
  return `
<div class="dc-panel dc-center">
  <div class="dc-panel-lbl">ATTAQUE &amp; CONDITIONS</div>
  <div class="dc-sw">
    <input id="dc-move-search" class="dc-input" type="text" placeholder="Chercher une attaque…" autocomplete="off"/>
    <div id="dc-move-drop" class="dc-drop" style="display:none"></div>
  </div>
  <div id="dc-move-info" class="dc-info" style="display:none"></div>
  <div class="dc-row"><span class="dc-lbl">Météo</span>
    <select id="dc-weather" class="dc-sel">
      <option value="">Aucune</option>
      ${["Ensoleillement","Pluie","Grêle","Tempête de Sable"].map(w=>`<option>${w}</option>`).join("")}
    </select>
  </div>
  <div class="dc-row"><span class="dc-lbl">Terrain</span>
    <select id="dc-terrain" class="dc-sel">
      <option value="">Aucun</option>
      ${Object.keys(TERRAIN_FX).map(t=>`<option>${t}</option>`).join("")}
    </select>
  </div>
  <div class="dc-row"><span class="dc-lbl">Critique</span>
    <input id="dc-crit" type="checkbox"/></div>
  <div id="dc-result" class="dc-result">
    <div class="dc-ph">Sélectionnez un attaquant, un défenseur et une attaque</div>
  </div>
</div>`;
}

// ─── Init ─────────────────────────────────────────────────────
function initCalc() {
  const root=document.getElementById("dc-root"); if(!root) return;
  root.innerHTML=`<div class="dc-grid">${panelHTML("atk")}${centerHTML()}${panelHTML("def")}</div>`;
  bindAll();
}

// ─── Keyboard navigation helper ───────────────────────────────
function bindKeyNav(inp, drop) {
  inp.addEventListener("keydown", function(e) {
    if (drop.style.display === "none") return;
    const items = drop.querySelectorAll(".dc-di");
    if (!items.length) return;
    const arr = Array.from(items);
    const active = drop.querySelector(".dc-di.dc-active");
    let idx = active ? arr.indexOf(active) : -1;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (active) active.classList.remove("dc-active");
      idx = (idx + 1) % arr.length;
      arr[idx].classList.add("dc-active");
      arr[idx].scrollIntoView({block:"nearest"});
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (active) active.classList.remove("dc-active");
      idx = (idx - 1 + arr.length) % arr.length;
      arr[idx].classList.add("dc-active");
      arr[idx].scrollIntoView({block:"nearest"});
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (active) active.click();
    } else if (e.key === "Escape") {
      drop.style.display = "none";
    }
  });
}

// ─── Events ───────────────────────────────────────────────────
function bindAll() {
  ["atk","def"].forEach(side=>{
    const slot=S[side], p="dc-"+side;
    const inp=document.getElementById(p+"-search");
    const drop=document.getElementById(p+"-drop");
    inp.addEventListener("input",function(){
      const q=deaccent(this.value.trim()); if(q.length<2){drop.style.display="none";return;}
      const hits=POKEMON_LIST.filter(pk=>deaccent(pk.nomFr).includes(q)).slice(0,20);
      if(!hits.length){drop.style.display="none";return;}
      drop.style.display="block";
      drop.innerHTML=hits.map(pk=>`<div class="dc-di" data-slug="${pk.slug}" data-name="${pk.nomFr}">${pk.nomFr}</div>`).join("");
      drop.querySelectorAll(".dc-di").forEach(it=>{
        it.onclick=()=>{selectPokemon(side,it.dataset.slug,it.dataset.name);inp.value=it.dataset.name;drop.style.display="none";};
      });
    });
    bindKeyNav(inp, drop);
    document.getElementById(p+"-nature").addEventListener("change",function(){slot.nature=this.value;updStats(side);renderResult();});
    document.getElementById(p+"-ability").addEventListener("change",function(){slot.abilitySlug=this.value;renderResult();});
    document.getElementById(p+"-item").addEventListener("change",function(){slot.item=this.value;updStats(side);renderResult();});
    const sl=document.getElementById(p+"-hppct");
    sl.addEventListener("input",function(){slot.hpPct=+this.value;document.getElementById(p+"-hppct-v").textContent=this.value+"%";renderResult();});
    document.getElementById(p+"-burn").addEventListener("change",function(){slot.burned=this.checked;renderResult();});
    STAT_KEYS.forEach(k=>{
      document.getElementById(p+"-ev-"+k).addEventListener("input",function(){
        slot.evs[k]=Math.min(252,Math.max(0,+this.value||0));this.value=slot.evs[k];updStats(side);renderResult();
      });
      // IV fixés à 31, lecture seule — pas d'écouteur
    });
  });

  const mi=document.getElementById("dc-move-search"), md=document.getElementById("dc-move-drop");
  const validSet=typeof CHAMPIONS_MOVES!=="undefined"?CHAMPIONS_MOVES:new Set(Object.keys(MOVE_TRANSLATIONS||{}));
  mi.addEventListener("input",function(){
    const q=deaccent(this.value.trim()); if(q.length<2){md.style.display="none";return;}
    const atkMoves=S.atk.apiData?.moves;
    const hits=Object.entries(MOVE_TRANSLATIONS||{})
      .filter(([sl])=>validSet.has(sl))
      .filter(([sl])=>!atkMoves||atkMoves.has(sl))
      .filter(([,fr])=>deaccent(fr).includes(q)).slice(0,20);
    if(!hits.length){md.style.display="none";return;}
    md.style.display="block";
    md.innerHTML=hits.map(([sl,fr])=>`<div class="dc-di" data-slug="${sl}" data-name="${fr}">${fr}</div>`).join("");
    md.querySelectorAll(".dc-di").forEach(it=>{
      it.onclick=()=>{selectMove(it.dataset.slug,it.dataset.name);mi.value=it.dataset.name;md.style.display="none";};
    });
  });
  bindKeyNav(mi, md);

  document.getElementById("dc-weather").addEventListener("change",function(){S.weather=this.value;renderResult();});
  document.getElementById("dc-terrain").addEventListener("change",function(){S.terrain=this.value;renderResult();});
  document.getElementById("dc-crit").addEventListener("change",function(){S.critical=this.checked;renderResult();});

  // Fermer les dropdowns en cliquant ailleurs
  document.addEventListener("click",e=>{
    if(!e.target.closest(".dc-sw")) document.querySelectorAll(".dc-drop").forEach(d=>d.style.display="none");
  });
}

window.addEventListener("DOMContentLoaded", initCalc);
