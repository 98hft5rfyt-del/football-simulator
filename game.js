'use strict';
/* =========================================================
   Кар'єра футболіста — текстовий симулятор
   Усі клуби та турніри вигадані.
   ========================================================= */

const SAVE_KEY = 'fsim_save_v1';
const START_YEAR = 2026;
const TURNS_PER_SEASON = 10;
const MONTHS = ['Серпень', 'Вересень', 'Жовтень', 'Листопад', 'Грудень', 'Січень', 'Лютий', 'Березень', 'Квітень', 'Травень'];

const ATTRS = [
  { k: 'pace', n: 'Швидкість', i: '⚡' },
  { k: 'tech', n: 'Дриблінг', i: '🪄' },
  { k: 'shoot', n: 'Удар', i: '🥅' },
  { k: 'pass', n: 'Пас', i: '🎯' },
  { k: 'def', n: 'Захист', i: '🛡️' },
  { k: 'phys', n: 'Фізика', i: '💪' },
];

const POSITIONS = {
  ST: { n: 'Нападник', s: 'НП', w: { pace: .2, tech: .2, shoot: .35, pass: .1, def: 0, phys: .15 }, goal: 1, assist: .35, icon: '🎯' },
  WG: { n: 'Вінгер', s: 'ВГ', w: { pace: .3, tech: .3, shoot: .15, pass: .2, def: 0, phys: .05 }, goal: .55, assist: .65, icon: '💨' },
  CM: { n: 'Півзахисник', s: 'ПЗ', w: { pace: .1, tech: .2, shoot: .1, pass: .35, def: .15, phys: .1 }, goal: .28, assist: .6, icon: '🧠' },
  CB: { n: 'Захисник', s: 'ЗХ', w: { pace: .15, tech: .05, shoot: 0, pass: .1, def: .45, phys: .25 }, goal: .1, assist: .12, icon: '🧱' },
};

const COUNTRIES = {
  UA: { n: 'Україна', f: '🇺🇦', league: "Прем'єр-ліга України", nat: 71, win: .04 },
  PL: { n: 'Польща', f: '🇵🇱', league: 'Чемпіонат Польщі', nat: 71, win: .04 },
  EN: { n: 'Англія', f: '🏴', league: 'Чемпіонат Англії', nat: 82, win: .13 },
  ES: { n: 'Іспанія', f: '🇪🇸', league: 'Чемпіонат Іспанії', nat: 83, win: .16 },
  DE: { n: 'Німеччина', f: '🇩🇪', league: 'Чемпіонат Німеччини', nat: 82, win: .14 },
  IT: { n: 'Італія', f: '🇮🇹', league: 'Чемпіонат Італії', nat: 81, win: .12 },
  FR: { n: 'Франція', f: '🇫🇷', league: 'Чемпіонат Франції', nat: 83, win: .16 },
};

// Вигадані клуби: [назва, рейтинг]
const CLUB_DATA = {
  UA: [['Сокіл Київ', 76], ['Степові Вовки (Дніпро)', 72], ['Слобожанський Металург', 70], ['Чорноморський Шторм (Одеса)', 68], ['Карпатські Леви (Львів)', 66], ['Поліська Зірка (Житомир)', 60], ['Подільські Мисливці (Вінниця)', 58], ['Таврійський Вітер (Херсон)', 56]],
  PL: [['Білий Орел Варшава', 72], ['Краківський Дракон', 70], ['Балтійські Чайки (Гданськ)', 68], ['Сілезький Шахтар', 66], ['Вроцлавські Гноми', 63], ['Познанські Кози', 61], ['Люблінська Брама', 58], ['Лодзька Нитка', 56]],
  EN: [['Лондон Роялс', 93], ['Манчестерські Шершні', 91], ['Ліверпульські Докери', 89], ['Північні Сталевари', 84], ['Бірмінгемські Ковалі', 80], ['Брістольські Мореплавці', 76], ['Йоркширські Вершники', 73], ['Портові Чайки', 70]],
  ES: [['Мадридські Королі', 93], ['Каталонські Бджоли', 91], ['Андалузькі Бики', 84], ['Валенсійські Апельсини', 81], ['Баскські Дуби', 79], ['Галісійські Хвилі', 74], ['Канарське Сонце', 71], ['Арагонські Леви', 68]],
  DE: [['Баварські Леви', 92], ['Рурські Шахтарі', 86], ['Берлінські Ведмеді', 82], ['Гамбурзькі Моряки', 79], ['Рейнські Вежі', 77], ['Саксонські Вовки', 74], ['Швабські Вершники', 71], ['Франконські Сови', 68]],
  IT: [['Туринські Королі', 90], ['Міланські Дияволи', 89], ['Міланські Змії', 88], ['Неаполітанські Вулкани', 86], ['Римські Вовки', 85], ['Флорентійські Лілеї', 80], ['Генуезькі Маяки', 75], ['Сицилійські Орли', 72]],
  FR: [['Паризькі Принци', 92], ['Марсельські Пірати', 83], ['Ліонські Ткачі', 81], ['Лілльські Доги', 79], ['Ніццькі Лицарі', 78], ['Бордоські Винороби', 75], ['Бретонські Каноніри', 72], ['Тулузькі Ракети', 70]],
};

const CLUBS = [];
for (const [cc, list] of Object.entries(CLUB_DATA)) {
  list.forEach(([name, rep], i) => CLUBS.push({ id: `${cc}${i}`, name, rep, country: cc }));
}
const clubById = id => CLUBS.find(c => c.id === id);

const SHOP = [
  { id: 'boots', n: 'Нові бутси', p: 150, d: '+5 щастя, +3 форма', eff: s => { s.happy += 5; s.form += 3; } },
  { id: 'phone', n: 'Смартфон', p: 800, d: '+6 щастя', eff: s => { s.happy += 6; } },
  { id: 'console', n: 'Ігрова приставка', p: 500, d: '+8 щастя', eff: s => { s.happy += 8; } },
  { id: 'coach', n: 'Особистий тренер', p: 40000, d: 'тренування +25% (назавжди)', eff: s => { s.perks.coach = true; } },
  { id: 'diet', n: 'Особистий дієтолог', p: 25000, d: 'краще відновлення енергії', eff: s => { s.perks.diet = true; } },
  { id: 'car', n: 'Автомобіль', p: 35000, d: '+10 щастя, +2 популярність', eff: s => { s.happy += 10; s.fame += 2; } },
  { id: 'flat', n: 'Квартира', p: 250000, d: '+15 щастя', eff: s => { s.happy += 15; } },
  { id: 'supercar', n: 'Спорткар', p: 300000, d: '+10 щастя, +6 популярність', eff: s => { s.happy += 10; s.fame += 6; } },
  { id: 'villa', n: 'Вілла біля моря', p: 3000000, d: '+25 щастя, +5 популярність', eff: s => { s.happy += 25; s.fame += 5; } },
  { id: 'academy', n: 'Власна дитяча школа футболу', p: 5000000, d: '+15 популярність, +20 щастя', eff: s => { s.fame += 15; s.happy += 20; } },
  { id: 'yacht', n: 'Яхта', p: 15000000, d: '+20 щастя, +10 популярність', eff: s => { s.happy += 20; s.fame += 10; } },
];

/* ---------------- Утиліти ---------------- */
const rnd = (a, b) => a + Math.random() * (b - a);
const rint = (a, b) => Math.floor(rnd(a, b + 1));
const chance = p => Math.random() < p;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $ = id => document.getElementById(id);
function poisson(l) {
  const L = Math.exp(-l); let k = 0, p = 1;
  do { k++; p *= Math.random(); } while (p > L);
  return k - 1;
}
function money(v) {
  v = Math.round(v);
  if (Math.abs(v) >= 1e6) return '€' + (v / 1e6).toFixed(v >= 1e7 ? 1 : 2).replace(/\.?0+$/, '') + ' млн';
  if (Math.abs(v) >= 1e3) return '€' + (v / 1e3).toFixed(v >= 1e5 ? 0 : 1).replace(/\.0$/, '') + ' тис';
  return '€' + v;
}
function plural(n, one, few, many) {
  const a = Math.abs(n) % 100, b = a % 10;
  if (a > 10 && a < 20) return many;
  if (b > 1 && b < 5) return few;
  if (b === 1) return one;
  return many;
}

/* ---------------- Стан ---------------- */
let S = null;

function ovr(s = S) {
  const w = POSITIONS[s.pos].w;
  let v = 0;
  for (const a of ATTRS) v += s.attrs[a.k] * w[a.k];
  return Math.round(v);
}
function attrCap(k, s = S) {
  const w = POSITIONS[s.pos].w[k];
  const bias = w >= .25 ? 4 : w >= .15 ? 0 : w >= .1 ? -5 : -14;
  return clamp(s.potential + bias, 30, 99);
}
const expYouth = age => 32 + (age - 11) * 5.2;
const isYouth = (s = S) => s.stage === 'youth';
const club = (s = S) => clubById(s.clubId);
function teamLevel(s = S) {
  const c = club(s);
  if (isYouth(s)) return expYouth(s.age) + (c.rep - 66) * 0.5;
  return c.rep - 4;
}
function marketValue(s = S) {
  const o = ovr(s);
  const ageF = s.age <= 21 ? 1.4 : s.age <= 25 ? 1.2 : s.age <= 29 ? 1 : s.age <= 32 ? .55 : .25;
  return Math.round(40000 * Math.exp((o - 50) / 6) * ageF / 1000) * 1000;
}
function wageFor(o, c) {
  return Math.round(18000 * Math.exp((o - 55) / 6.5) * Math.pow(c.rep / 70, 2) / 1000) * 1000;
}
function ageFactor(age) {
  if (age <= 17) return 1.05;
  if (age <= 21) return .95;
  if (age <= 25) return .7;
  if (age <= 28) return .45;
  if (age <= 31) return .25;
  return .1;
}

function newSeasonStats() {
  return { apps: 0, starts: 0, goals: 0, assists: 0, ratingSum: 0, minutes: 0, motm: 0 };
}

function createPlayer(name, pos, country, academyId) {
  // прихований потенціал: більшість 60-85, рідко 90+
  const potential = clamp(Math.round(62 + (Math.random() + Math.random() + Math.random() - 1.5) * 18 + rnd(0, 6)), 52, 97);
  const s = {
    v: 1, name, pos, country, potential,
    age: 11, year: START_YEAR, turn: 0,
    stage: 'youth', clubId: academyId,
    attrs: {},
    energy: 100, form: 60, happy: 70, coachRel: 50, fame: 0, money: 50, education: 50,
    contract: null, injury: 0, ban: 0,
    season: newSeasonStats(),
    career: { apps: 0, goals: 0, assists: 0, seasons: 0 },
    nat: { caps: 0, goals: 0, youthCaps: 0 },
    history: [], trophies: [], log: [],
    perks: {}, owned: {}, flags: {},
    partner: false, agent: false, captain: false,
    retired: false,
  };
  const w = POSITIONS[pos].w;
  for (const a of ATTRS) {
    s.attrs[a.k] = clamp(Math.round(20 + potential * 0.12 + w[a.k] * 22 + rnd(-4, 4)), 12, 60);
  }
  return s;
}

/* ---------------- Хроніка ---------------- */
function log(text, cls = '') {
  const when = `${S.age} р., ${MONTHS[Math.min(S.turn, 9)]} ${S.turn >= 5 ? S.year + 1 : S.year}`;
  S.log.unshift({ when, text, cls });
  if (S.log.length > 200) S.log.length = 200;
}

function clampState() {
  S.energy = clamp(S.energy, 0, 100);
  S.form = clamp(S.form, 0, 100);
  S.happy = clamp(S.happy, 0, 100);
  S.coachRel = clamp(S.coachRel, 0, 100);
  S.fame = clamp(S.fame, 0, 100);
  S.education = clamp(S.education, 0, 100);
  for (const a of ATTRS) S.attrs[a.k] = clamp(S.attrs[a.k], 1, 99);
}

/* ---------------- Тренування ---------------- */
function train(k, intensity) {
  const cap = attrCap(k);
  const cur = S.attrs[k];
  const room = clamp((cap - cur) / 18, 0.06, 1);
  const facility = 0.85 + club().rep / 400;
  let gain = intensity * ageFactor(S.age) * room * facility * (S.perks.coach ? 1.25 : 1);
  gain *= 0.7 + S.energy / 333; // втомленим тренуватися важче
  gain *= rnd(0.75, 1.25);
  S.attrs[k] = cur + gain;
  return gain;
}
function passiveGrowth(playedMinutes) {
  const exp = 0.12 + Math.min(playedMinutes, 360) / 360 * 0.18;
  for (const a of ATTRS) {
    const room = clamp((attrCap(a.k) - S.attrs[a.k]) / 18, 0, 1);
    S.attrs[a.k] += exp * ageFactor(S.age) * room * rnd(0.5, 1.5);
  }
}

/* ---------------- Матчі ---------------- */
function playMonth() {
  const nMatches = isYouth() ? 3 : 4;
  const o = ovr();
  const lvl = teamLevel();
  let share = (isYouth() ? 0.55 : 0.5) + (o - lvl) * 0.06 + (S.coachRel - 50) / 160 + (S.form - 50) / 250;
  if (S.captain) share += 0.15;
  share = clamp(share, 0.03, 0.98);

  const res = { played: 0, goals: 0, assists: 0, ratings: [], minutes: 0, missed: 0, injured: false };
  for (let i = 0; i < nMatches; i++) {
    if (S.injury > 0 || S.ban > 0) { res.missed++; continue; }
    let minutes = 0;
    const r = Math.random();
    if (r < share) minutes = chance(0.85) ? 90 : rint(60, 85);
    else if (r < share + 0.22) minutes = rint(10, 35);
    if (!minutes) continue;

    const eff = o + (S.form - 50) / 8 + (S.energy - 60) / 12 + (S.happy - 50) / 20 + rnd(-7, 7);
    const rel = eff - lvl;
    const pos = POSITIONS[S.pos];
    const mult = clamp(Math.exp(rel / 14), 0.2, 3.2) * minutes / 90;
    const gk = isYouth() ? 0.32 : 0.42;
    const g = poisson(clamp(gk * pos.goal * mult, 0, 1.6));
    const a = poisson(clamp(0.28 * pos.assist * mult, 0, 1.2));
    let rating = 6.3 + rel / 11 + g * 0.85 + a * 0.55 + rnd(-0.6, 0.6);
    if (minutes < 40) rating = 6.3 + (rating - 6.3) * 0.5;
    rating = clamp(Math.round(rating * 10) / 10, 3.5, 10);

    res.played++; res.goals += g; res.assists += a; res.ratings.push(rating); res.minutes += minutes;
    S.season.apps++; if (minutes >= 60) S.season.starts++;
    S.season.goals += g; S.season.assists += a; S.season.ratingSum += rating; S.season.minutes += minutes;
    if (rating >= 8.5) S.season.motm++;
    S.energy -= minutes / 90 * 4;

    const injP = 0.012 + (S.energy < 25 ? 0.04 : 0) + (S.age > 31 ? 0.01 : 0);
    if (chance(injP)) { injure(); res.injured = true; }
  }
  if (S.ban > 0) S.ban--;
  return res;
}

function injure(severity) {
  const lvl = severity || pick([1, 1, 1, 2, 2, 3, 5]);
  const names = { 1: 'розтягнення', 2: 'пошкодження м\'яза', 3: 'травма коліна', 5: 'розрив зв\'язок' };
  S.injury = Math.max(S.injury, lvl);
  S.form -= 10;
  S.happy -= 6 * lvl;
  log(`🚑 Травма: ${names[lvl] || 'пошкодження'}. Поза грою ${lvl} ${plural(lvl, 'місяць', 'місяці', 'місяців')}.`, 'bad');
  if (lvl >= 5) {
    for (const k of ['pace', 'phys']) S.attrs[k] -= rnd(1, 3);
  }
}

/* ---------------- Дії ---------------- */
function actionList() {
  const y = isYouth();
  const list = [
    { id: 'train', t: '🏃 Тренування', d: 'Покращити одну навичку. −15 енергії' },
    { id: 'intense', t: '🔥 Інтенсив', d: 'Сильно покращити навичку. −30 енергії, ризик травми' },
    { id: 'rest', t: '😴 Відпочинок', d: '+енергія, +щастя' },
    { id: 'friends', t: '🎉 Час з друзями', d: '+щастя, але форма може впасти' },
  ];
  if (S.age < 18) list.push({ id: 'study', t: '📚 Навчання', d: 'Школа важлива. +освіта' });
  if (S.age >= 14) list.push({ id: 'media', t: '📱 Соцмережі', d: '+популярність' });
  if (!y) list.push({ id: 'talk', t: '🤝 Розмова з тренером', d: 'Покращити стосунки з тренером' });
  if (S.age >= 18) list.push({ id: 'video', t: '📺 Аналіз відео', d: 'Пас і дриблінг, мало втоми' });
  if (S.age >= 30) list.push({ id: 'retire', t: '👋 Завершити кар\'єру', d: 'Повісити бутси на цвях' });
  return list;
}

async function doAction(id) {
  if (busy) return;
  busy = true;
  try {
    if (id === 'retire') {
      const ok = await modal('Завершити кар\'єру?', '<p>Ти впевнений? Повернутися буде неможливо.</p>', [
        { text: 'Так, завершую', value: true, cls: 'danger' }, { text: 'Ні, ще пограю', value: false },
      ]);
      if (ok) { endCareer('Ти сам вирішив завершити кар\'єру.'); }
      return;
    }
    if (id === 'train' || id === 'intense') {
      if (S.injury > 0) {
        await modal('Ти травмований', '<p>Під час травми можна лише відновлюватися. Обери відпочинок.</p>', [{ text: 'Зрозуміло', value: 1 }]);
        return;
      }
      const k = await modal(id === 'train' ? 'Що тренуємо?' : 'Інтенсивне тренування', attrPickHtml(), [
        ...ATTRS.map(a => ({ text: `${a.i} ${a.n} — ${Math.floor(S.attrs[a.k])}`, value: a.k })),
        { text: '← Назад', value: null, cls: 'ghost' },
      ]);
      if (!k) return;
      const intensity = id === 'train' ? 1.5 : 2.6;
      const g = train(k, intensity);
      S.energy -= id === 'train' ? 15 : 30;
      const an = ATTRS.find(a => a.k === k).n;
      if (id === 'intense' && chance(0.05 + (S.energy < 20 ? 0.1 : 0))) injure(pick([1, 1, 2]));
      log(`${id === 'train' ? '🏃' : '🔥'} Тренування: ${an} +${g.toFixed(1)}`, 'good');
    } else if (id === 'rest') {
      S.energy += S.perks.diet ? 45 : 35; S.happy += 5;
      if (S.injury > 0) { S.injury = Math.max(0, S.injury - 1); log('😴 Відпочинок і реабілітація прискорили відновлення.'); }
      else log('😴 Відпочив і набрався сил.');
    } else if (id === 'friends') {
      S.happy += 12; S.energy -= 5;
      if (chance(0.4)) { S.form -= 6; log('🎉 Весело провів час з друзями, але трохи втратив форму.'); }
      else log('🎉 Чудово провів час з друзями.');
    } else if (id === 'study') {
      S.education += rint(6, 10); S.happy -= 2; S.energy -= 5;
      log('📚 Старанно вчився. Батьки задоволені.');
    } else if (id === 'media') {
      const g = rint(1, 3) + (S.fame > 30 ? 1 : 0);
      S.fame += g; S.energy -= 5; S.coachRel -= chance(0.3) ? 3 : 0;
      if (S.fame > 20) { const m = Math.round(S.fame * S.fame * 30); S.money += m; log(`📱 Рекламний пост у соцмережах: +${g} популярності, ${money(m)}.`); }
      else log(`📱 Активно вів соцмережі: +${g} популярності.`);
    } else if (id === 'talk') {
      if (chance(0.65)) { S.coachRel += rint(5, 10); log('🤝 Гарна розмова з тренером. Він оцінив твій настрій.', 'good'); }
      else { S.coachRel -= 3; log('🤝 Тренер був не в настрої: «Доводь на полі, а не словами».', 'bad'); }
    } else if (id === 'video') {
      const g1 = train('pass', 0.8), g2 = train('tech', 0.6);
      S.energy -= 5;
      log(`📺 Аналіз відео: Пас +${g1.toFixed(1)}, Дриблінг +${g2.toFixed(1)}`, 'good');
    }

    await endTurn();
  } finally {
    busy = false;
    clampState();
    save();
    render();
  }
}

function attrPickHtml() {
  const w = POSITIONS[S.pos].w;
  const key = ATTRS.filter(a => w[a.k] >= .2).map(a => a.n).join(', ');
  return `<p class="muted">Ключові навички для позиції «${POSITIONS[S.pos].n}»: <b>${key}</b>.</p>
  <p class="muted">Енергія: ${Math.round(S.energy)}%. Чим більше енергії — тим ефективніше тренування.</p>`;
}

/* ---------------- Хід ---------------- */
async function endTurn() {
  // пасивне відновлення
  S.energy += S.perks.diet ? 14 : 10;
  if (S.happy < 25) S.form -= 4;

  const r = playMonth();
  passiveGrowth(r.minutes);
  if (r.ratings.length) {
    const avg = r.ratings.reduce((a, b) => a + b, 0) / r.ratings.length;
    S.form = S.form * 0.55 + clamp((avg - 5) * 22, 0, 100) * 0.45;
    if (avg >= 7.5) S.coachRel += 3; else if (avg < 6) S.coachRel -= 2;
    S.fame += (r.goals * 0.4 + (avg - 6.5)) * (isYouth() ? 0.2 : (club().rep / 80));
    let txt = `⚽ ${MONTHS[S.turn]}: ${r.played} ${plural(r.played, 'матч', 'матчі', 'матчів')}`;
    if (r.goals) txt += `, ${r.goals} ${plural(r.goals, 'гол', 'голи', 'голів')}`;
    if (r.assists) txt += `, ${r.assists} ${plural(r.assists, 'асист', 'асисти', 'асистів')}`;
    txt += `. Сер. оцінка ${avg.toFixed(1)}`;
    log(txt, avg >= 7.5 ? 'good' : avg < 6 ? 'bad' : '');
    if (r.goals >= 3) log('🎩 Хет-трик за місяць! Уболівальники в захваті.', 'gold');
  } else if (r.missed) {
    log(`🩹 ${MONTHS[S.turn]}: пропустив ${r.missed} ${plural(r.missed, 'матч', 'матчі', 'матчів')}.`, 'bad');
  } else {
    log(`🪑 ${MONTHS[S.turn]}: весь місяць на лаві запасних.`, 'bad');
    S.happy -= 4;
  }
  if (S.injury > 0 && !r.injured) S.injury--;

  // зарплата / кишенькові
  if (S.contract) S.money += S.contract.wage / TURNS_PER_SEASON * (S.agent ? 0.9 : 1);
  else S.money += 30;

  clampState();

  // випадкова подія
  if (chance(0.55)) await randomEvent(r);

  S.turn++;
  if (S.turn >= TURNS_PER_SEASON && !S.retired) await seasonEnd();
}

/* ---------------- Події ---------------- */
const EVENTS = [
  {
    id: 'party', cond: s => s.age >= 14,
    t: '🎉 Вечірка', x: 'Друзі кличуть на вечірку в ніч перед важливим матчем.',
    c: [
      { t: 'Піти, один раз живемо', f: s => { s.happy += 12; if (chance(0.5)) { s.coachRel -= 12; s.form -= 8; return 'Тренер дізнався. Наступний матч ти почав на лаві.'; } return 'Ніхто нічого не помітив. Було круто!'; } },
      { t: 'Залишитися вдома і виспатися', f: s => { s.energy += 10; s.coachRel += 2; return 'Ти свіжий і готовий до гри.'; } },
    ],
  },
  {
    id: 'position', cond: s => true,
    t: '🔄 Інша позиція', x: 'Тренер хоче спробувати тебе на незвичній позиції в наступному матчі.',
    c: [
      { t: 'Погодитися — команда понад усе', f: s => { s.coachRel += 9; s.form -= 3; return 'Не все вийшло, але тренер оцінив твою готовність.'; } },
      { t: 'Відмовитися', f: s => { s.coachRel -= 7; return 'Тренер насупився і нічого не сказав.'; } },
    ],
  },
  {
    id: 'interview', cond: s => s.age >= 15,
    t: '🎙️ Інтерв\'ю', x: 'Журналіст спортивного видання просить коментар після матчу.',
    c: [
      { t: 'Скромно похвалити команду', f: s => { s.fame += 2; s.coachRel += 3; return 'Гарне, спокійне інтерв\'ю.'; } },
      { t: '«Я — найкращий у цій команді!»', f: s => { s.fame += 8; s.coachRel -= 9; s.happy += 3; return 'Заголовки вибухнули. Тренер — не дуже радий.'; } },
      { t: 'Відмовитися', f: s => { s.fame -= 1; return 'Журналіст пішов ні з чим.'; } },
    ],
  },
  {
    id: 'sponsor', cond: s => s.fame >= 20,
    t: '💼 Спонсорський контракт', x: s => `Бренд спортивного одягу пропонує тобі контракт на ${money(sponsorSum(s))}.`,
    c: [
      { t: 'Підписати', f: s => { const m = sponsorSum(s); s.money += m; s.fame += 3; return `Отримано ${money(m)}.`; } },
      { t: 'Відмовитися — фокус на футболі', f: s => { s.coachRel += 2; return 'Тренер оцінив твій фокус.'; } },
    ],
  },
  {
    id: 'conflict', cond: s => true,
    t: '😤 Конфлікт', x: 'Одноклубник жорстко сфолив на тебе на тренуванні і посміхнувся.',
    c: [
      { t: 'Стриматися і поговорити потім', f: s => { s.coachRel += 3; s.happy -= 2; return 'Ви з\'ясували стосунки по-дорослому.'; } },
      { t: 'Відповісти тим самим', f: s => { if (chance(0.45)) { s.coachRel -= 10; s.fame += 2; return 'Почалася бійка! Тебе відсторонили від тренувань.'; } s.happy += 3; return 'Він зрозумів, що з тобою краще не жартувати.'; } },
    ],
  },
  {
    id: 'parents', cond: s => s.age <= 16,
    t: '👨‍👩‍👦 Батьки', x: 'Батьки хвилюються через оцінки в школі й просять більше часу приділяти навчанню.',
    c: [
      { t: 'Послухати батьків', f: s => { s.education += 10; s.happy -= 2; return 'Оцінки покращилися, батьки задоволені.'; } },
      { t: 'Футбол важливіший!', f: s => { const k = pick(ATTRS).k; s.attrs[k] += 1.5; s.education -= 5; s.happy -= 3; return 'Ти тренувався більше, але вдома напружена атмосфера.'; } },
    ],
  },
  {
    id: 'scout', cond: s => s.turn >= 2,
    t: '🔭 Скаут на трибуні', x: 'Ходять чутки, що на наступному матчі буде скаут великого клубу.',
    c: [
      { t: 'Викластися на 200%', f: s => { const rel = ovr(s) - teamLevel(s) + (s.form - 50) / 5 + rnd(-10, 10); if (rel > 0) { s.flags.scout = true; s.fame += 4; return 'Ти провів чудовий матч! Скаут щось записав у блокнот.'; } s.form -= 5; return 'Від хвилювання все йшло не так. Шкода.'; } },
      { t: 'Грати як завжди', f: s => 'Звичайний матч. Скаут поїхав, не попрощавшись.' },
    ],
  },
  {
    id: 'fixing', cond: s => s.age >= 18 && !isYouth(s),
    t: '🕴️ Підозріла пропозиція', x: 'Незнайомець пропонує €50 000 за жовту картку на першій хвилині наступного матчу.',
    c: [
      { t: 'Відмовитися і повідомити клуб', f: s => { s.fame += 5; s.coachRel += 6; return 'Клуб і поліція вдячні тобі. Чесна гра понад усе.'; } },
      { t: 'Відмовитися мовчки', f: s => 'Ти пішов геть.' },
      { t: 'Погодитися', f: s => { s.money += 50000; if (chance(0.4)) { s.ban = 6; s.fame -= 25; s.happy -= 25; s.coachRel -= 30; s.money -= 150000; log('⛔ Дискваліфікація на 6 місяців за участь у договірному матчі.', 'bad'); return 'Тебе викрили! Дискваліфікація і величезний штраф.'; } s.happy -= 8; return 'Ніхто не дізнався... поки що. Але совість гризе.'; } },
    ],
  },
  {
    id: 'charity', cond: s => s.money >= 3000,
    t: '❤️ Благодійність', x: 'Місцевий дитячий будинок просить допомоги.',
    c: [
      { t: 'Пожертвувати 10% статків', f: s => { s.money *= 0.9; s.fame += 5; s.happy += 8; return 'Діти щасливі. І ти теж.'; } },
      { t: 'Провести для дітей тренування', f: s => { s.energy -= 10; s.fame += 3; s.happy += 6; return 'Це був один із найкращих днів сезону.'; } },
      { t: 'Не цього разу', f: s => 'Ти відмовився.' },
    ],
  },
  {
    id: 'autograph', cond: s => s.fame >= 8,
    t: '✍️ Маленький фанат', x: 'Після матчу хлопчик у футболці з твоїм прізвищем просить автограф.',
    c: [
      { t: 'Розписатися і сфотографуватися', f: s => { s.happy += 4; s.fame += 2; return 'Фото розлетілося мережею.'; } },
      { t: 'Пройти повз — немає часу', f: s => { s.fame -= 3; return 'Відео, де ти ігноруєш дитину, набрало мільйони переглядів...'; } },
    ],
  },
  {
    id: 'newcoach', cond: s => !isYouth(s) && s.turn >= 3,
    t: '🔁 Новий тренер', x: 'Клуб звільнив головного тренера. Новий наставник починає з чистого аркуша.',
    c: [{ t: 'Доведу йому, чого я вартий', f: s => { s.coachRel = 50; s.captain = false; return 'Стосунки з тренером почнуться з нуля.'; } }],
  },
  {
    id: 'love', cond: s => s.age >= 16 && !s.partner,
    t: '💘 Кохання', x: 'Ти познайомився з людиною, з якою хочеться проводити кожну вільну хвилину.',
    c: [
      { t: 'Почати стосунки', f: s => { s.partner = true; s.happy += 15; return 'Ти щасливий!'; } },
      { t: 'Зараз лише футбол', f: s => { s.happy -= 4; s.coachRel += 2; return 'Ти обрав кар\'єру.'; } },
    ],
  },
  {
    id: 'breakup', cond: s => s.partner && s.age >= 17,
    t: '💔 Сварка', x: 'Твоя друга половинка скаржиться, що ти постійно на тренуваннях і зборах.',
    c: [
      { t: 'Взяти вихідний і провести день разом', f: s => { s.energy += 10; s.happy += 8; s.coachRel -= 3; return 'Ви помирилися.'; } },
      { t: 'Пояснити, що кар\'єра зараз важливіша', f: s => { if (chance(0.5)) { s.partner = false; s.happy -= 18; return 'Ви розійшлися...'; } s.happy -= 3; return 'Тебе зрозуміли, хоч і неохоче.'; } },
    ],
  },
  {
    id: 'veteran', cond: s => true,
    t: '👴 Порада ветерана', x: 'Досвідчений гравець команди пропонує після тренування позайматися з ним індивідуально.',
    c: [
      { t: 'Із задоволенням!', f: s => { const w = POSITIONS[s.pos].w; const k = ATTRS.slice().sort((a, b) => w[b.k] - w[a.k])[rint(0, 2)].k; const g = train(k, 1.4); s.energy -= 10; return `${ATTRS.find(a => a.k === k).n} +${g.toFixed(1)}.`; } },
      { t: 'Дякую, але я втомився', f: s => { s.energy += 5; return 'Ветеран лише знизав плечима.'; } },
    ],
  },
  {
    id: 'hate', cond: s => s.form < 45 && s.age >= 14,
    t: '📉 Хейт у мережі', x: 'Після невдалого матчу соцмережі заповнили образливі коментарі.',
    c: [
      { t: 'Ігнорувати', f: s => { s.happy -= 3; return 'Неприємно, але ти тримаєшся.'; } },
      { t: 'Різко відповісти хейтерам', f: s => { s.fame += 3; s.happy -= 4; s.coachRel -= 3; return 'Скандал розгорівся ще більше.'; } },
      { t: 'Видалити соцмережі на місяць', f: s => { s.happy += 4; s.fame -= 2; return 'Тиша і спокій. Голова чистіша.'; } },
    ],
  },
  {
    id: 'agent', cond: s => s.age >= 16 && !s.agent,
    t: '🧑‍💼 Агент', x: 'Відомий футбольний агент пропонує співпрацю за 10% від твоєї зарплати.',
    c: [
      { t: 'Підписати з агентом', f: s => { s.agent = true; return 'Тепер пропозиції від клубів будуть кращими.'; } },
      { t: 'Впораюсь сам', f: s => 'Ти вирішив поки обійтися без агента.' },
    ],
  },
  {
    id: 'captain', cond: s => !isYouth(s) && !s.captain && s.coachRel >= 72 && ovr(s) >= club(s).rep - 2 && s.age >= 21,
    t: '©️ Капітанська пов\'язка', x: 'Тренер пропонує тобі стати капітаном команди.',
    c: [
      { t: 'Це честь для мене!', f: s => { s.captain = true; s.fame += 5; s.happy += 6; log('©️ Тебе призначили капітаном команди!', 'gold'); return 'Ти — капітан!'; } },
      { t: 'Відмовитися — не хочу зайвого тиску', f: s => 'Тренер поважає твоє рішення.' },
    ],
  },
  {
    id: 'diet', cond: s => true,
    t: '🍔 Фастфуд', x: 'Клубний дієтолог радить відмовитися від фастфуду і солодкого.',
    c: [
      { t: 'Строга дієта', f: s => { s.attrs.phys += 0.8; s.happy -= 3; return 'Фізика +0.8. Але бургерів хочеться...'; } },
      { t: 'Іноді можна', f: s => { s.happy += 3; return 'Ти дозволяєш собі маленькі слабкості.'; } },
    ],
  },
  {
    id: 'game', cond: s => s.age <= 22,
    t: '🎮 Нова відеогра', x: 'Вийшла гра, яку ти чекав увесь рік. Друзі кличуть грати всю ніч.',
    c: [
      { t: 'Грати до ранку', f: s => { s.happy += 7; s.energy -= 15; return 'Круто, але тренування наступного дня — справжні тортури.'; } },
      { t: 'Година і спати', f: s => { s.happy += 2; s.energy += 3; return 'Розумний баланс.'; } },
    ],
  },
  {
    id: 'viral', cond: s => s.season.goals > 0 && s.age >= 15,
    t: '🚀 Вірусний гол', x: 'Відео твого гола набрало мільйони переглядів!',
    c: [{ t: 'Чудово!', f: s => { s.fame += 6; s.happy += 5; return '+6 популярності.'; } }],
  },
  {
    id: 'mentor', cond: s => s.age >= 29 && !isYouth(s),
    t: '🧑‍🏫 Наставник', x: 'Тренер просить тебе взяти під опіку молодого таланта з академії.',
    c: [
      { t: 'Звісно, допоможу', f: s => { s.coachRel += 6; s.happy += 4; s.education += 4; return 'Хлопець дивиться на тебе як на героя.'; } },
      { t: 'Мені б із собою розібратися', f: s => { s.coachRel -= 3; return 'Тренер розчарований.'; } },
    ],
  },
  {
    id: 'exam', cond: s => s.age >= 14 && s.age <= 17,
    t: '📝 Іспит', x: 'Важливий шкільний іспит припадає на день матчу.',
    c: [
      { t: 'Піти на іспит', f: s => { s.education += 9; s.coachRel -= 3; return 'Іспит складено на відмінно!'; } },
      { t: 'Піти на матч', f: s => { s.education -= 6; s.coachRel += 3; return 'Перездача буде влітку...'; } },
    ],
  },
  {
    id: 'injury', cond: s => s.injury === 0,
    t: '🤕 Невдале приземлення', x: 'На тренуванні ти невдало приземлився після стрибка.',
    c: [{ t: 'Ой...', f: s => { injure(pick([1, 1, 2])); return 'Доведеться трохи відпочити.'; } }],
  },
];

function sponsorSum(s) {
  return Math.round((2000 + s.fame * s.fame * 60 * (isYouth(s) ? 0.2 : 1)) / 100) * 100;
}

async function randomEvent() {
  const pool = EVENTS.filter(e => e.cond(S) && S.flags['ev_' + e.id] !== S.year);
  if (!pool.length) return;
  const e = pick(pool);
  S.flags['ev_' + e.id] = S.year;
  const text = typeof e.x === 'function' ? e.x(S) : e.x;
  const i = await modal(e.t, `<p>${text}</p>`, e.c.map((c, i) => ({ text: c.t, value: i })));
  const outcome = e.c[i].f(S);
  clampState();
  log(`${e.t}: ${outcome}`);
  await modal(e.t, `<p>${outcome}</p>`, [{ text: 'Далі', value: 1, cls: 'primary' }]);
}

/* ---------------- Кінець сезону ---------------- */
async function seasonEnd() {
  const c = club();
  const st = S.season;
  const avg = st.apps ? st.ratingSum / st.apps : 0;
  const seasonLabel = `${S.year}/${String(S.year + 1).slice(2)}`;
  const trophies = [];
  let html = '';

  // таблиця ліги
  const leagueClubs = CLUBS.filter(x => x.country === c.country);
  const myBoost = st.apps ? (avg - 6.6) * 3 * Math.min(1, st.minutes / 2400) : 0;
  const table = leagueClubs.map(x => ({ c: x, pts: (isYouth() ? x.rep * 0.4 + 40 : x.rep) + rnd(-7, 7) + (x.id === c.id ? myBoost : 0) }))
    .sort((a, b) => b.pts - a.pts);
  const place = table.findIndex(r => r.c.id === c.id) + 1;
  const compName = isYouth() ? `Юнацька ліга U-${S.age + 1}` : COUNTRIES[c.country].league;

  html += `<p><b>${seasonLabel}</b> · ${esc(clubLabel())}</p>`;
  html += `<div class="stat-big"><div><b>${st.apps}</b><span>матчів</span></div><div><b>${st.goals}</b><span>голів</span></div><div><b>${st.assists}</b><span>асистів</span></div></div>`;
  html += `<p>Середня оцінка: <b>${avg ? avg.toFixed(2) : '—'}</b> · Місце в лізі: <b>${place}</b> з ${table.length}</p>`;
  html += `<div class="tablewrap"><table><tr><th>#</th><th class="l">${esc(compName)}</th></tr>${table.map((r, i) => `<tr class="${r.c.id === c.id ? 'me' : ''}"><td>${i + 1}</td><td class="l">${esc(r.c.name)}</td></tr>`).join('')}</table></div>`;

  const played = st.apps >= (isYouth() ? 10 : 12);
  if (place === 1 && played) trophies.push(`🏆 ${compName}`);
  // кубок
  const cupP = isYouth() ? 0.12 + (c.rep - 60) / 200 : clamp(0.04 + (c.rep - 65) / 150, 0.02, 0.3);
  if (played && chance(cupP + Math.max(0, avg - 7) * 0.05)) trophies.push(isYouth() ? '🥇 Юнацький кубок країни' : `🏆 Кубок країни (${COUNTRIES[c.country].n})`);
  // єврокубки
  if (!isYouth() && played && c.rep >= 80 && place <= 4) {
    const p = clamp((c.rep - 80) / 70 + Math.max(0, avg - 7) * 0.06, 0.01, 0.35);
    if (chance(p)) trophies.push('🏆 Ліга Чемпіонів');
  } else if (!isYouth() && played && place <= 3 && chance(0.08)) {
    trophies.push('🏆 Ліга Європи');
  }

  // індивідуальні нагороди
  const awards = [];
  if (isYouth()) {
    if (played && avg >= 7.8) awards.push(`🌟 Найкращий гравець юнацької ліги U-${S.age + 1}`);
    if (st.goals >= 22) awards.push('👟 Найкращий бомбардир юнацької ліги');
  } else {
    const leagueTopScorer = rint(17, 27) + (c.rep >= 85 ? 2 : 0);
    if (st.goals >= leagueTopScorer) awards.push(`👟 Найкращий бомбардир (${COUNTRIES[c.country].n})`);
    if (played && avg >= 7.55 && st.apps >= 25) awards.push(`🌟 Гравець року (${COUNTRIES[c.country].n})`);
    if (S.age <= 21 && played && avg >= 7.2 && c.rep >= 80) awards.push('👶 Найкращий молодий гравець Європи');
    const o = ovr();
    const big = trophies.length;
    if (played && o >= 87 && avg >= 7.7 && c.rep >= 85) {
      const p = clamp((o - 86) * 0.06 + (avg - 7.7) * 0.4 + big * 0.12 + (st.goals > 30 ? 0.15 : 0), 0, 0.85);
      if (chance(p)) awards.push('🟡 ЗОЛОТИЙ М\'ЯЧ');
    }
  }

  // збірна
  const natHtml = nationalTeam(avg);
  if (natHtml.trophy) trophies.push(natHtml.trophy);

  const allNew = [...trophies, ...awards];
  for (const t of allNew) {
    S.trophies.push({ t, season: seasonLabel, club: c.name });
    log(`${t} — ${seasonLabel}!`, 'gold');
  }
  S.fame += trophies.length * 4 + awards.length * 6;
  if (allNew.length) S.happy += 10;
  if (allNew.length) html += `<h3 class="mt">Трофеї та нагороди</h3>` + allNew.map(t => `<div class="trophy gold-t">${t}</div>`).join('');
  if (natHtml.html) html += `<h3 class="mt">Збірна</h3>${natHtml.html}`;

  // історія
  S.history.push({
    season: seasonLabel, age: S.age, club: clubLabel(), apps: st.apps, goals: st.goals, assists: st.assists,
    avg: avg ? avg.toFixed(2) : '—', ovr: ovr(), place, trophies: allNew.length,
  });
  if (!isYouth()) {
    S.career.apps += st.apps; S.career.goals += st.goals; S.career.assists += st.assists; S.career.seasons++;
  } else {
    S.career.youthGoals = (S.career.youthGoals || 0) + st.goals;
  }

  await modal(`📊 Підсумки сезону ${seasonLabel}`, html, [{ text: 'Далі', value: 1, cls: 'primary' }]);

  // старіння та розвиток
  S.age++;
  S.year++;
  S.turn = 0;
  const before = ovr();
  if (S.age >= 30) {
    const decl = (S.age - 29) * 0.7;
    for (const a of ATTRS) {
      const m = a.k === 'pace' || a.k === 'phys' ? 1.4 : a.k === 'pass' ? 0.5 : 0.9;
      S.attrs[a.k] -= decl * m * rnd(0.5, 1.5);
    }
  }
  clampState();
  const after = ovr();
  if (after < before) log(`📉 Вік дається взнаки: OVR ${before} → ${after}.`, 'bad');

  S.season = newSeasonStats();
  S.energy = 100;
  S.form = clamp(S.form * 0.5 + 30, 30, 80);

  // примусове завершення
  if (S.age >= 41 || (S.age >= 33 && ovr() < 50)) {
    await modal('Кінець шляху', '<p>Тіло більше не дозволяє грати на професійному рівні. Час завершувати кар\'єру.</p>', [{ text: 'Завершити кар\'єру', value: 1, cls: 'primary' }]);
    endCareer('Вік і здоров\'я змусили завершити кар\'єру.');
    return;
  }

  await transferWindow(avg);
  S.flags.scout = false;
  S.captain = S.captain && S.lastClub === S.clubId;
  S.lastClub = S.clubId;
  log(`📅 Новий сезон ${S.year}/${String(S.year + 1).slice(2)}. Тобі ${S.age} ${plural(S.age, 'рік', 'роки', 'років')}.`);
}

function nationalTeam(avg) {
  const cc = COUNTRIES[S.country];
  const o = ovr();
  let html = '', trophy = null;
  if (S.age >= 15 && S.age <= 20 && o >= expYouth(Math.min(S.age, 17)) + 3 + (S.age > 17 ? (S.age - 17) * 4 : 0)) {
    const caps = rint(3, 6);
    S.nat.youthCaps += caps;
    html += `<p>Тебе викликали до юнацької збірної ${cc.n} U-${Math.min(S.age + 1, 21)}: ${caps} ${plural(caps, 'матч', 'матчі', 'матчів')}.</p>`;
  }
  if (S.age >= 17 && o >= cc.nat - (S.fame > 60 ? 2 : 0)) {
    const caps = rint(4, 9);
    const g = poisson(caps * 0.42 * POSITIONS[S.pos].goal * Math.exp((o - cc.nat) / 14));
    if (S.nat.caps === 0) log(`${cc.f} Дебют за національну збірну ${cc.n}!`, 'gold');
    S.nat.caps += caps; S.nat.goals += g;
    S.fame += 3;
    html += `<p>${cc.f} Національна збірна: ${caps} ${plural(caps, 'матч', 'матчі', 'матчів')}, ${g} ${plural(g, 'гол', 'голи', 'голів')}.</p>`;
    const endYear = S.year + 1;
    const tour = endYear % 4 === 2 ? 'Чемпіонат світу' : endYear % 4 === 0 ? 'Чемпіонат Європи' : null;
    if (tour) {
      const p = clamp(cc.win + (o - cc.nat) * 0.012 + Math.max(0, avg - 7.2) * 0.04, 0.01, 0.45);
      if (chance(p)) { trophy = `🌍 ${tour} ${endYear} зі збірною ${cc.n}`; html += `<p class="gold-t">Збірна виграла ${tour}!</p>`; }
      else html += `<p>${tour} ${endYear}: збірна вибула на стадії ${pick(['групи', '1/8 фіналу', 'чвертьфіналу', 'півфіналу'])}.</p>`;
    }
  }
  return { html, trophy };
}

/* ---------------- Трансфери ---------------- */
function makeOffer(cl, o) {
  const wage = Math.round(wageFor(o, cl) * (S.agent ? 1.2 : 1) * rnd(0.9, 1.15) / 1000) * 1000;
  const years = S.age >= 31 ? rint(1, 2) : rint(2, 5);
  return { clubId: cl.id, wage, years };
}

function offerCandidates(lo, hi, excl) {
  return CLUBS.filter(x => x.id !== excl && x.rep >= lo && x.rep <= hi);
}

async function transferWindow(avg) {
  const o = ovr();
  const c = club();
  const perf = (avg ? avg - 6.8 : -1) * 4 + (S.flags.scout ? 3 : 0) + (S.agent ? 2 : 0) + S.fame / 25;

  if (isYouth()) {
    if (S.age < 17) {
      // перехід в іншу академію
      const offers = [];
      if (avg >= 7.0 && o > expYouth(S.age) + 3 || S.flags.scout) {
        let pool = offerCandidates(c.rep + 2, c.rep + 15 + perf, c.id).filter(x => x.country === S.country || (S.age >= 15 && chance(0.5)));
        pool = pool.sort(() => Math.random() - 0.5).slice(0, rint(1, 2));
        pool.forEach(x => offers.push({ clubId: x.id }));
      }
      if (!offers.length) return;
      const html = `<p>Твою гру помітили! Інші академії хочуть тебе до себе.</p>` +
        offers.map(of => { const x = clubById(of.clubId); return `<div class="offer"><div class="t">${COUNTRIES[x.country].f} Академія «${esc(x.name)}»</div><div class="s">Рівень клубу: ${x.rep}. Кращі тренери, але й сильніша конкуренція.</div></div>`; }).join('');
      const v = await modal('🎒 Запрошення до академії', html, [
        ...offers.map((of, i) => ({ text: `Перейти в «${clubById(of.clubId).name}»`, value: i, cls: 'primary' })),
        { text: `Залишитися в «${c.name}»`, value: -1 },
      ]);
      if (v >= 0) {
        S.clubId = offers[v].clubId; S.coachRel = 50;
        log(`🎒 Перехід до академії «${club().name}».`, 'good');
      }
      return;
    }
    // 17 років — перший професійний контракт
    S.stage = 'pro';
    const offers = [];
    if (o >= c.rep - 18 + rnd(-3, 3)) offers.push(makeOffer(c, o));
    let pool = offerCandidates(o - 10, o + 8 + perf, c.id);
    pool = pool.sort(() => Math.random() - 0.5).slice(0, rint(1, 3));
    pool.forEach(x => offers.push(makeOffer(x, o)));
    if (!offers.length) {
      const low = CLUBS.slice().sort((a, b) => a.rep - b.rep).filter(x => x.country === S.country).slice(0, 2);
      low.forEach(x => offers.push(makeOffer(x, o)));
    }
    const intro = offers[0].clubId === c.id
      ? `<p>Тобі 17! Академія «${esc(c.name)}» пропонує перший професійний контракт.</p>`
      : `<p>Тобі 17. На жаль, «${esc(c.name)}» не пропонує тобі контракт. Але є інші варіанти:</p>`;
    const v = await modal('✍️ Перший професійний контракт', intro + offersHtml(offers), offers.map((of, i) => ({ text: `Підписати з «${clubById(of.clubId).name}»`, value: i, cls: i === 0 ? 'primary' : '' })));
    signContract(offers[v], true);
    return;
  }

  // професіонал
  if (S.contract) S.contract.years--;
  const expired = !S.contract || S.contract.years <= 0;
  const offers = [];
  const hi = o + 3 + perf;
  let pool = offerCandidates(Math.max(40, o - 14), hi, c.id);
  const n = clamp(Math.round(rnd(0, 2) + perf / 3 + (expired ? 1 : 0)), 0, 4);
  pool = pool.sort((a, b) => (b.rep + rnd(-10, 10)) - (a.rep + rnd(-10, 10))).slice(0, n);
  pool.forEach(x => offers.push(makeOffer(x, o)));

  let renew = null;
  if (expired) {
    if (o >= c.rep - 9) renew = makeOffer(c, o);
  }

  if (!offers.length && !renew && !expired) return; // тиша на ринку

  if (expired && !offers.length && !renew) {
    // вільний агент
    const low = offerCandidates(0, o + 4, c.id).sort((a, b) => b.rep - a.rep).slice(0, 2);
    if (!low.length || (S.age >= 34 && chance(0.6))) {
      await modal('Без клубу', '<p>Твій контракт завершився, і жоден клуб не пропонує нову угоду.</p>', [{ text: 'Завершити кар\'єру', value: 1, cls: 'primary' }]);
      endCareer('Після закінчення контракту не знайшлося нового клубу.');
      return;
    }
    low.forEach(x => offers.push(makeOffer(x, o)));
  }

  let intro = '';
  if (expired) intro = renew ? `<p>Твій контракт з «${esc(c.name)}» завершився. Клуб пропонує продовження:</p>${offersHtml([renew])}` : `<p>Твій контракт з «${esc(c.name)}» завершився, і клуб не продовжує угоду.</p>`;
  else intro = `<p>Контракт з «${esc(c.name)}»: ще ${S.contract.years} ${plural(S.contract.years, 'рік', 'роки', 'років')}, ${money(S.contract.wage)}/рік.</p>`;
  if (offers.length) intro += `<h3 class="mt">Пропозиції інших клубів</h3>${offersHtml(offers)}`;
  intro += `<p class="muted">Твоя ринкова вартість: ${money(marketValue())}</p>`;

  const buttons = offers.map((of, i) => ({ text: `Перейти в «${clubById(of.clubId).name}»`, value: i }));
  if (!expired) buttons.push({ text: `Залишитися в «${c.name}»`, value: -1, cls: 'primary' });
  if (renew) buttons.push({ text: `Продовжити контракт з «${c.name}»`, value: -2, cls: 'primary' });

  const v = await modal('📝 Трансферне вікно', intro, buttons);
  if (v === -1) return;
  if (v === -2) { signContract(renew, false); return; }
  signContract(offers[v], false);
}

function offersHtml(offers) {
  return offers.map(of => {
    const x = clubById(of.clubId);
    const o = ovr();
    const role = o >= x.rep + 2 ? 'зірка команди' : o >= x.rep - 4 ? 'основний склад' : o >= x.rep - 9 ? 'ротація' : 'запасний';
    return `<div class="offer"><div class="t">${COUNTRIES[x.country].f} ${esc(x.name)} <span class="muted">(${x.rep})</span></div>
      <div class="s">${money(of.wage)}/рік · ${of.years} ${plural(of.years, 'рік', 'роки', 'років')} · роль: ${role}</div></div>`;
  }).join('');
}

function signContract(of, first) {
  const prev = S.clubId;
  S.clubId = of.clubId;
  S.contract = { wage: of.wage, years: of.years };
  if (prev !== of.clubId) { S.coachRel = 50; S.captain = false; }
  const c = club();
  if (first) log(`✍️ Перший професійний контракт з «${c.name}»: ${money(of.wage)}/рік на ${of.years} ${plural(of.years, 'рік', 'роки', 'років')}.`, 'gold');
  else if (prev !== of.clubId) log(`✈️ Трансфер у «${c.name}» (${COUNTRIES[c.country].n}): ${money(of.wage)}/рік.`, 'gold');
  else log(`✍️ Новий контракт з «${c.name}»: ${money(of.wage)}/рік.`, 'good');
  if (prev !== of.clubId && c.country !== club({ clubId: prev }).country) S.happy -= 5;
}

function clubLabel(s = S) {
  const c = club(s);
  return isYouth(s) ? `Академія «${c.name}» U-${s.age + 1}` : c.name;
}

/* ---------------- Кінець кар'єри ---------------- */
function legacyScore() {
  const big = S.trophies.length;
  const gb = S.trophies.filter(t => t.t.includes('ЗОЛОТИЙ')).length;
  return Math.round(S.career.goals * 1.5 + S.career.assists + S.career.apps * 0.3 + big * 25 + gb * 150 + S.nat.caps * 1.5 + S.fame * 2);
}
function legacyTitle(sc) {
  if (sc >= 2500) return '🐐 Найвеличніший в історії';
  if (sc >= 1500) return '👑 Легенда світового футболу';
  if (sc >= 900) return '⭐ Зірка світового рівня';
  if (sc >= 500) return '🏅 Відомий професіонал';
  if (sc >= 250) return '👍 Міцний професіонал';
  if (sc >= 100) return '🙂 Гравець, якого пам\'ятають у клубі';
  return '🌱 Мрія, що не до кінця збулася';
}
function afterCareer() {
  if (S.fame >= 70 && S.education >= 60) return 'Після кар\'єри ти став головним тренером великого клубу.';
  if (S.fame >= 60) return 'Після кар\'єри ти став популярним телеекспертом.';
  if (S.education >= 70) return 'Ти здобув вищу освіту і став спортивним директором клубу.';
  if (S.education >= 50) return 'Ти відкрив власну футбольну школу для дітей.';
  if (S.money >= 1e6) return 'Ти вклав зароблені гроші в бізнес і живеш у своє задоволення.';
  return 'Ти повернувся в рідне місто і тренуєш дітей у місцевій ДЮСШ.';
}

function endCareer(reason) {
  S.retired = true;
  S.endReason = reason;
  log(`👋 Кар'єру завершено у ${S.age} ${plural(S.age, 'рік', 'роки', 'років')}.`, 'gold');
  save();
  showEnd();
}

function showEnd() {
  const sc = legacyScore();
  const gb = S.trophies.filter(t => t.t.includes('ЗОЛОТИЙ')).length;
  $('end-content').innerHTML = `
    <div class="center"><div style="font-size:56px">🏟️</div>
    <h1>${esc(S.name)}</h1>
    <p class="muted">${esc(S.endReason || '')}</p>
    <h2>${legacyTitle(sc)}</h2>
    <p>Очки спадщини: <b>${sc}</b></p></div>
    <div class="stat-big">
      <div><b>${S.career.apps}</b><span>матчів</span></div>
      <div><b>${S.career.goals}</b><span>голів</span></div>
      <div><b>${S.career.assists}</b><span>асистів</span></div>
      <div><b>${S.trophies.length}</b><span>трофеїв/нагород</span></div>
      <div><b>${S.nat.caps}</b><span>матчів за збірну</span></div>
      <div><b>${gb}</b><span>Золотих м'ячів</span></div>
    </div>
    <p>💰 Статки: <b>${money(S.money)}</b> · ⭐ Популярність: <b>${Math.round(S.fame)}</b></p>
    <p>${afterCareer()}</p>
    <h3 class="mt">Історія сезонів</h3>${historyTable()}
    <h3 class="mt">Трофеї</h3>${trophiesHtml()}
    <button class="btn primary big" id="btn-again">Почати нову кар'єру</button>`;
  show('end');
  $('btn-again').onclick = () => { localStorage.removeItem(SAVE_KEY); S = null; initStart(); show('start'); };
}

function historyTable() {
  if (!S.history.length) return '<p class="muted">Поки що порожньо.</p>';
  return `<div class="tablewrap"><table>
    <tr><th>Сезон</th><th>Вік</th><th class="l">Клуб</th><th>І</th><th>Г</th><th>А</th><th>Оц.</th><th>OVR</th><th>🏆</th></tr>
    ${S.history.map(h => `<tr><td>${h.season}</td><td>${h.age}</td><td class="l">${esc(h.club)}</td><td>${h.apps}</td><td>${h.goals}</td><td>${h.assists}</td><td>${h.avg}</td><td>${h.ovr}</td><td>${h.trophies || ''}</td></tr>`).join('')}
  </table></div>`;
}
function trophiesHtml() {
  if (!S.trophies.length) return '<p class="muted">Трофеїв поки немає. Все попереду!</p>';
  return S.trophies.map(t => `<div class="trophy">${t.t} <span class="muted">· ${t.season} · ${esc(t.club)}</span></div>`).join('');
}

/* ---------------- Магазин ---------------- */
async function openShop() {
  for (;;) {
    const html = `<p>Гроші: <b>${money(S.money)}</b></p>` + SHOP.map(it => `<div class="offer"><div class="t">${it.n} — ${money(it.p)} ${S.owned[it.id] ? '✅' : ''}</div><div class="s">${it.d}</div></div>`).join('');
    const btns = SHOP.filter(it => !S.owned[it.id]).map(it => ({ text: `Купити: ${it.n} (${money(it.p)})`, value: it.id, disabled: S.money < it.p }));
    btns.push({ text: 'Закрити', value: null, cls: 'ghost' });
    const id = await modal('🛍️ Магазин', html, btns);
    if (!id) break;
    const it = SHOP.find(x => x.id === id);
    if (S.money < it.p) continue;
    S.money -= it.p; S.owned[id] = true; it.eff(S);
    clampState();
    log(`🛍️ Купівля: ${it.n} за ${money(it.p)}.`);
    save(); render();
  }
}

/* ---------------- Модальне вікно ---------------- */
let busy = false;
function modal(title, html, buttons) {
  return new Promise(resolve => {
    $('modal-title').textContent = title;
    $('modal-body').innerHTML = html;
    const box = $('modal-buttons');
    box.innerHTML = '';
    for (const b of buttons) {
      const el = document.createElement('button');
      el.className = 'btn ' + (b.cls || '');
      el.textContent = b.text;
      if (b.disabled) el.disabled = true;
      el.onclick = () => { $('modal').classList.add('hidden'); resolve(b.value); };
      box.appendChild(el);
    }
    $('modal').classList.remove('hidden');
    $('modal').querySelector('.modal-box').scrollTop = 0;
  });
}

/* ---------------- Збереження ---------------- */
function save() { if (S) localStorage.setItem(SAVE_KEY, JSON.stringify(S)); }
function load() {
  try { const d = JSON.parse(localStorage.getItem(SAVE_KEY)); return d && d.v === 1 ? d : null; }
  catch (e) { return null; }
}

/* ---------------- Рендер ---------------- */
function show(name) {
  for (const n of ['start', 'game', 'end']) $('screen-' + n).classList.toggle('hidden', n !== name);
  window.scrollTo(0, 0);
}

function bar(label, v, color) {
  return `<div class="bar"><div class="lbl"><span>${label}</span><span>${Math.round(v)}</span></div><div class="track"><div class="fill" style="width:${clamp(v, 0, 100)}%;background:${color}"></div></div></div>`;
}
const colorFor = v => v >= 65 ? 'var(--accent)' : v >= 35 ? 'var(--accent2)' : 'var(--bad)';

function render() {
  if (!S || S.retired) return;
  const c = club();
  const pos = POSITIONS[S.pos];
  const cc = COUNTRIES[S.country];
  $('g-avatar').textContent = S.injury > 0 ? '🤕' : S.ban > 0 ? '⛔' : pos.icon;
  $('g-name').textContent = S.name + (S.captain ? ' ©️' : '');
  $('g-meta').textContent = `${S.age} ${plural(S.age, 'рік', 'роки', 'років')} · ${pos.n} · ${cc.f} ${cc.n}`;
  $('g-ovr').textContent = ovr();
  $('g-club').textContent = `${COUNTRIES[c.country].f} ${clubLabel()}`;
  const y = S.turn >= 5 ? S.year + 1 : S.year;
  let date = `${MONTHS[S.turn]} ${y} · Сезон ${S.year}/${String(S.year + 1).slice(2)} · місяць ${S.turn + 1}/${TURNS_PER_SEASON}`;
  if (S.injury > 0) date += ` · 🚑 травма (${S.injury} міс.)`;
  if (S.ban > 0) date += ` · ⛔ дискваліфікація (${S.ban} міс.)`;
  $('g-date').textContent = date;

  $('g-bars').innerHTML =
    bar('⚡ Енергія', S.energy, colorFor(S.energy)) +
    bar('📈 Форма', S.form, colorFor(S.form)) +
    bar('😊 Щастя', S.happy, colorFor(S.happy)) +
    bar('🤝 Тренер', S.coachRel, colorFor(S.coachRel)) +
    bar('⭐ Популярність', S.fame, 'var(--blue)') +
    bar('📚 Освіта', S.education, 'var(--blue)');

  const w = pos.w;
  $('g-attrs').innerHTML = ATTRS.map(a => {
    const v = S.attrs[a.k];
    return `<div class="attr"><span>${a.i}</span><span>${a.n} ${w[a.k] >= .2 ? '<span class="key">★</span>' : ''}</span><span class="v">${Math.floor(v)}</span>
      <span></span><div class="track"><div class="fill" style="width:${v}%"></div></div></div>`;
  }).join('') + `<p class="muted" style="font-size:12px;margin:8px 0 0">★ — ключові для позиції. Потенціал за оцінкою скаутів: ${potentialStars()}</p>`;

  const st = S.season;
  const avg = st.apps ? (st.ratingSum / st.apps).toFixed(2) : '—';
  $('g-season').innerHTML = [
    ['Матчі', st.apps], ['Голи', st.goals], ['Асисти', st.assists], ['Сер. оцінка', avg],
  ].map(([k, v]) => `<div class="kv"><span>${k}</span><b>${v}</b></div>`).join('');

  const rows = [
    ['💰 Гроші', money(S.money)],
    ['📝 Контракт', S.contract ? `${money(S.contract.wage)}/рік, ${S.contract.years} р.` : 'немає (юнак)'],
    ['💎 Вартість', money(marketValue())],
    ['⚽ Голи (проф.)', S.career.goals],
    ['🏆 Трофеї', S.trophies.length],
  ];
  if (S.nat.caps) rows.push([`${cc.f} Збірна`, `${S.nat.caps} м., ${S.nat.goals} г.`]);
  $('g-career').innerHTML = rows.map(([k, v]) => `<div class="kv"><span>${k}</span><b>${v}</b></div>`).join('');

  $('g-actions').innerHTML = '';
  for (const a of actionList()) {
    const b = document.createElement('button');
    b.className = 'action';
    b.innerHTML = `<span class="t">${a.t}</span><span class="d">${a.d}</span>`;
    if ((a.id === 'train' || a.id === 'intense') && S.injury > 0) b.disabled = true;
    b.onclick = () => doAction(a.id);
    $('g-actions').appendChild(b);
  }

  $('g-log').innerHTML = S.log.map(e => `<div class="e ${e.cls}"><span class="when">${e.when}</span>${esc(e.text)}</div>`).join('');
}

function potentialStars() {
  // неточна оцінка скаутів
  if (!S.flags.potEst) S.flags.potEst = clamp(S.potential + rint(-6, 6), 40, 99);
  const n = clamp(Math.round((S.flags.potEst - 50) / 9), 1, 5);
  return '★'.repeat(n) + '☆'.repeat(5 - n);
}

/* ---------------- Старт ---------------- */
const pickState = { pos: 'ST', country: 'UA', academy: null };

function initStart() {
  const chips = (el, items, key, onPick) => {
    el.innerHTML = '';
    for (const [id, label] of items) {
      const b = document.createElement('button');
      b.className = 'chip' + (pickState[key] === id ? ' on' : '');
      b.innerHTML = label;
      b.onclick = () => { pickState[key] = id; initStart(); if (onPick) onPick(); };
      el.appendChild(b);
    }
  };
  chips($('in-pos'), Object.entries(POSITIONS).map(([k, p]) => [k, `${p.icon} ${p.n}`]), 'pos');
  chips($('in-country'), Object.entries(COUNTRIES).map(([k, c]) => [k, `${c.f} ${c.n}`]), 'country', () => { pickState.academy = null; initStart(); });
  const home = CLUBS.filter(c => c.country === pickState.country);
  if (!pickState.academy || !home.find(c => c.id === pickState.academy)) pickState.academy = home[home.length - 1].id;
  chips($('in-academy'), home.slice().reverse().map(c => [c.id, `${esc(c.name)} <small>· рівень ${c.rep} ${c.rep >= 85 ? '· дуже висока конкуренція' : c.rep <= 60 ? '· легше потрапити в основу' : ''}</small>`]), 'academy');
  $('btn-continue').classList.toggle('hidden', !load());
}

function startGame() {
  const name = $('in-name').value.trim() || 'Андрій Коваленко';
  S = createPlayer(name, pickState.pos, pickState.country, pickState.academy);
  log(`👶 ${name}, 11 років, приходить в академію «${club().name}». Мрія — стати професійним футболістом!`, 'gold');
  save();
  show('game');
  render();
  modal('Ласкаво просимо!', `<p>Тобі <b>11 років</b>, і ти щойно потрапив до академії «${esc(club().name)}».</p>
    <p>Кожен хід — це один місяць. Обирай, чим займатися: тренування, відпочинок, навчання, друзі. Між цим ти граєш матчі, а життя підкидає несподівані ситуації.</p>
    <p>У 17 років на тебе чекає перший професійний контракт — якщо ти будеш достатньо добрим.</p>
    <p class="muted">Слідкуй за енергією: втомлений гравець гірше грає і частіше травмується.</p>`, [{ text: 'Вперед! ⚽', value: 1, cls: 'primary' }]);
}

function continueGame() {
  S = load();
  if (!S) return;
  if (S.retired) { showEnd(); return; }
  show('game');
  render();
}

$('btn-start').onclick = startGame;
$('btn-continue').onclick = continueGame;
$('btn-shop').onclick = () => { if (!busy) openShop(); };
$('btn-history').onclick = () => modal('📜 Історія сезонів', historyTable(), [{ text: 'Закрити', value: 1 }]);
$('btn-trophies').onclick = () => modal('🏆 Трофеї та нагороди', trophiesHtml() + `<p class="muted mt">${S.nat.youthCaps ? `Матчів за юнацькі збірні: ${S.nat.youthCaps}. ` : ''}${S.nat.caps ? `За національну збірну: ${S.nat.caps} матчів, ${S.nat.goals} голів.` : ''}</p>`, [{ text: 'Закрити', value: 1 }]);
$('btn-new').onclick = async () => {
  if (busy) return;
  const ok = await modal('Нова гра?', '<p>Поточний прогрес буде втрачено.</p>', [{ text: 'Так, почати заново', value: true, cls: 'danger' }, { text: 'Скасувати', value: false }]);
  if (ok) { localStorage.removeItem(SAVE_KEY); S = null; initStart(); show('start'); }
};

initStart();
if (load()) continueGame();
