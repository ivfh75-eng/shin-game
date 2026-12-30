(() => {
  'use strict';

  if (typeof THREE === 'undefined' || !window.WORLD || !window.CHAR || !window.SFX || !window.SKILLS) {
    document.body.innerHTML =
      '<div style="display:flex;height:100%;align-items:center;justify-content:center;padding:24px;text-align:center;">' +
      'Не удалось загрузить модули игры. Проверь, что сохранены все 7 файлов: index.html, style.css, audio.js, character.js, world.js, skills.js и main.js.</div>';
    return;
  }

  const {
    WORLD_SIZE, VILLAGE_CENTER, VILLAGE_RADIUS, DOME_HEIGHT, TERRAIN_CHUNK_SIZE, OUTDOOR_POLYGONS,
    LOCATIONS, WORLD_MAP_GEO, SpatialColliderGrid, resolveDomeCollision, getDomeSurfaceAt,
    isInGatehouseZone, applyTextureFiltering,
    setActiveLand, getActiveLand, getNorthRiverZ, getSouthRiverZ, drawEmblem,
    getWaterHeight, getSurfaceHeight, getSurfaceType,
    generateTerrainChunk, generateWildChunk, generateVillageZone,
    buildBridgesGroup, buildSkyAndClouds, animateEnvironment, animateDummies,
    findClimbableWall, clipCameraRay
  } = window.WORLD;

  const { OPTIONS, DEFAULT_APPEARANCE, createShinobi, disposeShinobi, animateShinobi } = window.CHAR;
  const { getSkillById, getSkillsForOwner, SkillEngine } = window.SKILLS;
  const SFX = window.SFX;

  // ==================== АТМОСФЕРНАЯ ЗАСТАВКА ПРИ ВХОДЕ ====================
  const introSplash = document.getElementById('introSplash');
  if (introSplash) {
    const hideSplash = () => introSplash.classList.add('hide');
    setTimeout(hideSplash, 1450);
    introSplash.addEventListener('click', hideSplash, { once: true });
    introSplash.addEventListener('touchstart', hideSplash, { passive: true, once: true });
  }

  // ==================== БАЗА ДАННЫХ: СТИХИИ, 9 РОДОСЛОВНЫХ, ОРУЖИЕ, РЕЖИМЫ ====================
  const MAX_LEVEL = 200;
  const POINTS_PER_LEVEL = 9;
  const STAT_CAP = 500;

  const ELEMENTS = [
    { name: 'Огонь', kanji: '火', sub: 'Катон', color: '#e0533c' },
    { name: 'Вода', kanji: '水', sub: 'Суйтон', color: '#3b9ad9' },
    { name: 'Ветер', kanji: '風', sub: 'Футон', color: '#63c79e' },
    { name: 'Земля', kanji: '土', sub: 'Дотон', color: '#c49450' },
    { name: 'Молния', kanji: '雷', sub: 'Райтон', color: '#e0c844' }
  ];

  const BLOODLINES = [
    { name: 'Инузука',  kanji: '犬', sub: 'Редкая',      color: '#c9884c' },
    { name: 'Абураме',  kanji: '蟲', sub: 'Редкая',      color: '#5f8a64' },
    { name: 'Нара',     kanji: '影', sub: 'Редкая',      color: '#8f82bf' },
    { name: 'Яманака',  kanji: '心', sub: 'Обычная',     color: '#d98ab8' },
    { name: 'Сарутоби', kanji: '猿', sub: 'Эпическая',   color: '#db6c3d' },
    { name: 'Хьюга',    kanji: '白', sub: 'Эпическая',   color: '#d5dfeb' },
    { name: 'Узумаки',  kanji: '渦', sub: 'Эпическая',   color: '#e0483e' },
    { name: 'Учиха',    kanji: '写', sub: 'Легендарная', color: '#d63333' },
    { name: 'Акимичи',  kanji: '蝶', sub: 'Эпическая',   color: '#e87ac4' }
  ];

  const WEAPONS_CATALOG = [
    { id: 'none', name: 'Рукопашный бой', type: 'owned', bonus: 0, desc: 'Классическое тайдзюцу шиноби без оружия.' },
    { id: 'kunai', name: 'Кунай шиноби', type: 'owned', bonus: 6, desc: 'Базовый стальной клинок для быстрых атак.' },
    { id: 'tanto', name: 'Танто', type: 'shop', bonus: 14, price: 350, desc: 'Короткий меч АНБУ. Продаётся в оружейной лавке.' },
    { id: 'katana', name: 'Катана', type: 'shop', bonus: 22, price: 800, desc: 'Сбалансированный клинок. Продаётся в кузнице.' },
    { id: 'dual_blades', name: 'Парные клинки', type: 'shop', bonus: 28, price: 1400, desc: 'Два быстрых меча. Продаётся в оружейной лавке.' },
    { id: 'bo_staff', name: 'Шест Бо', type: 'shop', bonus: 20, price: 650, desc: 'Боевой шест с оковками. Продаётся в кузнице.' },
    { id: 'crimson_katana', name: 'Алая Катана', type: 'sealed', bonus: 46, source: 'Босс / Свиток', desc: 'Запечатанный клинок. Выбивается из боссов или свитков.' },
    { id: 'thunder_fang', name: 'Клинки Грома', type: 'sealed', bonus: 52, source: 'Босс / Свиток', desc: 'Парные грозовые мечи под древней печатью.' },
    { id: 'kage_greatsword', name: 'Великий Меч Каге', type: 'sealed', bonus: 60, source: 'Босс / Свиток', desc: 'Легендарный тяжёлый клинок. Скрыт печатью.' }
  ];

  const MODES_CATALOG = [
    {
      id: 'bl_uchiha', kind: 'bloodline', reqBloodline: 'Учиха',
      name: 'Шаринган', kanji: '写', color: '#e0342e', colorHex: 0xe0342e, eyeHex: 0xff2222,
      stageNames: ['1 Томоэ', '2 Томоэ', '3 Томоэ'],
      stageBuffs: [
        { ninjutsu: 60,  taijutsu: 50,  chakra: 45,  health: 25 },
        { ninjutsu: 130, taijutsu: 115, chakra: 95,  health: 60 },
        { ninjutsu: 230, taijutsu: 215, chakra: 175, health: 120 }
      ],
      drainMana: 4.5,
      combos: ['Алый Разряд', 'Иллюзорный Импульс', 'Восходящий Удар Томоэ'],
      desc: 'Пробуждение глаз клана Учиха. С 3-м Томоэ раскрывает полный боевой потенциал.'
    },
    {
      id: 'bl_hyuga', kind: 'bloodline', reqBloodline: 'Хьюга',
      name: 'Бьякуган', kanji: '白', color: '#d5dfeb', colorHex: 0xd5dfeb, eyeHex: 0xeef6ff,
      stageNames: ['Пробуждение', 'Мягкий Кулак'],
      stageBuffs: [
        { ninjutsu: 75,  taijutsu: 125, chakra: 90,  health: 55 },
        { ninjutsu: 155, taijutsu: 245, chakra: 190, health: 115 }
      ],
      drainMana: 3.8,
      combos: ['Волна Ладони', 'Небесное Вращение', 'Удар по Тэнкэцу'],
      desc: 'Видение потоков чакры на 360°. Огромный числовой прирост тайдзюцу и чакры.'
    },
    {
      id: 'bl_akimichi', kind: 'bloodline', reqBloodline: 'Акимичи',
      name: 'Режим Бабочки', kanji: '蝶', color: '#eb7ac9', colorHex: 0xeb7ac9, eyeHex: 0xffa6e8,
      stageNames: ['Крылья Чакры', 'Абсолютная Бабочка'],
      stageBuffs: [
        { ninjutsu: 95,  taijutsu: 240, chakra: 130, health: 150 },
        { ninjutsu: 165, taijutsu: 350, chakra: 215, health: 220 }
      ],
      drainMana: 6.2,
      combos: ['Сокрушительный Кулак Бабочки', 'Взрыв Крыльев Чакры', 'Небесный Бросок Акимичи'],
      desc: 'Преобразует запасы тела в крылья чистой чакры — колоссальная физическая мощь.'
    },
    {
      id: 'world_gates', kind: 'world', source: 'Свиток / Босс',
      name: 'Восемь Внутренних Врат', kanji: '門', color: '#38d97c', colorHex: 0x38d97c, eyeHex: 0x8cffb0,
      stageNames: ['1 Врата', '2 Врата', '3 Врата', '4 Врата', '5 Врата', '6 Врата', '7 Врата', '8 Врата'],
      stageBuffs: [
        { ninjutsu: 10, taijutsu: 50,  chakra: 20, health: 15 },
        { ninjutsu: 15, taijutsu: 75,  chakra: 30, health: 20 },
        { ninjutsu: 20, taijutsu: 105, chakra: 40, health: 30 },
        { ninjutsu: 25, taijutsu: 135, chakra: 50, health: 40 },
        { ninjutsu: 30, taijutsu: 170, chakra: 65, health: 55 },
        { ninjutsu: 40, taijutsu: 215, chakra: 80, health: 70 },
        { ninjutsu: 60, taijutsu: 350, chakra: 120, health: 100 },
        { ninjutsu: 80, taijutsu: 450, chakra: 160, health: 130 }
      ],
      drainMana: 4.8,
      combos: ['Утренний Павлин', 'Полуденный Тигр', 'Вечерний Слон'],
      desc: 'Плавный рост с 1 по 6 врата, резкий скачок на 7-х и предельная мощь на 8-х с быстрым сгоранием маны.'
    },
    {
      id: 'world_sage', kind: 'world', source: 'Свиток / Босс',
      name: 'Режим Отшельника', kanji: '仙', color: '#f0b844', colorHex: 0xf0b844, eyeHex: 0xffd24c,
      stageNames: ['Неполный', 'Совершенный'],
      stageBuffs: [
        { ninjutsu: 160, taijutsu: 145, chakra: 155, health: 120 },
        { ninjutsu: 270, taijutsu: 245, chakra: 260, health: 215 }
      ],
      drainMana: 4.2,
      combos: ['Удар Сендзюцу', 'Волна Природной Энергии', 'Взлёт Отшельника'],
      desc: 'Слияние с природной энергией. Сбалансированный мощный буст всех 4 характеристик.'
    },
    {
      id: 'world_cursed', kind: 'world', source: 'Печать Орочимару (Босс)',
      name: 'Проклятая Печать', kanji: '呪', color: '#9c4ce0', colorHex: 0x9c4ce0, eyeHex: 0xd98cff,
      stageNames: ['Стадия 1', 'Стадия 2'],
      stageBuffs: [
        { ninjutsu: 140, taijutsu: 135, chakra: 115, health: 85 },
        { ninjutsu: 260, taijutsu: 250, chakra: 205, health: 160 }
      ],
      drainMana: 6.0,
      combos: ['Проклятый Импульс', 'Тёмная Вспышка', 'Крылатый Подброс'],
      desc: 'Запретная печать. Высокий прирост силы ценой быстрого расхода маны.'
    }
  ];

  const INDEPENDENT_ABILITIES = [
    { id: 'rasengan', name: 'Расенган', kanji: '螺', req: 'Свиток / Босс', desc: 'Спиральная сфера сжатой чакры в ладони.' },
    { id: 'shadow_clone', name: 'Теневое клонирование', kanji: '影', req: 'Свиток', desc: 'Создание осязаемых клонов для боя и разведки.' },
    { id: 'substitution', name: 'Техника Подмены', kanji: '替', req: 'Свиток', desc: 'Мгновенная замена тела на деревянное бревно.' },
    { id: 'shunshin', name: 'Мерцание Тела', kanji: '瞬', req: 'Свиток', desc: 'Сверхбыстрое перемещение в облаке листьев.' },
    { id: 'rasenshuriken', name: 'Расенсюрикен', kanji: '風', req: 'Босс', desc: 'Разрушительный вихревой сюрикен чакры.' }
  ];

  const SKILL_UNLOCK_REQS = [1, 14, 35, 65, 100, 150];

  // ==================== НАСТРОЙКИ, РАСКЛАДКА HUD И СОХРАНЕНИЕ ПРОФИЛЯ ====================
  const STORAGE_KEY = 'shinobi_voxel_save_v10';
  const OLD_STORAGE_KEY = 'shinobi_voxel_save_v9';
  const LAYOUT_KEY = 'shinobi_hud_layout_v1';

  const settings = {
    sensitivity: 1.0,
    invertY: false,
    soundEnabled: true,
    soundVolume: 0.75,
    musicEnabled: true,
    musicVolume: 0.42,
    quality: 'medium',
    showFps: true
  };

  const appearance = Object.assign({}, DEFAULT_APPEARANCE);

  const playerProfile = {
    spins: 50,
    level: 1,
    xp: 0,
    ryo: 0,
    stats: { ninjutsu: 0, taijutsu: 0, chakra: 0, health: 0 },
    ownedWeapons: ['none', 'kunai'],
    equippedWeapon: 'kunai',
    ownedModes: [],
    equippedModeId: null,
    modeStage: 1,
    elements: [null, null],
    bloodlines: [null, null],
    elementMastery: {},
    bloodlineMastery: {},
    modeMastery: {},
    learnedSkills: [],
    equippedSkills: [null, null, null, null, null, null, null, null, null]
  };

  function xpForNextLevel(lvl) {
    return Math.round(90 + (lvl - 1) * 42 + Math.pow(lvl - 1, 1.35) * 6);
  }

  function xpForNextMastery(lvl) {
    return Math.round(60 + (lvl - 1) * 30);
  }

  function getTotalSpentPoints() {
    const s = playerProfile.stats;
    return (s.ninjutsu || 0) + (s.taijutsu || 0) + (s.chakra || 0) + (s.health || 0);
  }

  function getAvailableStatPoints() {
    return Math.max(0, playerProfile.level * POINTS_PER_LEVEL - getTotalSpentPoints());
  }

  function getMasteryEntry(dict, name) {
    if (!dict[name]) dict[name] = { level: 1, xp: 0 };
    return dict[name];
  }

  function getModeForBloodlineName(blName) {
    return MODES_CATALOG.find(m => m.kind === 'bloodline' && m.reqBloodline === blName) || null;
  }

  function isModeUnlocked(modeDef) {
    if (!modeDef) return false;
    if (modeDef.kind === 'bloodline') {
      return playerProfile.bloodlines.some(b => b && b.name === modeDef.reqBloodline);
    }
    return playerProfile.ownedModes.includes(modeDef.id);
  }

  function getEquippedModeDef() {
    if (!playerProfile.equippedModeId) return null;
    const m = MODES_CATALOG.find(x => x.id === playerProfile.equippedModeId);
    if (!m || !isModeUnlocked(m)) return null;
    return m;
  }

  function getModeBuffsForStage(modeDef, stage) {
    if (!modeDef || !Array.isArray(modeDef.stageBuffs)) {
      return { ninjutsu: 0, taijutsu: 0, chakra: 0, health: 0 };
    }
    const idx = Math.max(0, Math.min(modeDef.stageBuffs.length - 1, (stage || 1) - 1));
    return modeDef.stageBuffs[idx];
  }

  function getActiveModeBuffs() {
    if (!player.modeActive) return { ninjutsu: 0, taijutsu: 0, chakra: 0, health: 0 };
    const m = getEquippedModeDef();
    if (!m) return { ninjutsu: 0, taijutsu: 0, chakra: 0, health: 0 };
    return getModeBuffsForStage(m, playerProfile.modeStage || 1);
  }

  function isSkillOwnerActive(sk) {
    if (!sk) return false;
    if (sk.ownerType === 'element') return playerProfile.elements.some(e => e && e.name === sk.ownerName);
    if (sk.ownerType === 'bloodline') return playerProfile.bloodlines.some(b => b && b.name === sk.ownerName);
    return true;
  }

  function sanitizeEquippedSkills() {
    for (let i = 0; i < 9; i++) {
      const sid = playerProfile.equippedSkills[i];
      if (!sid) continue;
      const sk = getSkillById(sid);
      if (!sk || !playerProfile.learnedSkills.includes(sid) || !isSkillOwnerActive(sk)) {
        playerProfile.equippedSkills[i] = null;
      }
    }
  }

  function saveProgress() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        appearance,
        spins: playerProfile.spins,
        level: playerProfile.level,
        xp: playerProfile.xp,
        ryo: playerProfile.ryo,
        stats: playerProfile.stats,
        ownedWeapons: playerProfile.ownedWeapons,
        equippedWeapon: playerProfile.equippedWeapon,
        ownedModes: playerProfile.ownedModes,
        equippedModeId: playerProfile.equippedModeId,
        modeStage: playerProfile.modeStage,
        elements: playerProfile.elements,
        bloodlines: playerProfile.bloodlines,
        elementMastery: playerProfile.elementMastery,
        bloodlineMastery: playerProfile.bloodlineMastery,
        modeMastery: playerProfile.modeMastery,
        learnedSkills: playerProfile.learnedSkills,
        equippedSkills: playerProfile.equippedSkills
      }));
    } catch (_) {}
  }

  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(OLD_STORAGE_KEY);
      if (!raw) return;
      const data = JSON.parse(raw);
      if (data.appearance) {
        Object.assign(appearance, data.appearance);
        if (appearance.accessory < 0 || appearance.accessory >= OPTIONS.accessories.length) {
          appearance.accessory = 0;
        }
      }
      if (typeof data.spins === 'number' && data.spins >= 0) playerProfile.spins = data.spins;
      if (typeof data.level === 'number' && data.level >= 1) playerProfile.level = Math.min(MAX_LEVEL, data.level);
      if (typeof data.xp === 'number' && data.xp >= 0) playerProfile.xp = data.xp;
      if (typeof data.ryo === 'number' && data.ryo >= 0) playerProfile.ryo = data.ryo;
      if (data.stats) {
        for (const k of ['ninjutsu', 'taijutsu', 'chakra', 'health']) {
          if (typeof data.stats[k] === 'number') {
            playerProfile.stats[k] = Math.max(0, Math.min(STAT_CAP, Math.floor(data.stats[k])));
          }
        }
      }
      if (Array.isArray(data.ownedWeapons)) {
        playerProfile.ownedWeapons = Array.from(new Set(['none', 'kunai', ...data.ownedWeapons]));
      }
      if (typeof data.equippedWeapon === 'string' && playerProfile.ownedWeapons.includes(data.equippedWeapon)) {
        playerProfile.equippedWeapon = data.equippedWeapon;
      }
      if (Array.isArray(data.ownedModes)) playerProfile.ownedModes = data.ownedModes;
      if (typeof data.modeStage === 'number' && data.modeStage >= 1) playerProfile.modeStage = data.modeStage;
      if (Array.isArray(data.elements)) playerProfile.elements = data.elements.slice(0, 2);

      if (Array.isArray(data.bloodlines)) {
        const legacyMap = { 'Алый Взор': 'Учиха', 'Белый Взор': 'Хьюга', 'Клан Тени': 'Нара' };
        playerProfile.bloodlines = data.bloodlines.slice(0, 2).map(b => {
          if (!b) return null;
          const mappedName = legacyMap[b.name] || b.name;
          return BLOODLINES.find(x => x.name === mappedName) || null;
        });
      }
      if (typeof data.equippedModeId === 'string') {
        const legacyModeMap = { bl_crimson: 'bl_uchiha', bl_white: 'bl_hyuga' };
        const mId = legacyModeMap[data.equippedModeId] || data.equippedModeId;
        const found = MODES_CATALOG.find(x => x.id === mId);
        playerProfile.equippedModeId = (found && isModeUnlocked(found)) ? found.id : null;
      }
      if (data.elementMastery && typeof data.elementMastery === 'object') playerProfile.elementMastery = data.elementMastery;
      if (data.bloodlineMastery && typeof data.bloodlineMastery === 'object') playerProfile.bloodlineMastery = data.bloodlineMastery;
      if (data.modeMastery && typeof data.modeMastery === 'object') playerProfile.modeMastery = data.modeMastery;
      if (Array.isArray(data.learnedSkills)) {
        playerProfile.learnedSkills = data.learnedSkills.filter(id => !!getSkillById(id));
      }
      if (Array.isArray(data.equippedSkills)) {
        for (let i = 0; i < 9; i++) {
          playerProfile.equippedSkills[i] = data.equippedSkills[i] || null;
        }
      }
      sanitizeEquippedSkills();
    } catch (_) {}
  }
  loadProgress();

  // ==================== РЕДАКТОР РАСПОЛОЖЕНИЯ КНОПОК HUD ====================
  const hudLayerEl = document.getElementById('hudLayer');
  const layoutEditorBar = document.getElementById('layoutEditorBar');
  const movableEls = Array.from(document.querySelectorAll('.hud-movable'));
  let isEditingLayout = false;
  let customHudLayout = {};

  function loadHudLayout() {
    try {
      const raw = localStorage.getItem(LAYOUT_KEY);
      if (raw) customHudLayout = JSON.parse(raw) || {};
    } catch (_) { customHudLayout = {}; }
  }

  function saveHudLayout() {
    try { localStorage.setItem(LAYOUT_KEY, JSON.stringify(customHudLayout)); } catch (_) {}
  }

  function applyHudLayout() {
    const W = window.innerWidth, H = window.innerHeight;
    for (const el of movableEls) {
      const id = el.dataset.hudId;
      const saved = customHudLayout[id];
      if (saved && typeof saved.rx === 'number' && typeof saved.ry === 'number') {
        const w = el.offsetWidth || 54;
        const h = el.offsetHeight || 54;
        const left = Math.max(4, Math.min(W - w - 4, Math.round(saved.rx * W)));
        const top = Math.max(4, Math.min(H - h - 4, Math.round(saved.ry * H)));
        el.style.left = left + 'px';
        el.style.top = top + 'px';
        el.style.right = 'auto';
        el.style.bottom = 'auto';
      } else {
        el.style.left = '';
        el.style.top = '';
        el.style.right = '';
        el.style.bottom = '';
      }
    }
  }

  function resetHudLayout() {
    customHudLayout = {};
    try { localStorage.removeItem(LAYOUT_KEY); } catch (_) {}
    applyHudLayout();
    showToast('Расположение кнопок сброшено', 1500);
  }

  function openLayoutEditor() {
    if (!gameInitialized) {
      showToast('Сначала войди в игру на карте, чтобы настроить кнопки!', 2200);
      return;
    }
    settingsModal.classList.remove('open');
    closeGameMenu();
    if (activeScreen !== 'game') showScreen('game');
    stopHoldStates();
    isEditingLayout = true;
    hudLayerEl.classList.add('editing-layout');
    layoutEditorBar.classList.add('open');
    applyHudLayout();
  }

  function closeLayoutEditor() {
    isEditingLayout = false;
    hudLayerEl.classList.remove('editing-layout');
    layoutEditorBar.classList.remove('open');
    saveHudLayout();
    showToast('Раскладка кнопок сохранена', 1500);
  }

  document.getElementById('btnOpenLayoutEditor').addEventListener('click', () => { SFX.playClick(); openLayoutEditor(); });
  document.getElementById('btnResetLayout').addEventListener('click', () => { SFX.playClick(); resetHudLayout(); });
  document.getElementById('btnSaveLayout').addEventListener('click', () => { SFX.playClick(); closeLayoutEditor(); });

  let dragEl = null, dragTouchId = null, dragOffX = 0, dragOffY = 0;

  function beginDragHud(el, clientX, clientY, touchId = null) {
    const r = el.getBoundingClientRect();
    dragEl = el;
    dragTouchId = touchId;
    dragOffX = clientX - r.left;
    dragOffY = clientY - r.top;
    el.classList.add('dragging');
  }

  function moveDragHud(clientX, clientY) {
    if (!dragEl) return;
    const W = window.innerWidth, H = window.innerHeight;
    const w = dragEl.offsetWidth || 54;
    const h = dragEl.offsetHeight || 54;
    const left = Math.max(4, Math.min(W - w - 4, Math.round(clientX - dragOffX)));
    const top = Math.max(4, Math.min(H - h - 4, Math.round(clientY - dragOffY)));
    dragEl.style.left = left + 'px';
    dragEl.style.top = top + 'px';
    dragEl.style.right = 'auto';
    dragEl.style.bottom = 'auto';
    customHudLayout[dragEl.dataset.hudId] = { rx: left / Math.max(1, W), ry: top / Math.max(1, H) };
  }

  function endDragHud() {
    if (dragEl) dragEl.classList.remove('dragging');
    dragEl = null;
    dragTouchId = null;
  }

  for (const el of movableEls) {
    el.addEventListener('touchstart', (e) => {
      if (!isEditingLayout) return;
      e.preventDefault();
      e.stopPropagation();
      if (e.changedTouches.length > 0) {
        const t = e.changedTouches[0];
        beginDragHud(el, t.clientX, t.clientY, t.identifier);
      }
    }, { passive: false, capture: true });

    el.addEventListener('mousedown', (e) => {
      if (!isEditingLayout) return;
      e.preventDefault();
      e.stopPropagation();
      beginDragHud(el, e.clientX, e.clientY, null);
    }, { capture: true });
  }

  window.addEventListener('touchmove', (e) => {
    if (!isEditingLayout || !dragEl) return;
    for (const t of e.changedTouches) {
      if (t.identifier === dragTouchId) { moveDragHud(t.clientX, t.clientY); break; }
    }
  }, { passive: true });
  window.addEventListener('touchend', (e) => {
    if (!isEditingLayout || !dragEl) return;
    for (const t of e.changedTouches) if (t.identifier === dragTouchId) endDragHud();
  });
  window.addEventListener('mousemove', (e) => {
    if (isEditingLayout && dragEl && dragTouchId === null) moveDragHud(e.clientX, e.clientY);
  });
  window.addEventListener('mouseup', () => {
    if (isEditingLayout && dragEl && dragTouchId === null) endDragHud();
  });

  loadHudLayout();

  // ==================== НАВИГАЦИЯ ПО ЭКРАНАМ ====================
  const screens = {
    menu: document.getElementById('menuScreen'),
    map: document.getElementById('mapScreen'),
    home: document.getElementById('homeScreen'),
    game: document.getElementById('gameScreen')
  };
  let activeScreen = 'menu';
  let mapReturnTarget = 'menu';

  const btnMapBack = document.getElementById('btnMapBack');

  function showScreen(name) {
    Object.keys(screens).forEach(k => screens[k].classList.toggle('active', k === name));
    activeScreen = name;
    if (name !== 'game') {
      stopHoldStates();
      if (isEditingLayout) closeLayoutEditor();
      SFX.setMusicState('off');
    } else {
      applyHudLayout();
      syncSkillBarUI();
      SFX.setMusicState(battleTimer > 0 ? 'battle' : 'calm');
    }

    if (name === 'menu') {
      resizeMenuBg();
    } else if (name === 'map') {
      btnMapBack.textContent = mapReturnTarget === 'game' ? 'В игру' : 'Назад';
      ensureMapCache();
      resizeMapCanvas();
      mapNeedsRedraw = true;
    } else if (name === 'home') {
      initHomePreview();
      rebuildHomeChar();
      resizeHomePreview();
    } else if (name === 'game') {
      onGameResize();
    }
  }

  function openMapFrom(source) {
    mapReturnTarget = source;
    showScreen('map');
  }

  window.addEventListener('resize', () => {
    if (activeScreen === 'menu') resizeMenuBg();
    if (activeScreen === 'map') { resizeMapCanvas(); mapNeedsRedraw = true; }
    if (activeScreen === 'home') resizeHomePreview();
    if (activeScreen === 'game') { onGameResize(); applyHudLayout(); }
  });

  // ==================== НАСТРОЙКИ ====================
  const settingsModal = document.getElementById('settingsModal');
  document.getElementById('btnMenuSettings').addEventListener('click', () => { SFX.playClick(); settingsModal.classList.add('open'); });
  document.getElementById('btnCloseSettings').addEventListener('click', () => { SFX.playClick(); settingsModal.classList.remove('open'); });

  document.getElementById('setSens').addEventListener('input', (e) => { settings.sensitivity = parseFloat(e.target.value); });
  const setInvertY = document.getElementById('setInvertY');
  setInvertY.addEventListener('click', () => {
    SFX.playClick();
    settings.invertY = !settings.invertY;
    setInvertY.classList.toggle('on', settings.invertY);
  });
  const setSoundEnabled = document.getElementById('setSoundEnabled');
  setSoundEnabled.addEventListener('click', () => {
    settings.soundEnabled = !settings.soundEnabled;
    setSoundEnabled.classList.toggle('on', settings.soundEnabled);
    SFX.setEnabled(settings.soundEnabled);
    if (settings.soundEnabled) SFX.playClick();
  });
  document.getElementById('setSoundVolume').addEventListener('input', (e) => {
    settings.soundVolume = parseFloat(e.target.value);
    SFX.setVolume(settings.soundVolume);
  });
  const setMusicEnabled = document.getElementById('setMusicEnabled');
  setMusicEnabled.addEventListener('click', () => {
    SFX.playClick();
    settings.musicEnabled = !settings.musicEnabled;
    setMusicEnabled.classList.toggle('on', settings.musicEnabled);
    SFX.setMusicEnabled(settings.musicEnabled);
  });
  document.getElementById('setMusicVolume').addEventListener('input', (e) => {
    settings.musicVolume = parseFloat(e.target.value);
    SFX.setMusicVolume(settings.musicVolume);
  });
  document.getElementById('setQuality').addEventListener('change', (e) => {
    SFX.playClick();
    settings.quality = e.target.value;
    applyGraphicsSettings();
    chunksDirty = true;
  });
  const setShowFps = document.getElementById('setShowFps');
  setShowFps.addEventListener('click', () => {
    SFX.playClick();
    settings.showFps = !settings.showFps;
    setShowFps.classList.toggle('on', settings.showFps);
    document.getElementById('hudFps').style.display = settings.showFps ? 'block' : 'none';
  });

  document.getElementById('btnMenuPlay').addEventListener('click', () => { SFX.playClick(); openMapFrom('menu'); });
  document.getElementById('btnMenuHome').addEventListener('click', () => { SFX.playClick(); showScreen('home'); });
  btnMapBack.addEventListener('click', () => {
    SFX.playClick();
    showScreen(mapReturnTarget === 'game' && gameInitialized ? 'game' : 'menu');
  });
  document.getElementById('btnHomeBack').addEventListener('click', () => {
    SFX.playClick();
    sanitizeEquippedSkills();
    saveProgress();
    if (gameInitialized) {
      rebuildWorldPlayerMesh();
      syncSkillBarUI();
    }
    showScreen('menu');
  });

  // ==================== ВСПЛЫВАЮЩЕЕ УВЕДОМЛЕНИЕ HUD ====================
  const hudToastEl = document.getElementById('hudToast');
  let toastTimeout = null;
  function showToast(msg, durationMs = 2100) {
    hudToastEl.textContent = msg;
    hudToastEl.classList.add('show');
    if (toastTimeout) clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => hudToastEl.classList.remove('show'), durationMs);
  }

  // ==================== 9 СЛОТОВ ТЕХНИК: ВЫБОР СЛОТА И ИЗУЧЕНИЕ ====================
  const slotPickerModal = document.getElementById('slotPickerModal');
  const slotPickerTitle = document.getElementById('slotPickerTitle');
  const slotPickerSub = document.getElementById('slotPickerSub');
  const slotPickerGrid = document.getElementById('slotPickerGrid');
  let pickingSkillId = null;

  document.getElementById('btnCloseSlotPicker').addEventListener('click', () => {
    SFX.playClick();
    slotPickerModal.classList.remove('open');
    pickingSkillId = null;
  });

  function openSlotPicker(skillId) {
    const sk = getSkillById(skillId);
    if (!sk) return;
    pickingSkillId = skillId;
    slotPickerTitle.textContent = `${sk.kanji} ${sk.name}`;
    slotPickerSub.textContent = `${sk.effectTag} • ${sk.cpCost} CP • КД ${sk.cooldown}с`;

    let html = '';
    for (let i = 0; i < 9; i++) {
      const curId = playerProfile.equippedSkills[i];
      const curSk = curId ? getSkillById(curId) : null;
      const isSame = curId === skillId;
      html += `
        <button class="sp-slot-btn ${isSame ? 'current' : ''}" data-pick-slot="${i}">
          <span class="sp-slot-num">СЛОТ ${i + 1}</span>
          <span class="sp-slot-kanji" style="color:${curSk ? curSk.color : '#8c7d68'};">${curSk ? curSk.kanji : '—'}</span>
          <span class="sp-slot-name">${isSame ? 'Снять отсюда' : (curSk ? curSk.name : 'Пусто')}</span>
        </button>
      `;
    }
    slotPickerGrid.innerHTML = html;

    slotPickerGrid.querySelectorAll('.sp-slot-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        SFX.playClick();
        const idx = parseInt(btn.dataset.pickSlot, 10);
        if (playerProfile.equippedSkills[idx] === pickingSkillId) {
          playerProfile.equippedSkills[idx] = null;
        } else {
          for (let j = 0; j < 9; j++) {
            if (playerProfile.equippedSkills[j] === pickingSkillId) playerProfile.equippedSkills[j] = null;
          }
          playerProfile.equippedSkills[idx] = pickingSkillId;
        }
        saveProgress();
        syncSkillBarUI();
        slotPickerModal.classList.remove('open');
        pickingSkillId = null;
        renderGameMenuTab();
      });
    });

    slotPickerModal.classList.add('open');
  }

  function learnSkillById(skillId) {
    const sk = getSkillById(skillId);
    if (!sk || playerProfile.learnedSkills.includes(skillId)) return;

    const dict = sk.ownerType === 'element' ? playerProfile.elementMastery : playerProfile.bloodlineMastery;
    const mLvl = getMasteryEntry(dict, sk.ownerName).level;
    const chStat = playerProfile.stats.chakra || 0;

    if (mLvl < sk.reqMastery) {
      showToast(`Нужно Мастери ${sk.reqMastery} (сейчас ${mLvl})`, 1800);
      return;
    }
    if (chStat < sk.reqChakraStat) {
      showToast(`Нужен стат Чакры ${sk.reqChakraStat} (сейчас ${chStat})`, 1800);
      return;
    }
    if (playerProfile.ryo < sk.costRyo) {
      showToast(`Не хватает Рё (нужно ${sk.costRyo})`, 1800);
      return;
    }

    playerProfile.ryo -= sk.costRyo;
    playerProfile.learnedSkills.push(skillId);

    // Автоматически ставим в первый свободный слот 1–9
    const emptyIdx = playerProfile.equippedSkills.findIndex(x => !x);
    if (emptyIdx >= 0) {
      playerProfile.equippedSkills[emptyIdx] = skillId;
    }

    SFX.playSkillLearn();
    saveProgress();
    syncSkillBarUI();
    renderGameMenuTab();
    showToast(`Изучена техника «${sk.name}»${emptyIdx >= 0 ? ` → Слот ${emptyIdx + 1}` : ''}!`, 2300);
  }

  // ==================== ИГРОВОЕ МЕНЮ «СВИТОК ШИНОБИ» ====================
  const gameMenuModal = document.getElementById('gameMenuModal');
  const gmHeaderMeta = document.getElementById('gmHeaderMeta');
  let activeGmTab = 'stats';

  function openGameMenu(tabName = activeGmTab) {
    if (isEditingLayout) return;
    stopHoldStates();
    activeGmTab = tabName;
    document.querySelectorAll('#gmTabsBar .gm-tab').forEach(b => b.classList.toggle('active', b.dataset.gmtab === activeGmTab));
    document.querySelectorAll('.gm-pane').forEach(p => p.classList.toggle('active', p.id === `gmPane-${activeGmTab}`));
    renderGameMenuTab();
    gameMenuModal.classList.add('open');
  }

  function closeGameMenu() {
    gameMenuModal.classList.remove('open');
    slotPickerModal.classList.remove('open');
  }

  document.getElementById('btnCloseGameMenu').addEventListener('click', () => { SFX.playClick(); closeGameMenu(); });

  document.querySelectorAll('#gmTabsBar .gm-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      SFX.playClick();
      activeGmTab = btn.dataset.gmtab;
      document.querySelectorAll('#gmTabsBar .gm-tab').forEach(b => b.classList.toggle('active', b === btn));
      document.querySelectorAll('.gm-pane').forEach(p => p.classList.toggle('active', p.id === `gmPane-${activeGmTab}`));
      renderGameMenuTab();
    });
  });

  document.getElementById('btnGmToMainMenu').addEventListener('click', () => { SFX.playClick(); closeGameMenu(); showScreen('menu'); });
  document.getElementById('btnGmToWorldMap').addEventListener('click', () => { SFX.playClick(); closeGameMenu(); openMapFrom('game'); });
  document.getElementById('btnGmToSettings').addEventListener('click', () => { SFX.playClick(); closeGameMenu(); settingsModal.classList.add('open'); });
  document.getElementById('btnGmFullscreen').addEventListener('click', () => {
    SFX.playClick();
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().then(() => {
        screen.orientation?.lock?.('landscape').catch(() => {});
      }).catch(() => {});
    } else document.exitFullscreen?.().catch(() => {});
  });

  function updateDerivedStats(refillDiff = false) {
    const prevMaxHp = player.maxHp || 100;
    const prevMaxCp = player.maxChakra || 100;
    const prevMaxMana = player.maxMana || 100;
    const mb = getActiveModeBuffs();
    player.maxHp = 100 + (playerProfile.stats.health + mb.health) * 4;
    player.maxChakra = 100 + (playerProfile.stats.chakra + mb.chakra) * 4;
    player.maxMana = Math.round(100 + playerProfile.stats.health * 1.5);

    if (refillDiff) {
      player.hp = Math.min(player.maxHp, player.hp + Math.max(0, player.maxHp - prevMaxHp));
      player.chakra = Math.min(player.maxChakra, player.chakra + Math.max(0, player.maxChakra - prevMaxCp));
      player.mana = Math.min(player.maxMana, player.mana + Math.max(0, player.maxMana - prevMaxMana));
    } else {
      player.hp = Math.min(player.maxHp, player.hp);
      player.chakra = Math.min(player.maxChakra, player.chakra);
      player.mana = Math.min(player.maxMana, player.mana);
    }
    prevHpShown = -1;
    prevChakraShown = -1;
    prevManaShown = -1;
    updateStatusBars();
  }

  function spendStatPoint(statKey, amount) {
    const avail = getAvailableStatPoints();
    const cur = playerProfile.stats[statKey] || 0;
    const canAdd = Math.min(amount, avail, STAT_CAP - cur);
    if (canAdd <= 0) return;
    SFX.playClick();
    playerProfile.stats[statKey] = cur + canAdd;
    updateDerivedStats(true);
    saveProgress();
    renderGameMenuTab();
  }

  function renderGameMenuHeader() {
    const avail = getAvailableStatPoints();
    gmHeaderMeta.textContent = `Ур. ${playerProfile.level} / ${MAX_LEVEL} • ${playerProfile.ryo} Рё • Поинты: ${avail}`;
  }

  function renderStatsPane() {
    const pane = document.getElementById('gmPane-stats');
    const avail = getAvailableStatPoints();
    const needXp = xpForNextLevel(playerProfile.level);
    const mb = getActiveModeBuffs();
    const statDefs = [
      { key: 'ninjutsu', name: 'Ниндзюцу', color: '#52b8f2', desc: 'Усиливает урон стихийных, клановых и режимных техник.' },
      { key: 'taijutsu', name: 'Тайдзюцу', color: '#e0633c', desc: 'Увеличивает силу ближнего боя, М1 и спец-удара М2.' },
      { key: 'chakra',   name: 'Чакра',    color: '#4f9be8', desc: `Запас чакры: ${player.maxChakra} CP • Открывает техники.` },
      { key: 'health',   name: 'Здоровье', color: '#d94138', desc: `Макс. ХП: ${player.maxHp} • Мана режима: ${player.maxMana}.` }
    ];

    let html = `
      <div class="stat-summary-bar">
        <span>Уровень: <strong>${playerProfile.level} / ${MAX_LEVEL}</strong> (${playerProfile.level >= MAX_LEVEL ? 'МАКС' : `${playerProfile.xp} / ${needXp} XP`})</span>
        <span>Свободных поинтов: <strong>${avail}</strong> (+${POINTS_PER_LEVEL} за ур.)</span>
      </div>
      <div class="stat-rows">
    `;

    for (const st of statDefs) {
      const val = playerProfile.stats[st.key] || 0;
      const bonus = mb[st.key] || 0;
      const pct = Math.min(100, (val / STAT_CAP) * 100);
      const dis = avail <= 0 || val >= STAT_CAP ? 'disabled' : '';
      html += `
        <div class="stat-row-card">
          <div class="stat-row-info">
            <div class="stat-row-top">
              <span class="stat-row-name">${st.name}</span>
              <span class="stat-row-val">${val} / ${STAT_CAP}${bonus > 0 ? `<span class="stat-buff-bonus">+${bonus}</span>` : ''}</span>
            </div>
            <div class="stat-prog">
              <div class="stat-prog-fill" style="width:${pct.toFixed(1)}%;background:${st.color};"></div>
            </div>
            <div class="stat-row-desc">${st.desc}</div>
          </div>
          <div class="stat-row-btns">
            <button class="stat-plus-btn" data-stat="${st.key}" data-amt="1" ${dis}>+1</button>
            <button class="stat-plus-btn" data-stat="${st.key}" data-amt="10" ${dis}>+10</button>
          </div>
        </div>
      `;
    }
    html += '</div>';
    pane.innerHTML = html;

    pane.querySelectorAll('.stat-plus-btn').forEach(btn => {
      btn.addEventListener('click', () => spendStatPoint(btn.dataset.stat, parseInt(btn.dataset.amt, 10)));
    });
  }

  function renderWeaponsPane() {
    const pane = document.getElementById('gmPane-weapons');
    const iconLock = '<svg viewBox="0 0 24 24" width="18" height="18"><rect x="5" y="11" width="14" height="10" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
    const iconSeal = '<span style="font-family:Georgia,serif;font-size:18px;font-weight:900;color:#ff8f86;">封</span>';
    const iconSword = '<svg viewBox="0 0 24 24" width="18" height="18"><path d="M5 19l5-5m0 0l7-9 2 2-9 7m-1-1l3 3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';

    let html = `
      <div class="gm-section-hint">
        Здесь надевается открытое оружие (у каждого свой стиль М1 и М2). Оружие под замком покупается в кузнице деревни, под печатью — выбивается из боссов или свитков.
      </div>
      <div class="weapon-grid">
    `;

    for (const w of WEAPONS_CATALOG) {
      const owned = playerProfile.ownedWeapons.includes(w.id);
      const equipped = playerProfile.equippedWeapon === w.id;
      let cls = 'weapon-card', badge = '', icon = iconSword, btnHtml = '';

      if (owned) {
        if (equipped) cls += ' equipped';
        badge = equipped ? '<span class="weapon-badge badge-owned">НАДЕТО</span>' : '<span class="weapon-badge badge-owned">В НАЛИЧИИ</span>';
        btnHtml = `<button class="weapon-action-btn ${equipped ? 'equip-active' : ''}" data-wid="${w.id}">${equipped ? 'СНЯТЬ' : 'НАДЕТЬ'}</button>`;
      } else if (w.type === 'shop') {
        cls += ' locked';
        icon = iconLock;
        badge = '<span class="weapon-badge badge-shop">ЗАМОК • МАГАЗИН</span>';
        btnHtml = `<button class="weapon-action-btn" disabled>КУЗНИЦА (${w.price} Рё)</button>`;
      } else {
        cls += ' sealed';
        icon = iconSeal;
        badge = '<span class="weapon-badge badge-seal">ПЕЧАТЬ</span>';
        btnHtml = `<button class="weapon-action-btn" disabled>${w.source.toUpperCase()}</button>`;
      }

      html += `
        <div class="${cls}">
          <div class="weapon-top">
            <div class="weapon-icon-box">${icon}</div>
            ${badge}
          </div>
          <div class="weapon-name">${w.name}</div>
          <div class="weapon-desc">${w.desc}${w.bonus > 0 ? `<br>Бонус урона: +${w.bonus}` : ''}</div>
          ${btnHtml}
        </div>
      `;
    }
    html += '</div>';
    pane.innerHTML = html;

    pane.querySelectorAll('.weapon-action-btn[data-wid]').forEach(btn => {
      btn.addEventListener('click', () => {
        SFX.playClick();
        const wid = btn.dataset.wid;
        playerProfile.equippedWeapon = (playerProfile.equippedWeapon === wid) ? 'none' : wid;
        saveProgress();
        if (gameInitialized) rebuildWorldPlayerMesh();
        renderWeaponsPane();
      });
    });
  }

  function buildModeControlsHtml(mDef, isBloodlineContext) {
    const unlocked = isModeUnlocked(mDef);
    const equipped = playerProfile.equippedModeId === mDef.id && unlocked;
    const mast = getMasteryEntry(playerProfile.modeMastery, mDef.id);
    const maxStages = mDef.stageNames.length;
    const curStage = equipped ? Math.min(maxStages, playerProfile.modeStage || 1) : 1;
    const b = getModeBuffsForStage(mDef, curStage);

    const tags = `
      <div class="mode-buff-tags">
        <span class="buff-tag">+${b.taijutsu} Тай</span>
        <span class="buff-tag">+${b.ninjutsu} Нин</span>
        <span class="buff-tag">+${b.chakra} Чакра</span>
        <span class="buff-tag">+${b.health} ХП</span>
        <span class="buff-tag neg">-${mDef.drainMana} Мана/с</span>
      </div>
    `;

    const stagesHtml = equipped ? `
      <div class="mode-stages-row">
        ${mDef.stageNames.map((sn, idx) => `
          <button class="stage-pill ${curStage === idx + 1 ? 'active' : ''}" data-stage="${idx + 1}">${sn}</button>
        `).join('')}
      </div>
    ` : '';

    const combosHtml = `
      <div class="mode-combos-box">
        <div><b>Блок + Мод:</b> ${mDef.combos[0]}</div>
        <div><b>Блок + Чакра:</b> ${mDef.combos[1]}</div>
        <div><b>Кнопка М2:</b> ${mDef.combos[2]}</div>
      </div>
    `;

    const actionBtn = unlocked
      ? `<button class="weapon-action-btn ${equipped ? 'equip-active' : ''}" data-mid="${mDef.id}">${equipped ? 'СНЯТЬ С КНОПКИ МОД' : 'НАДЕТЬ НА КНОПКУ МОД'}</button>`
      : `<button class="weapon-action-btn" disabled>${(mDef.source || 'ПЕЧАТЬ').toUpperCase()}</button>`;

    if (isBloodlineContext) {
      return `
        <div class="tree-mode-branch ${equipped ? 'equipped' : ''}" style="${equipped ? `border-color:${mDef.color};` : ''}">
          <div class="tree-mode-head">
            <span class="tree-mode-name">Режим клана: ${mDef.name}</span>
            <span class="weapon-badge badge-blood">МАСТ. ${mast.level}</span>
          </div>
          ${tags}
          ${stagesHtml}
          ${combosHtml}
          ${actionBtn}
        </div>
      `;
    }

    return `
      <div class="ab-item ${unlocked ? (equipped ? 'equipped' : '') : 'sealed'}" style="${equipped ? `border-color:${mDef.color};` : ''}">
        <div class="ab-item-top">
          <div class="ab-icon" style="border-color:${mDef.color};color:${mDef.color};">${mDef.kanji}</div>
          <div style="flex:1;min-width:0;">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:4px;">
              <span class="ab-item-name">${mDef.name}</span>
              <span class="weapon-badge ${unlocked ? 'badge-owned' : 'badge-seal'}">${unlocked ? `МАСТ. ${mast.level}` : 'ПЕЧАТЬ'}</span>
            </div>
            <div class="ab-item-desc">${mDef.desc}</div>
          </div>
        </div>
        ${tags}
        ${stagesHtml}
        ${combosHtml}
        ${actionBtn}
      </div>
    `;
  }

  function wireModeButtons(containerEl) {
    containerEl.querySelectorAll('.weapon-action-btn[data-mid]').forEach(btn => {
      btn.addEventListener('click', () => {
        SFX.playClick();
        const mid = btn.dataset.mid;
        if (playerProfile.equippedModeId === mid) {
          deactivateMode(false);
          playerProfile.equippedModeId = null;
        } else {
          deactivateMode(false);
          playerProfile.equippedModeId = mid;
          playerProfile.modeStage = 1;
        }
        syncModeButtonUI();
        saveProgress();
        renderGameMenuTab();
      });
    });

    containerEl.querySelectorAll('.stage-pill[data-stage]').forEach(btn => {
      btn.addEventListener('click', () => {
        SFX.playClick();
        playerProfile.modeStage = parseInt(btn.dataset.stage, 10);
        if (player.modeActive) {
          player.modeStage = playerProfile.modeStage;
          updateDerivedStats(true);
          syncModeButtonUI();
        }
        saveProgress();
        renderGameMenuTab();
      });
    });
  }

  // ВЕТВИ НАВЫКОВ ДЛЯ СТИХИЙ И РОДОСЛОВНЫХ (С ИЗУЧЕНИЕМ 2 ПЕРВЫХ СКИЛЛОВ И УСТАНОВКОЙ В СЛОТЫ 1–9)
  function renderSkillTreePane(paneId, items, masteryDict, isBloodline) {
    const pane = document.getElementById(paneId);
    const kindLabel = isBloodline ? 'Родословная' : 'Стихия';
    const ownerType = isBloodline ? 'bloodline' : 'element';
    const chStat = playerProfile.stats.chakra || 0;

    let html = `
      <div class="gm-section-hint">
        Изучай техники за Рё при достижении нужного Мастери и стата Чакры, затем ставь их в 9 слотов в правом верхнем углу.
      </div>
      <div class="tree-grid">
    `;

    for (let i = 0; i < 2; i++) {
      const it = items[i];
      if (!it) {
        html += `
          <div class="tree-card">
            <div class="tree-card-head">
              <div class="tree-crest" style="color:#d4af72;">—</div>
              <div class="tree-head-info">
                <div class="tree-title">${kindLabel} ${i + 1}: Пусто</div>
                <div class="tree-meta">Выбей в разделе «Дом» за спины</div>
              </div>
            </div>
            <div class="tree-branch-wrap">
              ${SKILL_UNLOCK_REQS.map((req, idx) => `
                <div class="tree-node">
                  <div class="tree-node-top">
                    <span class="tree-node-tag">ВЕТВЬ ${idx + 1}</span>
                    <span class="tree-node-req">М.${req}</span>
                  </div>
                  <div class="tree-node-name">Пусто</div>
                </div>
              `).join('')}
            </div>
          </div>
        `;
      } else {
        const m = getMasteryEntry(masteryDict, it.name);
        const need = xpForNextMastery(m.level);
        const pct = Math.min(100, (m.xp / need) * 100);
        const ownerSkills = getSkillsForOwner(ownerType, it.name);

        let nodesHtml = '';
        for (let idx = 0; idx < 6; idx++) {
          const sk = ownerSkills[idx] || null;
          if (sk) {
            const learned = playerProfile.learnedSkills.includes(sk.id);
            const eqSlot = playerProfile.equippedSkills.indexOf(sk.id);
            const metM = m.level >= sk.reqMastery;
            const metC = chStat >= sk.reqChakraStat;
            const metR = playerProfile.ryo >= sk.costRyo;
            const canBuy = !learned && metM && metC && metR;

            let btnHtml = '';
            if (learned) {
              btnHtml = `<button class="tree-node-btn ${eqSlot >= 0 ? 'slot-set' : ''}" data-pick-skill="${sk.id}">${eqSlot >= 0 ? `СЛОТ ${eqSlot + 1} (Сменить)` : 'ПОСТАВИТЬ В СЛОТ'}</button>`;
            } else {
              btnHtml = `<button class="tree-node-btn ${canBuy ? 'buy-ready' : ''}" data-learn-skill="${sk.id}" ${canBuy ? '' : 'disabled'}>ИЗУЧИТЬ (${sk.costRyo} Рё)</button>`;
            }

            nodesHtml += `
              <div class="tree-node ${learned ? 'unlocked' : ''} ${eqSlot >= 0 ? 'slotted' : ''}" title="${sk.desc}">
                <div class="tree-node-top">
                  <span class="tree-node-tag" style="color:${sk.color};">${sk.kanji} ТЕХНИКА ${idx + 1}</span>
                  <span class="tree-node-req">${sk.cpCost} CP</span>
                </div>
                <div class="tree-node-name">${sk.name}</div>
                <div class="tree-node-effect">${sk.effectTag}</div>
                ${!learned ? `
                  <div class="tree-node-reqs">
                    <span class="req-pill ${metM ? 'met' : ''}">М.${sk.reqMastery}</span>
                    <span class="req-pill ${metC ? 'met' : ''}">Чак.${sk.reqChakraStat}</span>
                    <span class="req-pill ${metR ? 'met' : ''}">${sk.costRyo} Рё</span>
                  </div>
                ` : ''}
                ${btnHtml}
              </div>
            `;
          } else {
            const req = SKILL_UNLOCK_REQS[idx];
            nodesHtml += `
              <div class="tree-node">
                <div class="tree-node-top">
                  <span class="tree-node-tag">УЗЕЛ ${idx + 1}</span>
                  <span class="tree-node-req">М.${req}</span>
                </div>
                <div class="tree-node-name" style="color:#8f806b;">В разработке</div>
              </div>
            `;
          }
        }

        let modeBranchHtml = '';
        if (isBloodline) {
          const clanMode = getModeForBloodlineName(it.name);
          if (clanMode) modeBranchHtml = buildModeControlsHtml(clanMode, true);
          else modeBranchHtml = `<div class="tree-mode-branch none-mode">У клана ${it.name} нет отдельного режима — доступны уникальные техники ветви.</div>`;
        }

        html += `
          <div class="tree-card" style="border-color:${it.color}88;">
            <div class="tree-card-head">
              <div class="tree-crest" style="border-color:${it.color};color:${it.color};">${it.kanji}</div>
              <div class="tree-head-info">
                <div class="tree-title">${it.name}</div>
                <div class="tree-meta">${it.sub} • Мастери ур. ${m.level}</div>
                <div class="tree-mastery-bar">
                  <div class="tree-mastery-labels">
                    <span>МАСТЕРИ</span>
                    <span>${m.xp} / ${need} XP</span>
                  </div>
                  <div class="stat-prog">
                    <div class="stat-prog-fill" style="width:${pct.toFixed(1)}%;background:${it.color};"></div>
                  </div>
                </div>
              </div>
            </div>

            <div class="tree-branch-wrap">${nodesHtml}</div>
            ${modeBranchHtml}
          </div>
        `;
      }
    }
    html += '</div>';
    pane.innerHTML = html;

    pane.querySelectorAll('[data-learn-skill]').forEach(btn => {
      btn.addEventListener('click', () => learnSkillById(btn.dataset.learnSkill));
    });
    pane.querySelectorAll('[data-pick-skill]').forEach(btn => {
      btn.addEventListener('click', () => { SFX.playClick(); openSlotPicker(btn.dataset.pickSkill); });
    });
    if (isBloodline) wireModeButtons(pane);
  }

  function renderAbilitiesPane() {
    const pane = document.getElementById('gmPane-abilities');
    const worldModes = MODES_CATALOG.filter(m => m.kind === 'world');

    pane.innerHTML = `
      <div class="abilities-split">
        <div class="ab-col">
          <div class="ab-col-head">
            <div class="ab-col-title">Техники (Свитки и Боссы)</div>
            <div class="ab-col-sub">Не зависят от стихий и родословной</div>
          </div>
          <div class="ab-list">
            ${INDEPENDENT_ABILITIES.map(ab => `
              <div class="ab-item sealed">
                <div class="ab-item-top">
                  <div class="ab-icon" style="border-color:#d86a62;color:#ff9b92;">${ab.kanji}</div>
                  <div style="flex:1;min-width:0;">
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:4px;">
                      <span class="ab-item-name">${ab.name}</span>
                      <span class="weapon-badge badge-seal">ПЕЧАТЬ</span>
                    </div>
                    <div class="ab-item-desc">${ab.desc}</div>
                  </div>
                </div>
                <button class="weapon-action-btn" disabled>${ab.req.toUpperCase()}</button>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="ab-col">
          <div class="ab-col-head">
            <div class="ab-col-title">Режимы (Моды мира)</div>
            <div class="ab-col-sub">Надеваются на кнопку Мод • тратят Ману</div>
          </div>
          <div class="ab-list">
            ${worldModes.map(m => buildModeControlsHtml(m, false)).join('')}
          </div>
        </div>
      </div>
    `;

    wireModeButtons(pane);
  }

  function renderGameMenuTab() {
    renderGameMenuHeader();
    if (activeGmTab === 'stats') renderStatsPane();
    else if (activeGmTab === 'weapons') renderWeaponsPane();
    else if (activeGmTab === 'elements') renderSkillTreePane('gmPane-elements', playerProfile.elements, playerProfile.elementMastery, false);
    else if (activeGmTab === 'bloodline') renderSkillTreePane('gmPane-bloodline', playerProfile.bloodlines, playerProfile.bloodlineMastery, true);
    else if (activeGmTab === 'abilities') renderAbilitiesPane();
  }

  // ==================== ПРОКАЧКА: ОПЫТ УРОВНЯ, МАСТЕРИ И РЁ ====================
  function grantTrainingRewards(baseXp, baseRyo, customNote = '') {
    let leveledUp = false;
    let masteryMsg = '';

    if (playerProfile.level < MAX_LEVEL) {
      playerProfile.xp += baseXp;
      while (playerProfile.level < MAX_LEVEL && playerProfile.xp >= xpForNextLevel(playerProfile.level)) {
        playerProfile.xp -= xpForNextLevel(playerProfile.level);
        playerProfile.level++;
        leveledUp = true;
      }
      if (playerProfile.level >= MAX_LEVEL) playerProfile.xp = 0;
    }

    playerProfile.ryo += baseRyo;

    const mXp = Math.max(8, Math.round(baseXp * 0.72));
    for (const el of playerProfile.elements) {
      if (!el) continue;
      const m = getMasteryEntry(playerProfile.elementMastery, el.name);
      m.xp += mXp;
      while (m.xp >= xpForNextMastery(m.level)) {
        m.xp -= xpForNextMastery(m.level);
        m.level++;
        masteryMsg = ` • Мастери «${el.name}» ур. ${m.level}!`;
      }
    }
    for (const bl of playerProfile.bloodlines) {
      if (!bl) continue;
      const m = getMasteryEntry(playerProfile.bloodlineMastery, bl.name);
      m.xp += mXp;
      while (m.xp >= xpForNextMastery(m.level)) {
        m.xp -= xpForNextMastery(m.level);
        m.level++;
        masteryMsg = ` • Мастери «${bl.name}» ур. ${m.level}!`;
      }
    }
    if (player.modeActive) {
      const mDef = getEquippedModeDef();
      if (mDef) {
        const mm = getMasteryEntry(playerProfile.modeMastery, mDef.id);
        mm.xp += mXp;
        while (mm.xp >= xpForNextMastery(mm.level)) {
          mm.xp -= xpForNextMastery(mm.level);
          mm.level++;
          masteryMsg = ` • Мастери режима «${mDef.name}» ур. ${mm.level}!`;
        }
      }
    }

    updateStatusBars();
    saveProgress();

    const suffix = customNote ? ` • ${customNote}` : '';
    if (leveledUp) {
      SFX.playLevelUp();
      showToast(`УРОВЕНЬ ПОВЫШЕН! Ур. ${playerProfile.level} (+${POINTS_PER_LEVEL} поинтов)`, 2800);
    } else if (masteryMsg) {
      SFX.playLevelUp();
      showToast(`+${baseXp} XP • +${baseRyo} Рё${masteryMsg}`, 2400);
    } else {
      showToast(`+${baseXp} XP • +${baseRyo} Рё${suffix}`, 1200);
    }
  }

// === КОНЕЦ 1-Й ПОЛОВИНЫ main.js ===
// === НАЧАЛО 2-Й ПОЛОВИНЫ main.js ===

  // ==================== ВАЙБОВЫЙ ЖИВОЙ ФОН ГЛАВНОГО МЕНЮ ====================
  const menuBgCanvas = document.getElementById('menuBgCanvas');
  const menuBgCtx = menuBgCanvas.getContext('2d');
  const menuPetals = [];
  const menuEmbers = [];
  for (let i = 0; i < 34; i++) {
    menuPetals.push({
      x: Math.random(), y: Math.random(),
      vx: 0.018 + Math.random() * 0.025,
      vy: 0.012 + Math.random() * 0.020,
      sz: 3 + Math.random() * 4.5,
      rot: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 2.4
    });
  }
  for (let i = 0; i < 20; i++) {
    menuEmbers.push({
      x: Math.random(), y: 0.55 + Math.random() * 0.5,
      vy: 0.020 + Math.random() * 0.030,
      sz: 1.4 + Math.random() * 2.2,
      ph: Math.random() * 6.28
    });
  }

  function resizeMenuBg() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.4);
    menuBgCanvas.width = Math.max(1, Math.floor(window.innerWidth * dpr));
    menuBgCanvas.height = Math.max(1, Math.floor(window.innerHeight * dpr));
    menuBgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resizeMenuBg();

  let menuPrev = performance.now();
  function menuBgLoop(now) {
    requestAnimationFrame(menuBgLoop);
    if (activeScreen !== 'menu') { menuPrev = now; return; }
    const dt = Math.min(0.05, (now - menuPrev) / 1000);
    menuPrev = now;

    const w = window.innerWidth, h = window.innerHeight;
    const t = now * 0.001;

    const sky = menuBgCtx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0.0, '#14111a');
    sky.addColorStop(0.42, '#352028');
    sky.addColorStop(0.76, '#87382b');
    sky.addColorStop(1.0, '#c77c4e');
    menuBgCtx.fillStyle = sky;
    menuBgCtx.fillRect(0, 0, w, h);

    const sx = w * 0.60, sy = h * 0.43;
    const sunR = Math.min(w, h) * 0.23;
    const halo = menuBgCtx.createRadialGradient(sx, sy, sunR * 0.4, sx, sy, sunR * 2.5);
    halo.addColorStop(0, 'rgba(244, 126, 76, 0.36)');
    halo.addColorStop(1, 'rgba(244, 126, 76, 0)');
    menuBgCtx.fillStyle = halo;
    menuBgCtx.fillRect(0, 0, w, h);

    menuBgCtx.beginPath();
    menuBgCtx.arc(sx, sy, sunR, 0, Math.PI * 2);
    menuBgCtx.fillStyle = '#cf392b';
    menuBgCtx.fill();

    const drawRidge = (baseY, amp, freq, phase, color) => {
      menuBgCtx.beginPath();
      menuBgCtx.moveTo(0, h);
      for (let x = 0; x <= w; x += 22) {
        const y = baseY - Math.abs(Math.sin(x * freq + phase)) * amp - Math.sin(x * freq * 2.3 + phase) * (amp * 0.24);
        menuBgCtx.lineTo(x, y);
      }
      menuBgCtx.lineTo(w, h);
      menuBgCtx.closePath();
      menuBgCtx.fillStyle = color;
      menuBgCtx.fill();
    };
    drawRidge(h * 0.72, h * 0.16, 0.0045, 0.8, 'rgba(42, 24, 28, 0.70)');
    drawRidge(h * 0.81, h * 0.13, 0.0062, 2.3, 'rgba(26, 16, 19, 0.88)');

    const mistY = h * 0.76 + Math.sin(t * 0.6) * 6;
    const mist = menuBgCtx.createLinearGradient(0, mistY - 40, 0, mistY + 45);
    mist.addColorStop(0, 'rgba(244, 202, 156, 0)');
    mist.addColorStop(0.5, 'rgba(244, 202, 156, 0.15)');
    mist.addColorStop(1, 'rgba(244, 202, 156, 0)');
    menuBgCtx.fillStyle = mist;
    menuBgCtx.fillRect(0, mistY - 40, w, 85);

    const px = w * 0.62, py = h * 0.84;
    const sc = Math.min(w, h) / 420;
    menuBgCtx.fillStyle = '#140e0d';
    menuBgCtx.beginPath();
    menuBgCtx.ellipse(px, h * 0.96, 195 * sc, 78 * sc, 0, Math.PI, Math.PI * 2);
    menuBgCtx.fill();
    for (let i = 0; i < 4; i++) {
      const tw = (52 - i * 8) * sc, rw = (74 - i * 10) * sc, ty = py - i * 24 * sc;
      menuBgCtx.fillRect(px - tw / 2, ty - 22 * sc, tw, 22 * sc);
      menuBgCtx.beginPath();
      menuBgCtx.moveTo(px - rw / 2, ty - 18 * sc);
      menuBgCtx.lineTo(px, ty - 29 * sc);
      menuBgCtx.lineTo(px + rw / 2, ty - 18 * sc);
      menuBgCtx.closePath();
      menuBgCtx.fill();
      menuBgCtx.fillStyle = 'rgba(255, 208, 124, 0.78)';
      menuBgCtx.fillRect(px - 4 * sc, ty - 15 * sc, 8 * sc, 7 * sc);
      menuBgCtx.fillStyle = '#140e0d';
    }
    menuBgCtx.fillRect(px - 1.5 * sc, py - 122 * sc, 3 * sc, 26 * sc);

    for (const em of menuEmbers) {
      em.y -= em.vy * dt;
      em.x += Math.sin(t * 2 + em.ph) * 0.008 * dt;
      if (em.y < 0.15) { em.y = 1.04; em.x = Math.random(); }
      menuBgCtx.fillStyle = `rgba(255, 194, 102, ${0.42 + Math.sin(t * 4 + em.ph) * 0.25})`;
      menuBgCtx.fillRect(em.x * w, em.y * h, em.sz, em.sz);
    }

    for (const pt of menuPetals) {
      pt.x += (pt.vx + Math.sin(t + pt.rot) * 0.008) * dt;
      pt.y += pt.vy * dt;
      pt.rot += pt.spin * dt;
      if (pt.x > 1.06) pt.x = -0.06;
      if (pt.y > 1.06) { pt.y = -0.06; pt.x = Math.random(); }

      menuBgCtx.save();
      menuBgCtx.translate(pt.x * w, pt.y * h);
      menuBgCtx.rotate(pt.rot);
      menuBgCtx.fillStyle = 'rgba(248, 186, 202, 0.78)';
      menuBgCtx.beginPath();
      menuBgCtx.ellipse(0, 0, pt.sz, pt.sz * 0.52, 0, 0, Math.PI * 2);
      menuBgCtx.fill();
      menuBgCtx.restore();
    }
  }
  requestAnimationFrame(menuBgLoop);

  // ==================== ГЕОГРАФИЧЕСКАЯ КАРТА МИРА ====================
  const mapCanvas = document.getElementById('worldMapCanvas');
  const mapCtx = mapCanvas.getContext('2d');
  let selectedLoc = null;

  const MAP_W = 1600, MAP_H = 1000;
  const mapCam = {
    cx: MAP_W * 0.5, cz: MAP_H * 0.5, zoom: 1.0,
    targetCx: MAP_W * 0.5, targetCz: MAP_H * 0.5, targetZoom: 1.0,
    vx: 0, vz: 0
  };
  let mapCacheCanvas = null;
  let mapNeedsRedraw = true;

  function traceSmoothPoly(ctx, normPts, W, H) {
    const pts = normPts.map(p => [p[0] * W, p[1] * H]);
    ctx.beginPath();
    const n = pts.length;
    for (let i = 0; i < n; i++) {
      const curr = pts[i], next = pts[(i + 1) % n];
      const mx = (curr[0] + next[0]) * 0.5, my = (curr[1] + next[1]) * 0.5;
      if (i === 0) {
        const prev = pts[n - 1];
        ctx.moveTo((prev[0] + curr[0]) * 0.5, (prev[1] + curr[1]) * 0.5);
      }
      ctx.quadraticCurveTo(curr[0], curr[1], mx, my);
    }
    ctx.closePath();
  }

  function pointInPoly(nx, ny, poly) {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const xi = poly[i][0], yi = poly[i][1];
      const xj = poly[j][0], yj = poly[j][1];
      const intersect = ((yi > ny) !== (yj > ny)) && (nx < (xj - xi) * (ny - yi) / (yj - yi + 1e-9) + xi);
      if (intersect) inside = !inside;
    }
    return inside;
  }

  function ensureMapCache() {
    if (mapCacheCanvas) return;
    const W = 1920, H = 1200;
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const ctx = c.getContext('2d');

    let seed = 4099;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };

    const seaGrad = ctx.createRadialGradient(W * 0.52, H * 0.5, W * 0.1, W * 0.52, H * 0.5, W * 0.65);
    seaGrad.addColorStop(0, '#9fc2cc');
    seaGrad.addColorStop(0.65, '#86aebc');
    seaGrad.addColorStop(1, '#6f97a8');
    ctx.fillStyle = seaGrad;
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = 'rgba(42, 68, 82, 0.11)';
    ctx.lineWidth = 1.4;
    for (let x = 160; x < W; x += 160) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = 160; y < H; y += 160) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

    ctx.strokeStyle = 'rgba(240, 248, 250, 0.24)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 160; i++) {
      const wx = rand() * W, wy = rand() * H;
      ctx.beginPath();
      ctx.moveTo(wx - 15, wy);
      ctx.quadraticCurveTo(wx - 7, wy - 4, wx, wy);
      ctx.quadraticCurveTo(wx + 7, wy + 4, wx + 15, wy);
      ctx.stroke();
    }

    const landPolys = [WORLD_MAP_GEO.mainland, ...WORLD_MAP_GEO.islands];
    ctx.save();
    for (const poly of landPolys) {
      traceSmoothPoly(ctx, poly, W, H);
      ctx.strokeStyle = 'rgba(218, 232, 224, 0.42)';
      ctx.lineWidth = 24; ctx.stroke();
      ctx.strokeStyle = 'rgba(182, 210, 210, 0.34)';
      ctx.lineWidth = 42; ctx.stroke();
    }
    ctx.restore();

    ctx.save();
    ctx.beginPath();
    for (const poly of landPolys) {
      const pts = poly.map(p => [p[0] * W, p[1] * H]);
      const n = pts.length;
      for (let i = 0; i < n; i++) {
        const curr = pts[i], next = pts[(i + 1) % n];
        const mx = (curr[0] + next[0]) * 0.5, my = (curr[1] + next[1]) * 0.5;
        if (i === 0) {
          const prev = pts[n - 1];
          ctx.moveTo((prev[0] + curr[0]) * 0.5, (prev[1] + curr[1]) * 0.5);
        }
        ctx.quadraticCurveTo(curr[0], curr[1], mx, my);
      }
      ctx.closePath();
    }
    ctx.fillStyle = '#e4d3b0';
    ctx.fill();
    ctx.clip();

    for (let i = 0; i < 8000; i++) {
      ctx.fillStyle = rand() > 0.5 ? 'rgba(110, 78, 38, 0.05)' : 'rgba(255, 250, 232, 0.07)';
      ctx.fillRect(rand() * W, rand() * H, 2 + rand() * 5, 2 + rand() * 4);
    }

    for (const loc of LOCATIONS) {
      traceSmoothPoly(ctx, loc.countryPoly, W, H);
      ctx.fillStyle = loc.fillColor;
      ctx.fill();

      ctx.save();
      ctx.font = '700 80px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = 'rgba(54, 36, 18, 0.16)';
      const kx = (loc.mapPos[0] + (loc.id === 'konoha' ? 0.07 : (loc.id === 'suna' ? -0.08 : 0.06))) * W;
      const ky = (loc.mapPos[1] + (loc.id === 'iwa' ? -0.08 : -0.06)) * H;
      ctx.fillText(loc.kanji, kx, ky);
      ctx.restore();
    }

    ctx.save();
    for (const loc of LOCATIONS) {
      traceSmoothPoly(ctx, loc.countryPoly, W, H);
      ctx.strokeStyle = 'rgba(72, 48, 24, 0.56)';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([12, 8]);
      ctx.stroke();
    }
    ctx.restore();

    for (let i = 0; i < 220; i++) {
      const gx = (0.06 + rand() * 0.88) * W;
      const gy = (0.11 + rand() * 0.78) * H;
      let near = false;
      for (const loc of LOCATIONS) {
        if (Math.hypot(gx - loc.mapPos[0] * W, gy - loc.mapPos[1] * H) < 92) { near = true; break; }
      }
      if (near) continue;

      if (rand() > 0.45) {
        const mh = 11 + rand() * 11, mw = 10 + rand() * 8;
        ctx.fillStyle = 'rgba(246, 236, 212, 0.45)';
        ctx.beginPath(); ctx.moveTo(gx - mw, gy + 7); ctx.lineTo(gx, gy - mh); ctx.lineTo(gx + mw, gy + 7); ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(78, 52, 26, 0.22)';
        ctx.beginPath(); ctx.moveTo(gx, gy - mh); ctx.lineTo(gx + mw, gy + 7); ctx.lineTo(gx + 1.5, gy + 7); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(66, 44, 22, 0.52)';
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(gx - mw, gy + 7); ctx.lineTo(gx, gy - mh); ctx.lineTo(gx + mw, gy + 7); ctx.stroke();
      } else {
        ctx.fillStyle = 'rgba(68, 96, 52, 0.24)';
        ctx.beginPath();
        ctx.arc(gx, gy, 5.2, 0, Math.PI * 2);
        ctx.arc(gx + 5, gy + 2, 4.0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(54, 44, 24, 0.28)';
        ctx.lineWidth = 1.1;
        ctx.beginPath(); ctx.arc(gx, gy, 5.2, Math.PI * 0.9, Math.PI * 2.15); ctx.stroke();
      }
    }

    const mapRivers = [
      [[0.36, 0.14], [0.39, 0.30], [0.43, 0.48], [0.45, 0.68], [0.44, 0.77]],
      [[0.58, 0.47], [0.55, 0.58], [0.58, 0.70]],
      [[0.12, 0.52], [0.22, 0.62], [0.32, 0.72]],
      [[0.71, 0.14], [0.74, 0.28], [0.78, 0.40]]
    ];
    ctx.strokeStyle = '#6f9eb0';
    ctx.lineWidth = 4.0;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const rv of mapRivers) {
      ctx.beginPath();
      rv.forEach((p, idx) => {
        if (idx === 0) ctx.moveTo(p[0] * W, p[1] * H);
        else ctx.lineTo(p[0] * W, p[1] * H);
      });
      ctx.stroke();
    }
    ctx.restore();

    for (const poly of landPolys) {
      traceSmoothPoly(ctx, poly, W, H);
      ctx.strokeStyle = 'rgba(62, 42, 22, 0.76)';
      ctx.lineWidth = 3.0;
      ctx.stroke();
    }

    ctx.strokeStyle = 'rgba(54, 36, 18, 0.75)';
    ctx.lineWidth = 6.5;
    ctx.strokeRect(14, 14, W - 28, H - 28);
    ctx.strokeStyle = 'rgba(54, 36, 18, 0.42)';
    ctx.lineWidth = 2;
    ctx.strokeRect(27, 27, W - 54, H - 54);

    ctx.save();
    ctx.translate(W - 135, H - 125);
    ctx.strokeStyle = 'rgba(46, 32, 18, 0.62)';
    ctx.fillStyle = 'rgba(46, 32, 18, 0.54)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 0, 42, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 54, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 8; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 4);
      const len = i % 2 === 0 ? 60 : 36, hw = i % 2 === 0 ? 8.5 : 5.5;
      ctx.beginPath(); ctx.moveTo(0, -len); ctx.lineTo(hw, -8); ctx.lineTo(0, 0); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(0, -len); ctx.lineTo(-hw, -8); ctx.lineTo(0, 0); ctx.closePath(); ctx.stroke();
      ctx.restore();
    }
    ctx.restore();

    mapCacheCanvas = c;
  }

  function resizeMapCanvas() {
    const rect = mapCanvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 1.6);
    mapCanvas.width = Math.max(1, Math.floor(rect.width * dpr));
    mapCanvas.height = Math.max(1, Math.floor(rect.height * dpr));
    mapCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function getMapScale(z = mapCam.zoom) {
    const rect = mapCanvas.getBoundingClientRect();
    return Math.min(rect.width / MAP_W, rect.height / MAP_H) * 0.96 * z;
  }

  function mapToScreen(mx, my) {
    const rect = mapCanvas.getBoundingClientRect();
    const s = getMapScale();
    return {
      x: rect.width * 0.5 + (mx - mapCam.cx) * s,
      y: rect.height * 0.5 + (my - mapCam.cz) * s
    };
  }

  function screenToMap(sx, sy) {
    const rect = mapCanvas.getBoundingClientRect();
    const s = getMapScale();
    return {
      x: mapCam.cx + (sx - rect.width * 0.5) / s,
      y: mapCam.cz + (sy - rect.height * 0.5) / s
    };
  }

  function drawWorldMap() {
    ensureMapCache();
    const rect = mapCanvas.getBoundingClientRect();
    const w = rect.width, h = rect.height;

    mapCtx.fillStyle = '#7198a8';
    mapCtx.fillRect(0, 0, w, h);

    const tl = mapToScreen(0, 0);
    const br = mapToScreen(MAP_W, MAP_H);
    const drawW = br.x - tl.x, drawH = br.y - tl.y;

    mapCtx.drawImage(mapCacheCanvas, tl.x, tl.y, drawW, drawH);

    if (selectedLoc) {
      mapCtx.save();
      mapCtx.translate(tl.x, tl.y);
      traceSmoothPoly(mapCtx, selectedLoc.countryPoly, drawW, drawH);
      mapCtx.fillStyle = 'rgba(154, 34, 28, 0.16)';
      mapCtx.fill();
      mapCtx.strokeStyle = '#8c1d18';
      mapCtx.lineWidth = 2.6;
      mapCtx.stroke();
      mapCtx.restore();
    }

    const curLand = getActiveLand();
    for (const loc of LOCATIONS) {
      const c = mapToScreen(loc.mapPos[0] * MAP_W, loc.mapPos[1] * MAP_H);
      const isSel = selectedLoc && selectedLoc.id === loc.id;
      const isCurrent = gameInitialized && curLand && curLand.id === loc.id;
      const badgeR = Math.max(16, Math.min(30, 23 * Math.sqrt(mapCam.zoom)));

      if (isSel || isCurrent) {
        mapCtx.beginPath();
        mapCtx.arc(c.x, c.y, badgeR + 6, 0, Math.PI * 2);
        mapCtx.strokeStyle = isSel ? 'rgba(140, 29, 24, 0.84)' : 'rgba(255, 248, 224, 0.88)';
        mapCtx.lineWidth = isSel ? 2.6 : 2.0;
        mapCtx.stroke();
      }

      mapCtx.beginPath();
      mapCtx.arc(c.x + 2, c.y + 2.5, badgeR, 0, Math.PI * 2);
      mapCtx.fillStyle = 'rgba(34, 20, 8, 0.28)';
      mapCtx.fill();

      mapCtx.beginPath();
      mapCtx.arc(c.x, c.y, badgeR, 0, Math.PI * 2);
      mapCtx.fillStyle = isSel ? '#fcf4e0' : '#efe1c0';
      mapCtx.fill();
      mapCtx.lineWidth = isSel ? 2.8 : 2.1;
      mapCtx.strokeStyle = isSel ? '#8c1d18' : loc.inkColor;
      mapCtx.stroke();

      mapCtx.beginPath();
      mapCtx.arc(c.x, c.y, badgeR - 3.5, 0, Math.PI * 2);
      mapCtx.lineWidth = 0.9;
      mapCtx.strokeStyle = 'rgba(66, 44, 22, 0.36)';
      mapCtx.stroke();

      drawEmblem(mapCtx, loc.emblem, c.x, c.y, badgeR * 0.72, isSel ? '#8c1d18' : loc.inkColor);
    }

    const vig = mapCtx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.35, w / 2, h / 2, Math.max(w, h) * 0.75);
    vig.addColorStop(0, 'rgba(255, 248, 226, 0)');
    vig.addColorStop(1, 'rgba(38, 28, 16, 0.26)');
    mapCtx.fillStyle = vig;
    mapCtx.fillRect(0, 0, w, h);
  }

  let mapPrev = performance.now();
  function mapAnimLoop(now) {
    requestAnimationFrame(mapAnimLoop);
    if (activeScreen !== 'map') { mapPrev = now; return; }
    const dt = Math.min(0.05, (now - mapPrev) / 1000);
    mapPrev = now;

    if (!mapDrag) {
      if (Math.hypot(mapCam.vx, mapCam.vz) > 4) {
        mapCam.targetCx = Math.max(0, Math.min(MAP_W, mapCam.targetCx + mapCam.vx * dt));
        mapCam.targetCz = Math.max(0, Math.min(MAP_H, mapCam.targetCz + mapCam.vz * dt));
        const friction = Math.exp(-6.5 * dt);
        mapCam.vx *= friction;
        mapCam.vz *= friction;
      } else {
        mapCam.vx = 0; mapCam.vz = 0;
      }
    }

    const k = 1 - Math.exp(-14 * dt);
    const dCx = mapCam.targetCx - mapCam.cx;
    const dCz = mapCam.targetCz - mapCam.cz;
    const dZ = mapCam.targetZoom - mapCam.zoom;

    if (Math.abs(dCx) > 0.1 || Math.abs(dCz) > 0.1 || Math.abs(dZ) > 0.0008 || mapNeedsRedraw) {
      mapCam.cx += dCx * k;
      mapCam.cz += dCz * k;
      mapCam.zoom += dZ * k;
      drawWorldMap();
      mapNeedsRedraw = false;
    }
  }
  requestAnimationFrame(mapAnimLoop);

  function selectMapLocation(loc) {
    selectedLoc = loc;
    const card = document.getElementById('mapEnterCard');
    if (!loc) {
      card.classList.remove('show');
      mapNeedsRedraw = true;
      return;
    }
    SFX.playClick();
    document.getElementById('selLocType').textContent = loc.region;
    document.getElementById('selLocName').textContent = loc.name;
    document.getElementById('selLocMeta').textContent = `Земля 3600 × 3600 м • Деревня ${VILLAGE_RADIUS} м`;
    document.getElementById('selLocDesc').textContent = loc.desc;

    const ec = document.getElementById('selectedEmblemCanvas');
    const ectx = ec.getContext('2d');
    ectx.clearRect(0, 0, ec.width, ec.height);
    drawEmblem(ectx, loc.emblem, ec.width / 2, ec.height / 2, ec.width * 0.36, loc.inkColor);

    mapCam.targetCx = loc.mapPos[0] * MAP_W;
    mapCam.targetCz = loc.mapPos[1] * MAP_H;

    card.classList.add('show');
    mapNeedsRedraw = true;
  }

  document.getElementById('btnMapCardClose').addEventListener('click', () => { SFX.playClick(); selectMapLocation(null); });

  let mapDrag = false, mapMoved = false, mapLast = { x: 0, y: 0, t: 0 }, mapPinch = 0;

  function pickMap(cx, cy) {
    const rect = mapCanvas.getBoundingClientRect();
    const mp = screenToMap(cx - rect.left, cy - rect.top);
    const nx = mp.x / MAP_W, ny = mp.y / MAP_H;

    let best = null, bestD = Infinity;
    for (const loc of LOCATIONS) {
      const d = Math.hypot(nx - loc.mapPos[0], ny - loc.mapPos[1]);
      if (d < 0.085 / Math.sqrt(mapCam.zoom) && d < bestD) { bestD = d; best = loc; }
    }
    if (!best) {
      for (const loc of LOCATIONS) {
        if (pointInPoly(nx, ny, loc.countryPoly)) { best = loc; break; }
      }
    }
    selectMapLocation(best);
  }

  mapCanvas.addEventListener('touchstart', (e) => {
    e.preventDefault();
    mapCam.vx = 0; mapCam.vz = 0;
    if (e.touches.length === 1) {
      mapDrag = true; mapMoved = false;
      mapLast = { x: e.touches[0].clientX, y: e.touches[0].clientY, t: performance.now() };
    } else if (e.touches.length === 2) {
      mapDrag = false; mapMoved = true;
      mapPinch = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
    }
  }, { passive: false });

  mapCanvas.addEventListener('touchmove', (e) => {
    e.preventDefault();
    const now = performance.now();
    if (e.touches.length === 1 && mapDrag) {
      const dx = e.touches[0].clientX - mapLast.x;
      const dy = e.touches[0].clientY - mapLast.y;
      if (Math.hypot(dx, dy) > 4) mapMoved = true;
      const s = getMapScale(mapCam.targetZoom);
      const dtMove = Math.max(0.008, (now - mapLast.t) / 1000);
      mapCam.targetCx = Math.max(0, Math.min(MAP_W, mapCam.targetCx - dx / s));
      mapCam.targetCz = Math.max(0, Math.min(MAP_H, mapCam.targetCz - dy / s));
      mapCam.vx = (-dx / s) / dtMove * 0.45;
      mapCam.vz = (-dy / s) / dtMove * 0.45;
      mapLast = { x: e.touches[0].clientX, y: e.touches[0].clientY, t: now };
    } else if (e.touches.length === 2) {
      const d = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      if (mapPinch > 0) {
        mapCam.targetZoom = Math.max(0.9, Math.min(3.5, mapCam.targetZoom * (d / mapPinch)));
      }
      mapPinch = d;
    }
  }, { passive: false });

  mapCanvas.addEventListener('touchend', (e) => {
    if (e.touches.length === 0 && !mapMoved && e.changedTouches.length > 0) {
      mapCam.vx = 0; mapCam.vz = 0;
      pickMap(e.changedTouches[0].clientX, e.changedTouches[0].clientY);
    }
    if (e.touches.length < 2) mapPinch = 0;
    if (e.touches.length === 0) mapDrag = false;
  });

  mapCanvas.addEventListener('mousedown', (e) => {
    mapDrag = true; mapMoved = false; mapCam.vx = 0; mapCam.vz = 0;
    mapLast = { x: e.clientX, y: e.clientY, t: performance.now() };
  });
  window.addEventListener('mousemove', (e) => {
    if (!mapDrag || activeScreen !== 'map') return;
    const dx = e.clientX - mapLast.x, dy = e.clientY - mapLast.y;
    if (Math.hypot(dx, dy) > 4) mapMoved = true;
    const s = getMapScale(mapCam.targetZoom);
    mapCam.targetCx = Math.max(0, Math.min(MAP_W, mapCam.targetCx - dx / s));
    mapCam.targetCz = Math.max(0, Math.min(MAP_H, mapCam.targetCz - dy / s));
    mapLast = { x: e.clientX, y: e.clientY, t: performance.now() };
  });
  window.addEventListener('mouseup', (e) => {
    if (mapDrag && activeScreen === 'map') {
      if (!mapMoved) pickMap(e.clientX, e.clientY);
      mapDrag = false;
    }
  });
  mapCanvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    mapCam.targetZoom = Math.max(0.9, Math.min(3.5, mapCam.targetZoom * (e.deltaY < 0 ? 1.14 : 0.87)));
  }, { passive: false });

  document.getElementById('btnEnterLocation').addEventListener('click', () => {
    if (selectedLoc) { SFX.playClick(); enterLandWorld(selectedLoc); }
  });

  // ==================== ДОМ: СТУДИЯ ПЕРСОНАЖА ====================
  let homeRenderer, homeScene, homeCamera, homeChar = null;
  let homePetals = [];
  let homeInited = false;
  let homeRotY = 0.22, homeTargetRotY = 0.22;
  let homeCamX = 0.72, homeTargetCamX = 0.72;
  let activeHomeTab = 'char';

  const homeAnim = {
    mode: 'idle',
    animPhase: 0,
    onGround: true,
    onWall: false,
    velY: 0,
    isFlipping: false,
    flipAngle: 0,
    attackTimer: 0,
    attackDur: 0.30,
    comboStep: 0,
    specialTimer: 0,
    specialDur: 0.46,
    specialKind: 'launcher',
    skillTimer: 0,
    skillDur: 0.46,
    skillAnim: 'push',
    isBlocking: false,
    isCharging: false,
    dashTimer: 0,
    landSquash: 0,
    chakraFeet: 0,
    turnRate: 0,
    accelPitch: 0,
    previewY: 0,
    demoTimer: 0,
    weaponId: playerProfile.equippedWeapon
  };

  function rebuildHomeChar() {
    if (!homeScene) return;
    if (homeChar) {
      homeScene.remove(homeChar.root);
      disposeShinobi(homeChar);
    }
    homeAnim.weaponId = playerProfile.equippedWeapon;
    homeChar = createShinobi(appearance, playerProfile.equippedWeapon);
    homeScene.add(homeChar.root);
  }

  function initHomePreview() {
    if (homeInited) return;
    const canvas = document.getElementById('homePreviewCanvas');
    homeRenderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    homeRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));

    homeScene = new THREE.Scene();
    homeCamera = new THREE.PerspectiveCamera(36, window.innerWidth / window.innerHeight, 0.1, 60);
    homeCamera.position.set(homeCamX, 1.24, 4.55);
    homeCamera.lookAt(homeCamX, 1.00, 0);

    homeScene.add(new THREE.HemisphereLight(0xfff6e6, 0x3f3024, 0.92));
    const keyLight = new THREE.DirectionalLight(0xfff2da, 0.95);
    keyLight.position.set(3.2, 5.2, 4.6);
    homeScene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0xe0a268, 0.45);
    rimLight.position.set(-3.8, 3.0, -3.4);
    homeScene.add(rimLight);

    const ped = new THREE.Mesh(
      new THREE.CylinderGeometry(1.18, 1.32, 0.16, 28),
      new THREE.MeshLambertMaterial({ color: 0x4f3827 })
    );
    ped.position.y = -0.08;
    homeScene.add(ped);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(1.16, 0.028, 8, 32),
      new THREE.MeshBasicMaterial({ color: 0xdcb872 })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.01;
    homeScene.add(ring);

    const shGeo = new THREE.CircleGeometry(0.50, 16);
    shGeo.rotateX(-Math.PI / 2);
    const homeShadow = new THREE.Mesh(
      shGeo,
      new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.34, depthWrite: false })
    );
    homeShadow.position.y = 0.015;
    homeScene.add(homeShadow);

    const pGeo = new THREE.BoxGeometry(0.055, 0.012, 0.038);
    const pMat = new THREE.MeshBasicMaterial({ color: 0xf4b6c8, transparent: true, opacity: 0.68 });
    for (let i = 0; i < 16; i++) {
      const m = new THREE.Mesh(pGeo, pMat);
      m.position.set((Math.random() - 0.5) * 4.6, Math.random() * 2.8, -1.6 + Math.random() * 2.4);
      homeScene.add(m);
      homePetals.push({
        mesh: m,
        vy: 0.16 + Math.random() * 0.18,
        vx: 0.11 + Math.random() * 0.16,
        spin: 1.1 + Math.random() * 1.8
      });
    }

    rebuildHomeChar();

    let hDrag = false, hLastX = 0;
    canvas.addEventListener('touchstart', (e) => {
      if (e.touches.length === 1) { hDrag = true; hLastX = e.touches[0].clientX; }
    }, { passive: true });
    canvas.addEventListener('touchmove', (e) => {
      if (hDrag && e.touches.length === 1) {
        homeTargetRotY += (e.touches[0].clientX - hLastX) * 0.013;
        hLastX = e.touches[0].clientX;
      }
    }, { passive: true });
    canvas.addEventListener('touchend', () => { hDrag = false; });
    canvas.addEventListener('mousedown', (e) => { hDrag = true; hLastX = e.clientX; });
    window.addEventListener('mousemove', (e) => {
      if (hDrag && activeScreen === 'home') {
        homeTargetRotY += (e.clientX - hLastX) * 0.011;
        hLastX = e.clientX;
      }
    });
    window.addEventListener('mouseup', () => { hDrag = false; });

    homeInited = true;
    let prev = performance.now();
    function homeLoop(now) {
      requestAnimationFrame(homeLoop);
      if (activeScreen !== 'home') { prev = now; return; }
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;

      const dampK = 1 - Math.exp(-10 * dt);
      homeCamX += (homeTargetCamX - homeCamX) * dampK;
      const prevRot = homeRotY;
      homeRotY += (homeTargetRotY - homeRotY) * (1 - Math.exp(-14 * dt));
      homeAnim.turnRate = Math.max(-1, Math.min(1, ((homeRotY - prevRot) / Math.max(0.008, dt)) * 0.25));

      homeCamera.position.set(homeCamX, 1.24, 4.55);
      homeCamera.lookAt(homeCamX, 1.00, 0);

      for (const pt of homePetals) {
        pt.mesh.position.y -= pt.vy * dt;
        pt.mesh.position.x += Math.sin(now * 0.001 + pt.spin) * pt.vx * dt;
        pt.mesh.rotation.x += pt.spin * dt;
        pt.mesh.rotation.y += pt.spin * 0.8 * dt;
        if (pt.mesh.position.y < -0.1) {
          pt.mesh.position.y = 2.9;
          pt.mesh.position.x = (Math.random() - 0.5) * 4.6;
        }
      }

      if (homeChar) {
        homeAnim.landSquash = Math.max(0, homeAnim.landSquash - dt * 5.0);
        homeAnim.isBlocking = homeAnim.mode === 'block';
        homeAnim.isCharging = homeAnim.mode === 'charge';

        if (homeAnim.mode === 'jump') {
          homeAnim.demoTimer += dt * 3.0;
          const jumpH = Math.max(0, Math.sin(homeAnim.demoTimer) * 1.15);
          if (homeAnim.previewY > 0.04 && jumpH <= 0.04) homeAnim.landSquash = 0.8;
          homeAnim.previewY = jumpH;
          homeAnim.onGround = jumpH < 0.04;
          homeAnim.velY = Math.cos(homeAnim.demoTimer) * 6;
          homeAnim.isFlipping = false;
          homeAnim.attackTimer = 0;
          homeAnim.specialTimer = 0;
        } else if (homeAnim.mode === 'flip') {
          homeAnim.demoTimer += dt;
          if (!homeAnim.isFlipping && homeAnim.demoTimer > 0.42) {
            homeAnim.isFlipping = true;
            homeAnim.flipAngle = 0;
            homeAnim.demoTimer = 0;
          }
          const prevY = homeAnim.previewY;
          homeAnim.previewY = homeAnim.isFlipping ? Math.sin((homeAnim.flipAngle / (Math.PI * 2)) * Math.PI) * 1.25 : 0;
          if (prevY > 0.05 && homeAnim.previewY <= 0.05) homeAnim.landSquash = 0.85;
          homeAnim.onGround = !homeAnim.isFlipping;
          homeAnim.attackTimer = 0;
          homeAnim.specialTimer = 0;
        } else if (homeAnim.mode === 'combo') {
          homeAnim.previewY = 0;
          homeAnim.onGround = true;
          homeAnim.isFlipping = false;
          homeAnim.specialTimer = 0;
          homeAnim.attackTimer -= dt;
          if (homeAnim.attackTimer <= -0.18) {
            homeAnim.comboStep = (homeAnim.comboStep % 4) + 1;
            homeAnim.attackDur = homeAnim.comboStep === 4 ? 0.46 : 0.30;
            homeAnim.attackTimer = homeAnim.attackDur;
          }
        } else if (homeAnim.mode === 'special') {
          homeAnim.isFlipping = false;
          homeAnim.attackTimer = 0;
          homeAnim.specialTimer -= dt;
          if (homeAnim.specialTimer <= -0.40) {
            homeAnim.specialKind = playerProfile.equippedWeapon === 'none' ? 'launcher' : 'blade';
            homeAnim.specialDur = 0.48;
            homeAnim.specialTimer = homeAnim.specialDur;
          }
          const spK = homeAnim.specialTimer > 0 ? Math.sin((1 - homeAnim.specialTimer / homeAnim.specialDur) * Math.PI) : 0;
          homeAnim.previewY = spK * 0.95;
          homeAnim.onGround = homeAnim.previewY < 0.04;
        } else {
          homeAnim.previewY = 0;
          homeAnim.onGround = true;
          homeAnim.isFlipping = false;
          homeAnim.attackTimer = 0;
          homeAnim.specialTimer = 0;
        }

        animateShinobi(homeChar.parts, homeAnim, dt);
        homeChar.root.position.y = homeAnim.previewY;
        homeChar.root.rotation.y = homeRotY;
      }
      homeRenderer.render(homeScene, homeCamera);
    }
    requestAnimationFrame(homeLoop);
  }

  function resizeHomePreview() {
    if (!homeRenderer || !homeCamera) return;
    homeCamera.aspect = window.innerWidth / window.innerHeight;
    homeCamera.updateProjectionMatrix();
    homeRenderer.setSize(window.innerWidth, window.innerHeight, false);
  }

  const tabMap = { char: 'tabChar', elements: 'tabElements', bloodline: 'tabBloodline' };
  document.querySelectorAll('.home-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      SFX.playClick();
      activeHomeTab = btn.dataset.tab;
      document.querySelectorAll('.home-tab').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      Object.values(tabMap).forEach(id => document.getElementById(id).classList.remove('active'));
      document.getElementById(tabMap[activeHomeTab]).classList.add('active');
      homeTargetCamX = activeHomeTab === 'char' ? 0.72 : 0;
    });
  });

  document.querySelectorAll('.anim-chip').forEach(btn => {
    btn.addEventListener('click', () => {
      SFX.playClick();
      document.querySelectorAll('.anim-chip').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      homeAnim.mode = btn.dataset.anim;
      homeAnim.demoTimer = 0;
      homeAnim.isFlipping = false;
      homeAnim.flipAngle = 0;
      homeAnim.comboStep = 0;
      homeAnim.attackTimer = 0;
      homeAnim.specialTimer = 0;
      if (homeAnim.mode === 'flip') {
        homeAnim.isFlipping = true;
        SFX.playDoubleJump();
      } else if (homeAnim.mode === 'combo') {
        homeAnim.comboStep = 1;
        homeAnim.attackDur = 0.30;
        homeAnim.attackTimer = 0.30;
        SFX.playAttack(1, playerProfile.equippedWeapon);
      } else if (homeAnim.mode === 'special') {
        homeAnim.specialKind = playerProfile.equippedWeapon === 'none' ? 'launcher' : 'blade';
        homeAnim.specialDur = 0.48;
        homeAnim.specialTimer = 0.48;
        SFX.playSpecial(playerProfile.equippedWeapon);
      } else if (homeAnim.mode === 'jump') {
        SFX.playJump();
      } else if (homeAnim.mode === 'block') {
        SFX.playBlock();
      }
    });
  });

  function setupAppearanceUI() {
    function buildPills(containerId, key, list) {
      const el = document.getElementById(containerId);
      list.forEach((label, idx) => {
        const b = document.createElement('button');
        b.className = 'style-pill' + (appearance[key] === idx ? ' active' : '');
        b.textContent = label;
        b.addEventListener('click', () => {
          SFX.playClick();
          appearance[key] = idx;
          el.querySelectorAll('.style-pill').forEach(x => x.classList.remove('active'));
          b.classList.add('active');
          rebuildHomeChar();
          saveProgress();
        });
        el.appendChild(b);
      });
    }

    function buildSwatches(containerId, key, palette) {
      const el = document.getElementById(containerId);
      palette.forEach(hex => {
        const sw = document.createElement('div');
        sw.className = 'color-swatch' + (appearance[key] === hex ? ' active' : '');
        sw.style.background = '#' + hex.toString(16).padStart(6, '0');
        sw.addEventListener('click', () => {
          SFX.playClick();
          appearance[key] = hex;
          el.querySelectorAll('.color-swatch').forEach(x => x.classList.remove('active'));
          sw.classList.add('active');
          rebuildHomeChar();
          saveProgress();
        });
        el.appendChild(sw);
      });
    }

    buildPills('hairStylePicker', 'hairStyle', OPTIONS.hairStyles);
    buildSwatches('hairColorPicker', 'hairColor', OPTIONS.hairColors);
    buildPills('eyeStylePicker', 'eyeStyle', OPTIONS.eyeStyles);
    buildSwatches('eyeColorPicker', 'eyeColor', OPTIONS.eyeColors);
    buildPills('mouthStylePicker', 'mouthStyle', OPTIONS.mouthStyles);
    buildPills('markStylePicker', 'markStyle', OPTIONS.markStyles);
    buildSwatches('skinColorPicker', 'skinColor', OPTIONS.skinColors);
    buildPills('headbandStylePicker', 'headbandStyle', OPTIONS.headbandStyles);
    buildPills('outfitStylePicker', 'outfitStyle', OPTIONS.outfitStyles);
    buildSwatches('outfitColorPicker', 'outfitColor', OPTIONS.outfitColors);
    buildPills('accessoryPicker', 'accessory', OPTIONS.accessories);
    buildSwatches('accentColorPicker', 'accentColor', OPTIONS.accentColors);
  }
  setupAppearanceUI();

  // ==================== СПИНЫ И РАЗДЕЛЬНАЯ РУЛЕТКА ====================
  const spinsCountEl = document.getElementById('spinsCount');
  const allSpinButtons = [
    document.getElementById('btnSpinEl0'),
    document.getElementById('btnSpinEl1'),
    document.getElementById('btnSpinBl0'),
    document.getElementById('btnSpinBl1')
  ];
  let isSpinning = false;

  function updateSpinsUI() {
    spinsCountEl.textContent = playerProfile.spins;
    allSpinButtons.forEach(b => {
      b.disabled = isSpinning || playerProfile.spins <= 0;
      b.textContent = playerProfile.spins > 0 ? 'КРУТИТЬ (-1)' : 'НЕТ СПИНОВ';
    });
  }

  document.getElementById('btnAddSpins').addEventListener('click', () => {
    SFX.playClick();
    playerProfile.spins += 10;
    updateSpinsUI();
    saveProgress();
  });

  function renderCrestSlot(prefix, idx, item) {
    const k = document.getElementById(`${prefix}Kanji${idx}`);
    const n = document.getElementById(`${prefix}Name${idx}`);
    const s = document.getElementById(`${prefix}Sub${idx}`);
    const ring = document.getElementById(`${prefix}Ring${idx}`);
    const card = document.getElementById(`${prefix}Card${idx}`);
    if (!item) {
      k.textContent = '—'; k.style.color = '#f3d299';
      n.textContent = 'Пусто';
      s.textContent = prefix === 'el' ? 'Нет стихии' : 'Нет родословной';
      ring.style.borderColor = '#d4af72';
      ring.style.boxShadow = 'inset 0 0 14px rgba(0,0,0,0.65)';
      card.style.borderColor = 'rgba(220, 184, 118, 0.55)';
    } else {
      k.textContent = item.kanji; k.style.color = item.color;
      n.textContent = item.name;
      s.textContent = item.sub;
      ring.style.borderColor = item.color;
      ring.style.boxShadow = `inset 0 0 14px rgba(0,0,0,0.65), 0 0 16px ${item.color}55`;
      card.style.borderColor = item.color;
    }
  }

  [0, 1].forEach(i => {
    renderCrestSlot('el', i, playerProfile.elements[i]);
    renderCrestSlot('bl', i, playerProfile.bloodlines[i]);
  });
  updateSpinsUI();

  function spinIndividualSlot(pool, prefix, slotIndex, storeArr) {
    if (isSpinning || playerProfile.spins <= 0) return;
    playerProfile.spins -= 1;
    isSpinning = true;
    updateSpinsUI();
    saveProgress();

    const card = document.getElementById(`${prefix}Card${slotIndex}`);
    card.classList.remove('glow-flash');
    let ticks = 15;
    const step = () => {
      const pick = pool[Math.floor(Math.random() * pool.length)];
      renderCrestSlot(prefix, slotIndex, pick);
      ticks--;
      if (ticks > 0) {
        SFX.playTick(0.86 + (15 - ticks) * 0.032);
        setTimeout(step, 50 + (15 - ticks) * 12);
      } else {
        storeArr[slotIndex] = pick;
        if (prefix === 'bl' && !getEquippedModeDef()) {
          const m = getModeForBloodlineName(pick.name);
          if (m) {
            playerProfile.equippedModeId = m.id;
            playerProfile.modeStage = 1;
            syncModeButtonUI();
          }
        }
        sanitizeEquippedSkills();
        syncSkillBarUI();
        SFX.playReveal();
        card.classList.add('glow-flash');
        setTimeout(() => card.classList.remove('glow-flash'), 650);
        saveProgress();
        isSpinning = false;
        updateSpinsUI();
      }
    };
    step();
  }

  document.getElementById('btnSpinEl0').addEventListener('click', () => spinIndividualSlot(ELEMENTS, 'el', 0, playerProfile.elements));
  document.getElementById('btnSpinEl1').addEventListener('click', () => spinIndividualSlot(ELEMENTS, 'el', 1, playerProfile.elements));
  document.getElementById('btnSpinBl0').addEventListener('click', () => spinIndividualSlot(BLOODLINES, 'bl', 0, playerProfile.bloodlines));
  document.getElementById('btnSpinBl1').addEventListener('click', () => spinIndividualSlot(BLOODLINES, 'bl', 1, playerProfile.bloodlines));

  // ==================== 3D ИГРОВОЙ ДВИЖОК (ОПТИМИЗИРОВАН ПОД СТАБИЛЬНЫЕ 60 FPS ПРИ ПРЫЖКАХ) ====================
  let renderer, scene, camera;
  let skillEngine = null;
  let sunLight = null;
  let skyGroup = null;
  let villageBuilt = null;
  let bridgesBuilt = null;
  let loadedLandId = null;
  let gameInitialized = false;
  let animLoopRunning = false;

  const loadedTerrainChunks = new Map();
  const loadedWildChunks = new Map();
  const colliderGrid = new SpatialColliderGrid(24);
  const playerQueryBuf = [];
  let activeDummySystems = [];
  let lastStreamCx = -999, lastStreamCz = -999;
  let chunksDirty = true;
  let streamPending = false;
  let battleTimer = 0;

  const camFrustum = new THREE.Frustum();
  const projScreenMat = new THREE.Matrix4();

  const UP_VEC = new THREE.Vector3(0, 1, 0);
  const tmpBasis = new THREE.Matrix4();
  const tmpQuat = new THREE.Quaternion();
  const tmpRight = new THREE.Vector3();
  const tmpUp = new THREE.Vector3();
  const tmpFwd = new THREE.Vector3();

  const initMaxMana = Math.round(100 + playerProfile.stats.health * 1.5);

  const player = {
    pos: new THREE.Vector3(VILLAGE_CENTER, 0, VILLAGE_CENTER + 24),
    velX: 0,
    velZ: 0,
    velY: 0,
    prevSpeed: 0,
    rotY: Math.PI,
    turnRate: 0,
    accelPitch: 0,
    stepVisualY: 0,
    onGround: true,
    onWater: false,
    onWall: false,
    wall: null,
    wallFwd: new THREE.Vector3(0, 1, 0),
    wallCooldown: 0,
    isRunning: true,
    jumpsUsed: 0,
    isFlipping: false,
    flipAngle: 0,
    comboStep: 0,
    attackTimer: 0,
    attackDur: 0.30,
    comboWindow: 0,
    attackQueued: false,
    lungeVel: 0,
    isBlocking: false,
    isCharging: false,
    dashTimer: 0,
    dashCooldown: 0,
    dashVx: 0,
    dashVz: 0,
    dashLocalX: 0,
    dashLocalZ: 1,
    specialTimer: 0,
    specialDur: 0.46,
    specialKind: 'launcher',
    specialCooldown: 0,
    // Состояние каста 28 техник (слоты 1–9)
    skillTimer: 0,
    skillDur: 0.44,
    skillAnim: 'push',
    // Мод и Мана
    modeHolding: false,
    modeHoldProg: 0,
    modeHoldDone: false,
    modeActive: false,
    modeColor: 0xe0342e,
    modeEyeColor: 0xff2222,
    modeStage: 1,
    modeSkillCd1: 0,
    modeSkillCd2: 0,
    shiftLock: false,
    landSquash: 0,
    animPhase: 0,
    lastStepBeat: 0,
    moveRatio: 0,
    chakraFeet: 0,
    hp: 100 + playerProfile.stats.health * 4,
    maxHp: 100 + playerProfile.stats.health * 4,
    chakra: 100 + playerProfile.stats.chakra * 4,
    maxChakra: 100 + playerProfile.stats.chakra * 4,
    mana: initMaxMana,
    maxMana: initMaxMana,
    mode: 'idle',
    weaponId: playerProfile.equippedWeapon,
    charObj: null,
    shadow: null
  };

  const camState = {
    yaw: 0, targetYaw: 0,
    pitch: 0.22, targetPitch: 0.22,
    dist: 6.0, targetDist: 6.0,
    smoothDist: 6.0,
    aimOffsetY: 1.68,
    minDist: 1.6,
    maxDist: 24.0,
    shake: 0,
    fovKick: 0
  };

  function disposeGroupGeometry(group) {
    if (!group) return;
    group.traverse((obj) => {
      if (obj.geometry && !(obj.userData && obj.userData.sharedGeo)) {
        obj.geometry.dispose();
      }
      if (obj.material) {
        if (Array.isArray(obj.material)) obj.material.forEach(m => m.dispose());
        else obj.material.dispose();
      }
    });
  }

  // ==================== ЛЕПЕСТКИ САКУРЫ ====================
  let worldPetalInst = null;
  const worldPetals = [];
  const petalDummy = new THREE.Object3D();

  function initWorldPetals() {
    const count = 22;
    const geo = new THREE.BoxGeometry(0.14, 0.025, 0.09);
    const mat = new THREE.MeshBasicMaterial({ color: 0xf7bfd0, transparent: true, opacity: 0.80 });
    worldPetalInst = new THREE.InstancedMesh(geo, mat, count);
    worldPetalInst.frustumCulled = false;
    for (let i = 0; i < count; i++) {
      worldPetals.push({
        ox: (Math.random() - 0.5) * 44,
        oy: 1.5 + Math.random() * 14,
        oz: (Math.random() - 0.5) * 44,
        vx: 0.7 + Math.random() * 0.9,
        vy: 0.45 + Math.random() * 0.55,
        vz: (Math.random() - 0.5) * 0.7,
        rx: Math.random() * 6,
        ry: Math.random() * 6,
        spin: 1.2 + Math.random() * 2.2
      });
    }
    scene.add(worldPetalInst);
  }

  function updateWorldPetals(dt, timeSec) {
    if (!worldPetalInst) return;
    const px = player.pos.x, py = player.pos.y, pz = player.pos.z;
    for (let i = 0; i < worldPetals.length; i++) {
      const pt = worldPetals[i];
      pt.ox += (pt.vx + Math.sin(timeSec * 1.1 + i) * 0.35) * dt;
      pt.oy -= pt.vy * dt;
      pt.oz += (pt.vz + Math.cos(timeSec * 0.9 + i) * 0.35) * dt;
      pt.rx += pt.spin * dt;
      pt.ry += pt.spin * 0.75 * dt;

      if (pt.oy < -0.5 || Math.abs(pt.ox) > 26 || Math.abs(pt.oz) > 26) {
        pt.ox = (Math.random() - 0.5) * 42;
        pt.oy = 11 + Math.random() * 7;
        pt.oz = (Math.random() - 0.5) * 42;
      }

      petalDummy.position.set(px + pt.ox, py + pt.oy, pz + pt.oz);
      petalDummy.rotation.set(pt.rx, pt.ry, 0);
      petalDummy.scale.setScalar(1);
      petalDummy.updateMatrix();
      worldPetalInst.setMatrixAt(i, petalDummy.matrix);
    }
    worldPetalInst.instanceMatrix.needsUpdate = true;
  }

  // ==================== ZERO-ALLOCATION VFX ПУЛЫ ====================
  const fullRingPool = [];
  const dustPool = [];
  const sparkPool = [];
  let fullRingCursor = 0, dustCursor = 0, sparkCursor = 0;

  function initVFXPools() {
    const fullGeo = new THREE.RingGeometry(0.56, 1.0, 16);
    const dGeo = new THREE.BoxGeometry(0.18, 0.18, 0.18);
    const sGeo = new THREE.BoxGeometry(0.10, 0.10, 0.36);

    const makeItem = (geo, doubleSide) => {
      const mat = new THREE.MeshBasicMaterial({
        color: 0xffffff, transparent: true, opacity: 0, depthWrite: false,
        side: doubleSide ? THREE.DoubleSide : THREE.FrontSide
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.visible = false;
      mesh.frustumCulled = false;
      scene.add(mesh);
      return {
        mesh, mat, active: false, life: 0, maxLife: 1,
        startScale: 1, endScale: 1, vx: 0, vy: 0, vz: 0, maxOpacity: 0.88
      };
    };

    for (let i = 0; i < 14; i++) fullRingPool.push(makeItem(fullGeo, true));
    for (let i = 0; i < 24; i++) dustPool.push(makeItem(dGeo, false));
    for (let i = 0; i < 32; i++) sparkPool.push(makeItem(sGeo, false));
  }

  function spawnRingVFX(x, y, z, color, startR, endR, life, tiltX = Math.PI / 2, rotY = 0) {
    if (!scene) return;
    const item = fullRingPool[fullRingCursor];
    fullRingCursor = (fullRingCursor + 1) % fullRingPool.length;
    item.active = true; item.life = life; item.maxLife = life;
    item.startScale = startR; item.endScale = endR;
    item.vx = 0; item.vy = 0.08; item.vz = 0;
    item.maxOpacity = 0.82;
    item.mat.color.setHex(color); item.mat.opacity = 0.82;
    item.mesh.position.set(x, y, z);
    item.mesh.rotation.set(tiltX, rotY, 0);
    item.mesh.scale.setScalar(startR);
    item.mesh.visible = true;
  }

  function spawnWallChakraRing(x, y, z, nx, ny, nz) {
    if (!scene) return;
    const item = fullRingPool[fullRingCursor];
    fullRingCursor = (fullRingCursor + 1) % fullRingPool.length;
    item.active = true; item.life = 0.30; item.maxLife = 0.30;
    item.startScale = 0.34; item.endScale = 1.05;
    item.vx = 0; item.vy = 0; item.vz = 0;
    item.maxOpacity = 0.88;
    item.mat.color.setHex(0x7be0ff); item.mat.opacity = 0.88;
    item.mesh.position.set(x + nx * 0.08, y + ny * 0.08, z + nz * 0.08);
    item.mesh.lookAt(x + nx * 2.0, y + ny * 2.0, z + nz * 2.0);
    item.mesh.scale.setScalar(0.34);
    item.mesh.visible = true;
  }

  function spawnDustBurst(x, y, z, count, color = 0xe3d6bd, spread = 2.2) {
    if (!scene) return;
    for (let i = 0; i < count; i++) {
      const item = dustPool[dustCursor];
      dustCursor = (dustCursor + 1) % dustPool.length;
      item.active = true; item.life = 0.34; item.maxLife = 0.34;
      item.startScale = 1.0; item.endScale = 0.14;
      item.vx = (Math.random() - 0.5) * spread;
      item.vy = 0.8 + Math.random() * 1.4;
      item.vz = (Math.random() - 0.5) * spread;
      item.maxOpacity = 0.65;
      item.mat.color.setHex(color); item.mat.opacity = 0.65;
      item.mesh.position.set(x + (Math.random() - 0.5) * 0.55, y + 0.08, z + (Math.random() - 0.5) * 0.55);
      item.mesh.rotation.set(0, 0, 0);
      item.mesh.scale.setScalar(1.0);
      item.mesh.visible = true;
    }
  }

  function spawnSparks(x, y, z, count, color = 0xffe4a1, dirX = 0, dirZ = 0) {
    if (!scene) return;
    for (let i = 0; i < count; i++) {
      const item = sparkPool[sparkCursor];
      sparkCursor = (sparkCursor + 1) % sparkPool.length;
      const vx = dirX * (2.6 + Math.random() * 2.8) + (Math.random() - 0.5) * 4.8;
      const vy = 0.6 + Math.random() * 2.8;
      const vz = dirZ * (2.6 + Math.random() * 2.8) + (Math.random() - 0.5) * 4.8;
      item.active = true; item.life = 0.22; item.maxLife = 0.22;
      item.startScale = 1.0; item.endScale = 0.10;
      item.vx = vx; item.vy = vy; item.vz = vz;
      item.maxOpacity = 0.94;
      item.mat.color.setHex(color); item.mat.opacity = 0.94;
      item.mesh.position.set(x, y, z);
      item.mesh.lookAt(x + vx, y + vy, z + vz);
      item.mesh.scale.setScalar(1.0);
      item.mesh.visible = true;
    }
  }

  function updateVFXPool(pool, dt) {
    for (let i = 0; i < pool.length; i++) {
      const v = pool[i];
      if (!v.active) continue;
      v.life -= dt;
      if (v.life <= 0) {
        v.active = false;
        v.mesh.visible = false;
      } else {
        const k = 1 - (v.life / v.maxLife);
        const sc = v.startScale + (v.endScale - v.startScale) * k;
        v.mesh.scale.setScalar(sc);
        v.mesh.position.x += v.vx * dt;
        v.mesh.position.y += v.vy * dt;
        v.mesh.position.z += v.vz * dt;
        v.mat.opacity = (1 - k) * v.maxOpacity;
      }
    }
  }

  function spawnComboVFX(step, hitPos = null) {
    if (!scene) return;
    const fx = Math.sin(player.rotY), fz = Math.cos(player.rotY);
    const sx = hitPos ? hitPos.x : (player.pos.x + fx * 1.10);
    const sz = hitPos ? hitPos.z : (player.pos.z + fz * 1.10);
    const sy = hitPos ? (hitPos.y + 1.25) : (player.pos.y + 1.15);
    const mainCol = player.modeActive ? player.modeColor : 0xffe4a1;

    if (step === 1) {
      spawnSparks(sx, sy, sz, hitPos ? 8 : 4, mainCol, fx, fz);
    } else if (step === 2) {
      spawnSparks(sx, sy + 0.06, sz, hitPos ? 9 : 5, mainCol, fx, fz);
    } else if (step === 3) {
      spawnSparks(sx, sy + 0.22, sz, hitPos ? 11 : 6, 0xfff4d6, fx, fz);
      spawnDustBurst(player.pos.x, player.pos.y, player.pos.z, 3);
    } else {
      spawnSparks(sx, sy, sz, hitPos ? 14 : 8, mainCol, fx, fz);
      spawnSparks(sx, sy + 0.1, sz, 4, 0xff7b54, fx, fz);
      spawnDustBurst(sx, player.pos.y, sz, 5, 0xe3d6bd, 3.8);
      camState.shake = hitPos ? 0.26 : 0.18;
      camState.fovKick = 4.2;
    }
  }

  function rebuildWorldPlayerMesh() {
    if (!scene) return;
    if (player.charObj) {
      scene.remove(player.charObj.root);
      disposeShinobi(player.charObj);
    }
    player.weaponId = playerProfile.equippedWeapon;
    player.charObj = createShinobi(appearance, playerProfile.equippedWeapon);
    player.charObj.root.position.copy(player.pos);
    player.charObj.root.quaternion.setFromAxisAngle(UP_VEC, player.rotY);
    scene.add(player.charObj.root);
  }

  function init3D() {
    if (gameInitialized) return;
    const canvas = document.getElementById('gameCanvas');
    // Отключаем лишние буферы alpha/stencil — заметно ускоряет рендер на мобильном GPU без потери чёткости!
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      stencil: false,
      powerPreference: 'high-performance'
    });
    renderer.shadowMap.enabled = false;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    applyTextureFiltering(renderer);

    scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0xc4dce6, 155, 450);

    camera = new THREE.PerspectiveCamera(58, window.innerWidth / window.innerHeight, 0.35, 580);

    scene.add(new THREE.HemisphereLight(0xfff5e4, 0x4b633c, 0.82));

    sunLight = new THREE.DirectionalLight(0xfff3db, 0.96);
    sunLight.position.set(140, 220, 90);
    sunLight.castShadow = false;
    sunLight.shadow.mapSize.set(1024, 1024);
    sunLight.shadow.camera.near = 10;
    sunLight.shadow.camera.far = 200;
    const sd = 45;
    sunLight.shadow.camera.left = -sd;
    sunLight.shadow.camera.right = sd;
    sunLight.shadow.camera.top = sd;
    sunLight.shadow.camera.bottom = -sd;
    sunLight.shadow.bias = -0.0006;
    scene.add(sunLight);
    scene.add(sunLight.target);

    rebuildWorldPlayerMesh();
    const shGeo = new THREE.CircleGeometry(0.56, 14);
    shGeo.rotateX(-Math.PI / 2);
    player.shadow = new THREE.Mesh(
      shGeo,
      new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.34, depthWrite: false })
    );
    scene.add(player.shadow);

    initWorldPetals();
    initVFXPools();

    // Подключаем 3D-движок всех 28 стихийных и клановых техник!
    skillEngine = new SkillEngine(scene, {
      getSurfaceHeight,
      onSkillHitDummy: (dummy, skill, dmgScale, statusNote) => {
        SFX.playDummyHit(skill.slotOrder >= 2 || dmgScale >= 1.3);
        battleTimer = 12.0;
        if (activeScreen === 'game') SFX.setMusicState('battle');
        const mb = getActiveModeBuffs();
        const totalNin = playerProfile.stats.ninjutsu + mb.ninjutsu;
        const totalTai = playerProfile.stats.taijutsu + mb.taijutsu;
        const mult = skill.dmgMult * dmgScale;
        const xpGain = Math.round((dummy.xpReward + totalNin * 0.18 + totalTai * 0.06) * mult);
        const ryoGain = Math.round(dummy.ryoReward * Math.max(1, mult * 0.9));
        grantTrainingRewards(xpGain, ryoGain, statusNote || skill.name);
      },
      onRestore: (hpAmt, cpAmt) => {
        if (hpAmt > 0) player.hp = Math.min(player.maxHp, player.hp + hpAmt);
        if (cpAmt > 0) player.chakra = Math.min(player.maxChakra, player.chakra + cpAmt);
        updateStatusBars();
      },
      sfx: SFX,
      spawnRing: spawnRingVFX,
      spawnDust: spawnDustBurst,
      spawnSparks: spawnSparks,
      shakeCam: (amt) => { camState.shake = Math.max(camState.shake, amt); }
    });

    applyGraphicsSettings();
    onGameResize();
    gameInitialized = true;
  }

  function applyGraphicsSettings() {
    if (!renderer) return;
    let dpr = 1;
    if (settings.quality === 'low') {
      dpr = Math.min(window.devicePixelRatio || 1, 0.95);
      scene.fog.near = 110; scene.fog.far = 330;
      camera.far = 500;
      renderer.shadowMap.enabled = false;
      if (sunLight) sunLight.castShadow = false;
      if (player.shadow) player.shadow.material.opacity = 0.36;
    } else if (settings.quality === 'medium') {
      // Идеальный баланс чёткости (antialias + мипмапы + 1.25 DPR) без просадок при прыжках на мобильном GPU!
      dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      scene.fog.near = 155; scene.fog.far = 440;
      camera.far = 560;
      renderer.shadowMap.enabled = false;
      if (sunLight) sunLight.castShadow = false;
      if (player.shadow) player.shadow.material.opacity = 0.34;
    } else {
      dpr = Math.min(window.devicePixelRatio || 1, 1.85);
      scene.fog.near = 195; scene.fog.far = 560;
      camera.far = 640;
      renderer.shadowMap.enabled = true;
      if (sunLight) sunLight.castShadow = true;
      if (player.shadow) player.shadow.material.opacity = 0.16;
    }
    renderer.setPixelRatio(dpr);
    onGameResize();
  }

  function onGameResize() {
    if (!renderer || !camera) return;
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight, false);
  }

  function clearCurrentLandScene() {
    if (skillEngine) skillEngine.clear();
    if (skyGroup) { scene.remove(skyGroup); disposeGroupGeometry(skyGroup); skyGroup = null; }
    if (villageBuilt) { scene.remove(villageBuilt.group); disposeGroupGeometry(villageBuilt.group); villageBuilt = null; }
    if (bridgesBuilt) { scene.remove(bridgesBuilt.group); disposeGroupGeometry(bridgesBuilt.group); bridgesBuilt = null; }
    for (const ch of loadedTerrainChunks.values()) { scene.remove(ch.group); disposeGroupGeometry(ch.group); }
    loadedTerrainChunks.clear();
    for (const ch of loadedWildChunks.values()) { scene.remove(ch.group); disposeGroupGeometry(ch.group); }
    loadedWildChunks.clear();
    colliderGrid.clear();
    activeDummySystems = [];
    lastStreamCx = -999; lastStreamCz = -999;
    chunksDirty = true;
  }

  function rebuildSpatialGrid() {
    colliderGrid.clear();
    activeDummySystems = [];
    if (villageBuilt) {
      colliderGrid.insertAll(villageBuilt.colliders);
      if (villageBuilt.dummySystem) activeDummySystems.push(villageBuilt.dummySystem);
    }
    if (bridgesBuilt) colliderGrid.insertAll(bridgesBuilt.colliders);
    for (const ch of loadedWildChunks.values()) {
      colliderGrid.insertAll(ch.colliders);
      if (ch.dummySystem) activeDummySystems.push(ch.dummySystem);
    }
  }

  function updateStreamedChunks(budget = 1) {
    const cs = TERRAIN_CHUNK_SIZE;
    const pcx = Math.floor(player.pos.x / cs);
    const pcz = Math.floor(player.pos.z / cs);

    if (!chunksDirty && !streamPending && pcx === lastStreamCx && pcz === lastStreamCz) return;
    // Не генерируем тяжёлые чанки прямо в момент прыжка — убирает микрофризы до 24–40 FPS!
    if (budget <= 1 && !player.onGround && !chunksDirty) return;

    lastStreamCx = pcx;
    lastStreamCz = pcz;
    chunksDirty = false;

    const land = getActiveLand();
    const maxChunkIdx = Math.floor(WORLD_SIZE / cs) - 1;
    let builtCount = 0;
    let collidersChanged = false;
    let hasMore = false;

    const neededTerrain = new Set();
    const missingTerrain = [];
    const terrRange = settings.quality === 'low' ? 1 : 2;
    const terrDistMax = settings.quality === 'low' ? 420 : 540;
    for (let dx = -terrRange; dx <= terrRange; dx++) {
      for (let dz = -terrRange; dz <= terrRange; dz++) {
        const cx = pcx + dx, cz = pcz + dz;
        if (cx < 0 || cz < 0 || cx > maxChunkIdx || cz > maxChunkIdx) continue;
        const dist = Math.hypot((cx + 0.5) * cs - player.pos.x, (cz + 0.5) * cs - player.pos.z);
        if (dist > terrDistMax) continue;
        const key = `${cx}_${cz}`;
        neededTerrain.add(key);
        if (!loadedTerrainChunks.has(key)) missingTerrain.push({ cx, cz, key, dist });
      }
    }
    if (missingTerrain.length > 1) missingTerrain.sort((a, b) => a.dist - b.dist);
    for (const item of missingTerrain) {
      if (builtCount >= budget) { hasMore = true; break; }
      const ch = generateTerrainChunk(item.cx, item.cz, land);
      scene.add(ch.group);
      loadedTerrainChunks.set(item.key, ch);
      builtCount++;
    }
    for (const [key, ch] of loadedTerrainChunks.entries()) {
      if (!neededTerrain.has(key)) {
        scene.remove(ch.group);
        disposeGroupGeometry(ch.group);
        loadedTerrainChunks.delete(key);
      }
    }

    const neededWild = new Set();
    const missingWild = [];
    const wildRange = settings.quality === 'high' ? 2 : 1;
    const wildDistMax = settings.quality === 'high' ? 450 : 370;
    for (let dx = -wildRange; dx <= wildRange; dx++) {
      for (let dz = -wildRange; dz <= wildRange; dz++) {
        const cx = pcx + dx, cz = pcz + dz;
        if (cx < 0 || cz < 0 || cx > maxChunkIdx || cz > maxChunkIdx) continue;
        const dist = Math.hypot((cx + 0.5) * cs - player.pos.x, (cz + 0.5) * cs - player.pos.z);
        if (dist > wildDistMax) continue;
        const key = `${cx}_${cz}`;
        neededWild.add(key);
        if (!loadedWildChunks.has(key)) missingWild.push({ cx, cz, key, dist });
      }
    }
    if (missingWild.length > 1) missingWild.sort((a, b) => a.dist - b.dist);
    for (const item of missingWild) {
      if (builtCount >= budget) { hasMore = true; break; }
      const built = generateWildChunk(item.cx, item.cz, land);
      scene.add(built.group);
      loadedWildChunks.set(item.key, built);
      builtCount++;
      collidersChanged = true;
    }
    for (const [key, ch] of loadedWildChunks.entries()) {
      if (!neededWild.has(key)) {
        scene.remove(ch.group);
        disposeGroupGeometry(ch.group);
        loadedWildChunks.delete(key);
        collidersChanged = true;
      }
    }

    streamPending = hasMore;
    if (collidersChanged) rebuildSpatialGrid();
  }

  // ==================== КЭШ МИНИ-КАРТЫ ====================
  let miniBgCanvas = null;
  let miniBgLandId = null;
  const MINI_TEX_SCALE = 0.2;

  function buildMinimapCache(land) {
    if (miniBgLandId === land.id && miniBgCanvas) return;
    const S = Math.round(WORLD_SIZE * MINI_TEX_SCALE);
    const c = document.createElement('canvas');
    c.width = S; c.height = S;
    const ctx = c.getContext('2d');
    const sc = MINI_TEX_SCALE;

    ctx.fillStyle = '#e4d2b0';
    ctx.fillRect(0, 0, S, S);

    ctx.strokeStyle = '#73a2b5';
    ctx.lineWidth = 6.5;
    for (const rFn of [getNorthRiverZ, getSouthRiverZ]) {
      ctx.beginPath();
      for (let wx = 0; wx <= WORLD_SIZE; wx += 40) {
        const wz = rFn(wx, land);
        if (wx === 0) ctx.moveTo(wx * sc, wz * sc);
        else ctx.lineTo(wx * sc, wz * sc);
      }
      ctx.stroke();
    }

    const vc = VILLAGE_CENTER * sc;
    ctx.strokeStyle = 'rgba(116, 86, 48, 0.54)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(vc, 0); ctx.lineTo(vc, S);
    ctx.moveTo(0, vc); ctx.lineTo(S, vc);
    ctx.stroke();

    const vr = VILLAGE_RADIUS * sc;
    ctx.beginPath();
    ctx.arc(vc, vc, vr, 0, Math.PI * 2);
    ctx.fillStyle = land.fillColor;
    ctx.fill();
    ctx.strokeStyle = land.inkColor;
    ctx.lineWidth = 2.6;
    ctx.stroke();

    ctx.strokeStyle = 'rgba(84, 58, 30, 0.35)';
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(vc, vc, 104 * sc, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(vc, vc, 210 * sc, 0, Math.PI * 2); ctx.stroke();

    ctx.fillStyle = '#9c2320';
    ctx.fillRect(vc - 4, vc - 3.5, 8, 7);

    const pgx = (VILLAGE_CENTER - 68) * sc, pgy = (VILLAGE_CENTER - 68) * sc;
    ctx.fillStyle = 'rgba(176, 128, 54, 0.68)';
    ctx.fillRect(pgx - 4.5, pgy - 4.5, 9, 9);

    for (const poly of OUTDOOR_POLYGONS) {
      const mx = poly.x * sc, my = poly.z * sc;
      ctx.fillStyle = 'rgba(176, 128, 54, 0.72)';
      ctx.strokeStyle = '#6e491c';
      ctx.lineWidth = 1.4;
      ctx.fillRect(mx - 5.5, my - 5.5, 11, 11);
      ctx.strokeRect(mx - 5.5, my - 5.5, 11, 11);
    }

    miniBgCanvas = c;
    miniBgLandId = land.id;
  }

  function enterLandWorld(land) {
    const loader = document.getElementById('loadingOverlay');
    document.getElementById('loadingText').textContent = `${land.region} — ${land.name}`;
    loader.classList.add('show');

    setTimeout(() => {
      init3D();
      setActiveLand(land);
      buildMinimapCache(land);

      if (loadedLandId !== land.id) {
        clearCurrentLandScene();
        scene.fog.color.setHex(land.fogColor);
        renderer.setClearColor(land.fogColor, 1);

        skyGroup = buildSkyAndClouds(land);
        scene.add(skyGroup);

        villageBuilt = generateVillageZone(land);
        scene.add(villageBuilt.group);

        bridgesBuilt = buildBridgesGroup(land);
        scene.add(bridgesBuilt.group);

        if (worldPetalInst) worldPetalInst.material.color.setHex(land.palette.sakura);
        loadedLandId = land.id;
      }

      if (skillEngine) skillEngine.clear();
      rebuildWorldPlayerMesh();
      deactivateMode(false);
      updateDerivedStats(false);
      const sx = VILLAGE_CENTER, sz = VILLAGE_CENTER + 24;
      const sy = getSurfaceHeight(sx, sz);
      player.pos.set(sx, sy, sz);
      player.velX = 0; player.velZ = 0; player.velY = 0;
      player.prevSpeed = 0;
      player.turnRate = 0;
      player.accelPitch = 0;
      player.stepVisualY = 0;
      player.onGround = true;
      player.onWater = false;
      player.onWall = false;
      player.wall = null;
      player.jumpsUsed = 0;
      player.isFlipping = false;
      player.isBlocking = false;
      player.isCharging = false;
      player.modeHolding = false;
      player.modeHoldProg = 0;
      player.dashTimer = 0;
      player.dashCooldown = 0;
      player.specialTimer = 0;
      player.specialCooldown = 0;
      player.skillTimer = 0;
      player.rotY = Math.PI;
      player.hp = player.maxHp;
      player.chakra = player.maxChakra;
      player.mana = player.maxMana;
      battleTimer = 0;

      camState.yaw = 0; camState.targetYaw = 0;
      camState.pitch = 0.22; camState.targetPitch = 0.22;
      camState.dist = 6.0; camState.targetDist = 6.0;
      camState.smoothDist = 6.0;
      camState.aimOffsetY = player.shiftLock ? 2.36 : 1.68;

      chunksDirty = true;
      updateStreamedChunks(40);
      rebuildSpatialGrid();
      syncModeButtonUI();
      syncSkillBarUI();
      prevHpShown = -1; prevChakraShown = -1; prevManaShown = -1;
      lastMiniX = -999; lastMiniZ = -999;
      updateStatusBars();
      showScreen('game');
      loader.classList.remove('show');

      if (!animLoopRunning) {
        animLoopRunning = true;
        lastTime = performance.now();
        requestAnimationFrame(gameLoop);
      }
    }, 60);
  }

  // ==================== 9 СЛОТОВ ТЕХНИК В ПРАВОМ ВЕРХНЕМ УГЛУ (КАСТ + ПЕРЕЗАРЯДКА) ====================
  const skillHudSlotEls = Array.from(document.querySelectorAll('#skillBarTopRight .skill-hud-slot'));
  const skillCooldowns = {}; // skillId -> remaining seconds
  const prevSlotCdStr = new Array(9).fill('');

  function syncSkillBarUI() {
    for (let i = 0; i < 9; i++) {
      const btn = skillHudSlotEls[i];
      if (!btn) continue;
      const kanjiEl = btn.querySelector('.shs-kanji');
      const cdEl = btn.querySelector('.shs-cd');
      const sid = playerProfile.equippedSkills[i];
      const sk = sid ? getSkillById(sid) : null;

      if (!sk) {
        btn.classList.remove('filled', 'on-cd', 'no-cp');
        btn.style.borderColor = '';
        kanjiEl.textContent = '';
        kanjiEl.style.color = '';
        cdEl.textContent = '';
        prevSlotCdStr[i] = '';
        btn.title = `Слот ${i + 1} (пусто)`;
      } else {
        btn.classList.add('filled');
        btn.style.borderColor = sk.color;
        kanjiEl.textContent = sk.kanji;
        kanjiEl.style.color = sk.color;
        btn.title = `${sk.name} (${sk.cpCost} CP • ${sk.effectTag})`;

        const cd = skillCooldowns[sid] || 0;
        if (cd > 0.05) {
          btn.classList.add('on-cd');
          const txt = cd >= 1 ? Math.ceil(cd).toString() : cd.toFixed(1);
          if (prevSlotCdStr[i] !== txt) {
            prevSlotCdStr[i] = txt;
            cdEl.textContent = txt;
          }
        } else {
          btn.classList.remove('on-cd');
          if (prevSlotCdStr[i] !== '') {
            prevSlotCdStr[i] = '';
            cdEl.textContent = '';
          }
        }
        btn.classList.toggle('no-cp', player.chakra < sk.cpCost);
      }
    }
  }

  function castSkillSlot(slotIdx) {
    if (isEditingLayout || !skillEngine) return;
    if (player.onWall || player.dashTimer > 0 || player.skillTimer > 0) return;

    const sid = playerProfile.equippedSkills[slotIdx];
    if (!sid) {
      showToast(`Слот ${slotIdx + 1} пуст — изучи технику в Свитке Шиноби`, 1500);
      return;
    }
    const sk = getSkillById(sid);
    if (!sk) return;

    const cd = skillCooldowns[sid] || 0;
    if (cd > 0.05) return;

    if (player.chakra < sk.cpCost) {
      showToast(`Нужно ${sk.cpCost} чакры для «${sk.name}»!`, 1300);
      return;
    }

    setChargingState(false);
    setBlockingState(false);
    endModeHold();

    player.chakra = Math.max(0, player.chakra - sk.cpCost);
    skillCooldowns[sid] = sk.cooldown;
    player.skillAnim = sk.castAnim || 'push';
    player.skillDur = sk.castDur || 0.44;
    player.skillTimer = player.skillDur;
    player.attackTimer = 0;
    player.specialTimer = 0;

    battleTimer = 12.0;
    if (activeScreen === 'game') SFX.setMusicState('battle');

    skillEngine.cast(sid, player, camState, activeDummySystems);
    updateStatusBars();
    syncSkillBarUI();
  }

  skillHudSlotEls.forEach((btn, idx) => {
    btn.addEventListener('touchstart', (e) => {
      if (isEditingLayout) return;
      e.preventDefault();
      e.stopPropagation();
      btn.classList.add('pressed');
      castSkillSlot(idx);
    }, { passive: false });
    btn.addEventListener('touchend', () => btn.classList.remove('pressed'));
    btn.addEventListener('touchcancel', () => btn.classList.remove('pressed'));
    btn.addEventListener('click', (e) => {
      if (isEditingLayout) return;
      e.stopPropagation();
      if (e.pointerType !== 'touch') castSkillSlot(idx);
    });
  });

  // ==================== АКТИВАЦИЯ МОДА УДЕРЖАНИЕМ + КОМБИНАЦИИ ====================
  const btnBlock = document.getElementById('btnBlock');
  const btnChakraCharge = document.getElementById('btnChakraCharge');
  const btnMode = document.getElementById('btnMode');
  const modeHoldArc = document.getElementById('modeHoldArc');
  const btnSpecial = document.getElementById('btnSpecial');
  const btnLockCam = document.getElementById('btnLockCam');
  const btnDash = document.getElementById('btnDash');
  const btnRunToggle = document.getElementById('btnRunToggle');
  const crosshairEl = document.getElementById('crosshair');
  const hudModeStatus = document.getElementById('hudModeStatus');

  function setModeHoldArc(ratio) {
    if (!modeHoldArc) return;
    const clamped = Math.max(0, Math.min(1, ratio));
    modeHoldArc.style.strokeDashoffset = (132 * (1 - clamped)).toFixed(1);
  }

  function syncModeButtonUI() {
    const mDef = getEquippedModeDef();
    btnMode.classList.toggle('equipped-ready', !!mDef && !player.modeActive);
    btnMode.classList.toggle('active', player.modeActive);
    if (player.modeActive && mDef) {
      const st = Math.max(1, Math.min(mDef.stageNames.length, playerProfile.modeStage || 1));
      hudModeStatus.textContent = `${mDef.kanji} ${mDef.stageNames[st - 1]}`;
      hudModeStatus.style.borderColor = mDef.color;
      hudModeStatus.classList.add('show');
    } else {
      hudModeStatus.classList.remove('show');
    }
  }

  function activateMode() {
    const mDef = getEquippedModeDef();
    if (!mDef) {
      showToast('Сначала надень режим в Свитке Шиноби (Родословная или Способности)', 2400);
      return;
    }
    if (player.mana < 15) {
      showToast('Недостаточно маны для пробуждения режима!', 1400);
      return;
    }
    const st = Math.max(1, Math.min(mDef.stageNames.length, playerProfile.modeStage || 1));
    player.modeActive = true;
    player.modeColor = mDef.colorHex;
    player.modeEyeColor = mDef.eyeHex;
    player.modeStage = st;
    updateDerivedStats(true);
    syncModeButtonUI();
    SFX.playModeActivate(st);
    spawnRingVFX(player.pos.x, player.pos.y + 0.12, player.pos.z, mDef.colorHex, 0.55, 3.2, 0.46);
    spawnSparks(player.pos.x, player.pos.y + 1.1, player.pos.z, 16, mDef.colorHex);
    camState.shake = 0.25;
    camState.fovKick = 6.0;
    showToast(`${mDef.name}: ${mDef.stageNames[st - 1]} пробуждён!`, 2100);
  }

  function deactivateMode(playSfx = true) {
    if (!player.modeActive) return;
    player.modeActive = false;
    updateDerivedStats(false);
    syncModeButtonUI();
    if (playSfx) {
      SFX.playModeDeactivate();
      showToast('Режим отключён', 1200);
    }
  }

  function startModeHold() {
    if (player.isBlocking) {
      castModeComboSkill(1);
      return;
    }
    const mDef = getEquippedModeDef();
    if (!mDef) {
      showToast('Нет надетого режима — надень в Родословной или Способностях', 2200);
      return;
    }
    if (!player.modeActive && player.mana < 15) {
      showToast('Мало маны — подожди восстановления!', 1500);
      return;
    }
    setChargingState(false);
    player.modeHolding = true;
    player.modeHoldProg = 0;
    player.modeHoldDone = false;
    btnMode.classList.add('holding');
    SFX.setCharging(true);
  }

  function endModeHold() {
    if (!player.modeHolding) return;
    const wasDone = player.modeHoldDone;
    const wasActive = player.modeActive;
    player.modeHolding = false;
    player.modeHoldProg = 0;
    player.modeHoldDone = false;
    btnMode.classList.remove('holding');
    setModeHoldArc(0);
    if (!player.isCharging) SFX.setCharging(false);

    if (!wasDone && !wasActive) {
      showToast('Удерживай кнопку Мод до заполнения кольца!', 1300);
    }
  }

  function toggleShiftLock() {
    player.shiftLock = !player.shiftLock;
    btnLockCam.classList.toggle('active', player.shiftLock);
    crosshairEl.classList.toggle('active', player.shiftLock);
    SFX.playLockToggle(player.shiftLock);
  }

  // ==================== МЯГКИЙ ДОВОРОТ К ЦЕЛИ И УДАРЫ ПО МАНЕКЕНАМ ====================
  function findNearestDummy(maxRange = 3.6, minDot = -0.2) {
    const fx = Math.sin(player.rotY), fz = Math.cos(player.rotY);
    let best = null, bestDist = maxRange;

    for (let s = 0; s < activeDummySystems.length; s++) {
      const sys = activeDummySystems[s];
      if (!sys) continue;
      for (let i = 0; i < sys.list.length; i++) {
        const d = sys.list[i];
        if (Math.abs(d.y - player.pos.y) > 3.5) continue;
        const dx = d.x - player.pos.x, dz = d.z - player.pos.z;
        const dist = Math.hypot(dx, dz);
        if (dist > maxRange) continue;
        const dot = (dx * fx + dz * fz) / Math.max(0.01, dist);
        if (dot >= minDot && dist < bestDist) {
          bestDist = dist;
          best = d;
        }
      }
    }
    return best ? { dummy: best, dist: bestDist } : null;
  }

  function softAimAssist(maxRange = 3.4) {
    const found = findNearestDummy(maxRange, 0.05);
    if (!found) return null;
    const dx = found.dummy.x - player.pos.x;
    const dz = found.dummy.z - player.pos.z;
    const tgtRot = Math.atan2(dx, dz);
    let diff = tgtRot - player.rotY;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    player.rotY += diff * 0.72;
    return found;
  }

  function strikeDummyObj(dummy, power, xpMul = 1.0, ryoMul = 1.0) {
    if (!dummy) return;
    const fx = Math.sin(player.rotY), fz = Math.cos(player.rotY);
    dummy.velX += fz * power;
    dummy.velZ -= fx * power;
    dummy.flash = 1.0;

    SFX.playDummyHit(power >= 8.5);
    battleTimer = 12.0;
    if (activeScreen === 'game') SFX.setMusicState('battle');

    const wObj = WEAPONS_CATALOG.find(w => w.id === playerProfile.equippedWeapon);
    const wBonus = wObj ? wObj.bonus : 0;
    const mb = getActiveModeBuffs();
    const totalTai = playerProfile.stats.taijutsu + mb.taijutsu;
    const totalNin = playerProfile.stats.ninjutsu + mb.ninjutsu;
    const xpGain = Math.round((dummy.xpReward + totalTai * 0.14 + totalNin * 0.08 + wBonus * 0.35) * xpMul);
    const ryoGain = Math.round(dummy.ryoReward * ryoMul);
    grantTrainingRewards(xpGain, ryoGain);
  }

  function castModeComboSkill(slot) {
    if (!player.modeActive) {
      showToast('Сначала пробуди Режим (удерживай кнопку Мод)!', 1600);
      return;
    }
    const mDef = getEquippedModeDef();
    if (!mDef) return;

    if (slot === 1 && player.modeSkillCd1 > 0) return;
    if (slot === 2 && player.modeSkillCd2 > 0) return;
    const cost = slot === 1 ? 16 : 22;
    if (player.chakra < cost) {
      showToast('Недостаточно чакры!', 1200);
      return;
    }

    setBlockingState(false);
    setChargingState(false);
    player.chakra = Math.max(0, player.chakra - cost);
    if (slot === 1) player.modeSkillCd1 = 2.6;
    else player.modeSkillCd2 = 3.4;

    const assist = softAimAssist(5.5);
    player.specialKind = slot === 1 ? 'mode1' : 'mode2';
    player.specialDur = 0.46;
    player.specialTimer = 0.46;
    player.lungeVel = slot === 1 ? (assist && assist.dist < 1.8 ? 1.2 : 7.5) : 0;

    SFX.playModeSkill(slot);
    const fx = Math.sin(player.rotY), fz = Math.cos(player.rotY);

    if (slot === 1) {
      spawnSparks(player.pos.x + fx * 1.4, player.pos.y + 1.2, player.pos.z + fz * 1.4, 14, mDef.colorHex, fx, fz);
      if (assist && assist.dist <= 4.2) strikeDummyObj(assist.dummy, 11.5, 1.85, 1.6);
      showToast(`${mDef.combos[0]}!`, 1200);
    } else {
      spawnRingVFX(player.pos.x, player.pos.y + 0.14, player.pos.z, mDef.colorHex, 0.55, 4.4, 0.44);
      spawnSparks(player.pos.x, player.pos.y + 1.0, player.pos.z, 16, mDef.colorHex);
      let hitAny = false;
      for (let s = 0; s < activeDummySystems.length; s++) {
        const sys = activeDummySystems[s];
        if (!sys) continue;
        for (let i = 0; i < sys.list.length; i++) {
          const d = sys.list[i];
          if (Math.hypot(d.x - player.pos.x, d.z - player.pos.z) <= 4.8 && Math.abs(d.y - player.pos.y) < 3.0) {
            strikeDummyObj(d, 12.5, 2.0, 1.8);
            hitAny = true;
          }
        }
      }
      if (!hitAny) showToast(`${mDef.combos[1]}!`, 1200);
    }
    camState.shake = 0.28;
    camState.fovKick = 5.5;
  }

  function triggerSpecialM2() {
    if (isEditingLayout || player.onWall || player.specialCooldown > 0 || player.specialTimer > 0 || player.skillTimer > 0) return;
    setChargingState(false);
    setBlockingState(false);
    endModeHold();

    const wId = playerProfile.equippedWeapon;
    const isUnarmed = wId === 'none';
    const isKunai = wId === 'kunai';
    const mDef = player.modeActive ? getEquippedModeDef() : null;

    const assist = softAimAssist(3.6);
    player.specialKind = isUnarmed ? 'launcher' : (isKunai ? 'kunai' : 'blade');
    player.specialDur = 0.46;
    player.specialTimer = 0.46;
    player.specialCooldown = 1.65;
    btnSpecial.classList.add('cooldown');

    player.lungeVel = (assist && assist.dist < 1.35) ? 1.0 : 6.2;
    if (isUnarmed) {
      player.velY = 9.4;
      player.onGround = false;
      player.jumpsUsed = Math.max(1, player.jumpsUsed);
    } else if (player.onGround) {
      player.velY = 5.4;
      player.onGround = false;
    }

    SFX.playSpecial(wId);
    const fx = Math.sin(player.rotY), fz = Math.cos(player.rotY);
    const vfxCol = mDef ? mDef.colorHex : (isUnarmed ? 0xffe4a1 : 0xd8f4ff);
    spawnDustBurst(player.pos.x, player.pos.y, player.pos.z, 4, 0xe8dec8, 3.6);
    spawnSparks(player.pos.x + fx * 1.0, player.pos.y + 1.35, player.pos.z + fz * 1.0, 10, vfxCol, fx, fz);

    if (assist && assist.dist <= 2.95) {
      strikeDummyObj(assist.dummy, 11.0, mDef ? 1.85 : 1.50, 1.4);
      if (mDef) showToast(`${mDef.combos[2]}!`, 1200);
    }
    camState.shake = 0.20;
    camState.fovKick = 4.6;
  }

  // ==================== СЕНСОРНОЕ УПРАВЛЕНИЕ ====================
  const joyZone = document.getElementById('joyZone');
  const joyBase = document.getElementById('joyBase');
  const joyKnob = document.getElementById('joyKnob');
  let joyTouchId = null;
  let joyVec = { x: 0, y: 0 };
  const JOY_MAX = 26;

  function updateJoy(cx, cy) {
    const r = joyBase.getBoundingClientRect();
    let dx = cx - (r.left + r.width / 2);
    let dy = cy - (r.top + r.height / 2);
    const len = Math.hypot(dx, dy);
    if (len > JOY_MAX) { dx = (dx / len) * JOY_MAX; dy = (dy / len) * JOY_MAX; }
    joyKnob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
    joyVec.x = dx / JOY_MAX;
    joyVec.y = dy / JOY_MAX;
  }

  function resetJoy() {
    joyTouchId = null;
    joyVec.x = 0; joyVec.y = 0;
    joyKnob.style.transform = 'translate(-50%, -50%)';
  }

  joyZone.addEventListener('touchstart', (e) => {
    if (isEditingLayout) return;
    e.preventDefault();
    e.stopPropagation();
    if (joyTouchId === null && e.changedTouches.length > 0) {
      const t = e.changedTouches[0];
      joyTouchId = t.identifier;
      updateJoy(t.clientX, t.clientY);
    }
  }, { passive: false });

  window.addEventListener('touchmove', (e) => {
    if (isEditingLayout || joyTouchId === null) return;
    for (const t of e.changedTouches) {
      if (t.identifier === joyTouchId) { updateJoy(t.clientX, t.clientY); break; }
    }
  }, { passive: true });
  window.addEventListener('touchend', (e) => {
    for (const t of e.changedTouches) if (t.identifier === joyTouchId) resetJoy();
  });
  window.addEventListener('touchcancel', (e) => {
    for (const t of e.changedTouches) if (t.identifier === joyTouchId) resetJoy();
  });

  function bindControlButton(el, onPress) {
    if (!el) return;
    el.addEventListener('touchstart', (e) => {
      if (isEditingLayout) return;
      e.preventDefault();
      e.stopPropagation();
      el.classList.add('pressed');
      onPress();
    }, { passive: false });
    el.addEventListener('touchend', () => el.classList.remove('pressed'));
    el.addEventListener('touchcancel', () => el.classList.remove('pressed'));
    el.addEventListener('click', (e) => {
      if (isEditingLayout) return;
      e.stopPropagation();
      if (e.pointerType !== 'touch') onPress();
    });
  }

  function bindHoldButton(el, onStart, onEnd) {
    if (!el) return;
    let holdId = null;
    el.addEventListener('touchstart', (e) => {
      if (isEditingLayout) return;
      e.preventDefault();
      e.stopPropagation();
      if (e.changedTouches.length > 0) holdId = e.changedTouches[0].identifier;
      onStart();
    }, { passive: false });
    const endTouch = (e) => {
      if (holdId === null) return;
      for (const t of e.changedTouches) {
        if (t.identifier === holdId) { holdId = null; onEnd(); break; }
      }
    };
    window.addEventListener('touchend', endTouch);
    window.addEventListener('touchcancel', endTouch);

    let mHold = false;
    el.addEventListener('mousedown', (e) => {
      if (isEditingLayout) return;
      e.preventDefault();
      e.stopPropagation();
      mHold = true;
      onStart();
    });
    window.addEventListener('mouseup', () => {
      if (mHold) { mHold = false; onEnd(); }
    });
  }

  function setBlockingState(active) {
    const val = !!active && !player.onWall && player.dashTimer <= 0 && player.skillTimer <= 0;
    if (val === player.isBlocking) return;
    player.isBlocking = val;
    btnBlock.classList.toggle('active', val);
    if (val) {
      setChargingState(false);
      endModeHold();
      SFX.playBlock();
    }
  }

  function setChargingState(active) {
    const val = !!active && !player.onWall && player.dashTimer <= 0 && player.attackTimer <= 0 && player.specialTimer <= 0 && player.skillTimer <= 0;
    if (val === player.isCharging) return;
    player.isCharging = val;
    btnChakraCharge.classList.toggle('active', val);
    SFX.setCharging(val || player.modeHolding);
    if (val) setBlockingState(false);
  }

  function stopHoldStates() {
    setBlockingState(false);
    setChargingState(false);
    endModeHold();
    resetJoy();
  }
  window.addEventListener('blur', stopHoldStates);

  bindHoldButton(btnBlock, () => setBlockingState(true), () => setBlockingState(false));

  bindHoldButton(
    btnChakraCharge,
    () => {
      if (player.isBlocking) castModeComboSkill(2);
      else setChargingState(true);
    },
    () => setChargingState(false)
  );

  bindHoldButton(btnMode, startModeHold, endModeHold);

  bindControlButton(btnSpecial, triggerSpecialM2);
  bindControlButton(btnLockCam, toggleShiftLock);

  bindControlButton(document.getElementById('btnQuickMenu'), () => { SFX.playClick(); openGameMenu(activeGmTab); });
  bindControlButton(document.getElementById('btnQuickMissions'), () => {
    SFX.playClick();
    showToast('Миссии скоро появятся — пока тренируйся на манекенах в Додзё и на полигонах!', 2400);
  });

  function toggleRunWalk() {
    SFX.playClick();
    player.isRunning = !player.isRunning;
    btnRunToggle.classList.toggle('walking', !player.isRunning);
  }
  bindControlButton(btnRunToggle, toggleRunWalk);

  function triggerDash() {
    if (isEditingLayout || player.onWall || player.dashCooldown > 0 || player.dashTimer > 0 || player.skillTimer > 0) return;
    if (player.chakra < 6) {
      showToast('Недостаточно чакры для рывка!', 1300);
      return;
    }

    setChargingState(false);
    setBlockingState(false);
    endModeHold();

    let inX = joyVec.x, inY = joyVec.y;
    if (keys['KeyW'] || keys['ArrowUp']) inY -= 1;
    if (keys['KeyS'] || keys['ArrowDown']) inY += 1;
    if (keys['KeyA'] || keys['ArrowLeft']) inX -= 1;
    if (keys['KeyD'] || keys['ArrowRight']) inX += 1;

    let dirX, dirZ;
    const mag = Math.hypot(inX, inY);
    if (mag > 0.15) {
      const nx = inX / mag, ny = inY / mag;
      const fwdX = -Math.sin(camState.yaw), fwdZ = -Math.cos(camState.yaw);
      const rightX = Math.cos(camState.yaw), rightZ = -Math.sin(camState.yaw);
      dirX = fwdX * (-ny) + rightX * nx;
      dirZ = fwdZ * (-ny) + rightZ * nx;
    } else {
      dirX = Math.sin(player.rotY);
      dirZ = Math.cos(player.rotY);
    }

    const dLen = Math.hypot(dirX, dirZ) || 1;
    dirX /= dLen; dirZ /= dLen;

    const pFwdX = Math.sin(player.rotY), pFwdZ = Math.cos(player.rotY);
    const pRightX = pFwdZ, pRightZ = -pFwdX;
    player.dashLocalZ = dirX * pFwdX + dirZ * pFwdZ;
    player.dashLocalX = dirX * pRightX + dirZ * pRightZ;

    if (!player.shiftLock && player.dashLocalZ > -0.35) {
      player.rotY = Math.atan2(dirX, dirZ);
      player.dashLocalZ = 1;
      player.dashLocalX = 0;
    }

    const dashSpeed = 27.5;
    player.dashVx = dirX * dashSpeed;
    player.dashVz = dirZ * dashSpeed;
    player.dashTimer = 0.21;
    player.dashCooldown = 0.78;
    player.chakra = Math.max(0, player.chakra - 6);
    if (!player.onGround) player.velY = Math.max(player.velY, 1.5);

    SFX.playDash();
    spawnDustBurst(player.pos.x, player.pos.y, player.pos.z, 5, 0xe8dec8, 4.2);
    spawnSparks(player.pos.x, player.pos.y + 0.9, player.pos.z, 4, 0xd8f4ff, -dirX, -dirZ);
    camState.fovKick = 6.0;
    btnDash.classList.add('cooldown');
  }
  bindControlButton(btnDash, triggerDash);

  function attachToWall(wall) {
    setChargingState(false);
    setBlockingState(false);
    endModeHold();
    player.onWall = true;
    player.wall = wall;
    player.onGround = false;
    player.onWater = false;
    player.velX = 0; player.velZ = 0; player.velY = 0;
    player.stepVisualY = 0;
    player.jumpsUsed = 0;
    player.isFlipping = false;

    if (wall.isDome) {
      const startY = Math.max(0.28, Math.min(DOME_HEIGHT - 0.45, player.pos.y + 0.25));
      const surf = getDomeSurfaceAt(wall.theta, startY, wall.domeSide);
      player.pos.set(surf.x + surf.nx * 0.12, surf.y + surf.ny * 0.12, surf.z + surf.nz * 0.12);
      wall.nx = surf.nx; wall.ny = surf.ny; wall.nz = surf.nz;
      wall.contactX = surf.x; wall.contactZ = surf.z;
      player.wallFwd.set(surf.tx, surf.ty, surf.tz);
      spawnWallChakraRing(surf.x, surf.y, surf.z, surf.nx, surf.ny, surf.nz);
    } else {
      player.pos.x = wall.contactX + wall.nx * 0.14;
      player.pos.z = wall.contactZ + wall.nz * 0.14;
      player.pos.y = Math.max(player.pos.y + 0.35, wall.minY + 0.25);
      wall.ny = 0;
      player.wallFwd.set(0, 1, 0);
      spawnWallChakraRing(wall.contactX, player.pos.y, wall.contactZ, wall.nx, 0, wall.nz);
    }

    player.chakra = Math.max(0, player.chakra - 0.8);
    SFX.playJump();
  }

  function triggerJump() {
    if (isEditingLayout) return;
    setChargingState(false);
    setBlockingState(false);
    endModeHold();

    if (player.onWall && player.wall) {
      const w = player.wall;
      player.onWall = false;
      player.wall = null;
      player.wallCooldown = 0.28;
      player.velY = 11.4;
      player.velX = w.nx * 8.2;
      player.velZ = w.nz * 8.2;
      player.rotY = Math.atan2(w.nx, w.nz);
      player.jumpsUsed = 1;
      SFX.playJump();
      spawnWallChakraRing(w.contactX, player.pos.y, w.contactZ, w.nx, w.ny || 0, w.nz);
      return;
    }

    if (player.wallCooldown <= 0 && player.chakra > 2) {
      const fx = Math.sin(player.rotY), fz = Math.cos(player.rotY);
      const wall = findClimbableWall(player.pos.x, player.pos.y + 0.3, player.pos.z, fx, fz, colliderGrid, 1.12);
      if (wall) {
        attachToWall(wall);
        return;
      }
    }

    if (player.onGround) {
      player.velY = 11.4;
      player.onGround = false;
      player.jumpsUsed = 1;
      player.isFlipping = false;
      player.stepVisualY = 0;
      SFX.playJump();
      if (player.onWater) {
        spawnRingVFX(player.pos.x, player.pos.y + 0.08, player.pos.z, 0x8ae6ff, 0.24, 1.05, 0.24);
      } else {
        spawnDustBurst(player.pos.x, player.pos.y, player.pos.z, 3);
      }
      player.onWater = false;
    } else if (player.jumpsUsed === 1) {
      player.velY = 10.9;
      player.jumpsUsed = 2;
      player.isFlipping = true;
      player.flipAngle = 0;
      SFX.playDoubleJump();
      spawnRingVFX(player.pos.x, player.pos.y + 0.05, player.pos.z, 0xeef8ff, 0.34, 1.42, 0.26);
    }
  }
  bindControlButton(document.getElementById('btnJump'), triggerJump);

  function performComboHit() {
    if (player.onWall || player.skillTimer > 0) return;
    setChargingState(false);
    setBlockingState(false);
    endModeHold();

    const assist = softAimAssist(3.5);

    player.comboStep = (player.comboWindow > 0 && player.comboStep < 4) ? player.comboStep + 1 : 1;
    player.attackDur = player.comboStep === 4 ? 0.46 : 0.30;
    player.attackTimer = player.attackDur;
    player.comboWindow = 0.88;
    player.attackQueued = false;

    if (assist && assist.dist < 1.35) {
      player.lungeVel = 0.4;
    } else {
      player.lungeVel = player.comboStep === 4 ? 5.8 : 3.6;
    }

    if (!player.onGround && player.velY < 2.2) {
      player.velY = Math.max(player.velY, 2.4);
    }

    SFX.playAttack(player.comboStep, playerProfile.equippedWeapon);

    let hitDummy = null;
    if (assist && assist.dist <= (player.comboStep === 4 ? 2.75 : 2.45)) {
      hitDummy = assist.dummy;
      strikeDummyObj(hitDummy, player.comboStep === 4 ? 9.5 : 6.2, player.comboStep === 4 ? 1.55 : 1.0, player.comboStep === 4 ? 1.5 : 1.0);
    }
    spawnComboVFX(player.comboStep, hitDummy);
  }

  function triggerAttack() {
    if (isEditingLayout || player.onWall || player.skillTimer > 0) return;
    if (player.attackTimer > 0.06) {
      player.attackQueued = true;
      return;
    }
    performComboHit();
  }
  bindControlButton(document.getElementById('btnAttack'), triggerAttack);

  // Камера 360°
  const gameCanvasEl = document.getElementById('gameCanvas');
  const camTouches = new Map();
  let prevPinchDist = null;

  gameCanvasEl.addEventListener('touchstart', (e) => {
    if (isEditingLayout) return;
    e.preventDefault();
    for (const t of e.changedTouches) {
      if (t.identifier === joyTouchId) continue;
      camTouches.set(t.identifier, { x: t.clientX, y: t.clientY });
    }
    if (camTouches.size === 2) {
      const pts = Array.from(camTouches.values());
      prevPinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
    } else {
      prevPinchDist = null;
    }
  }, { passive: false });

  window.addEventListener('touchmove', (e) => {
    if (isEditingLayout || activeScreen !== 'game' || camTouches.size === 0) return;
    let updated = false, dx = 0, dy = 0;

    for (const t of e.changedTouches) {
      if (!camTouches.has(t.identifier)) continue;
      const prev = camTouches.get(t.identifier);
      if (camTouches.size === 1) { dx += t.clientX - prev.x; dy += t.clientY - prev.y; }
      prev.x = t.clientX; prev.y = t.clientY;
      updated = true;
    }
    if (!updated) return;

    if (camTouches.size === 1) {
      const sens = 0.0062 * settings.sensitivity;
      camState.targetYaw -= dx * sens;
      camState.targetPitch += dy * sens * (settings.invertY ? -1 : 1);
      camState.targetPitch = Math.max(-1.08, Math.min(1.44, camState.targetPitch));
    } else if (camTouches.size >= 2) {
      const pts = Array.from(camTouches.values());
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      if (prevPinchDist !== null && dist > 10) {
        camState.targetDist = Math.max(
          camState.minDist,
          Math.min(camState.maxDist, camState.targetDist + (prevPinchDist - dist) * 0.032)
        );
      }
      prevPinchDist = dist;
    }
  }, { passive: true });

  function dropCamTouch(e) {
    let rem = false;
    for (const t of e.changedTouches) if (camTouches.delete(t.identifier)) rem = true;
    if (rem) {
      if (camTouches.size === 2) {
        const pts = Array.from(camTouches.values());
        prevPinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      } else prevPinchDist = null;
    }
  }
  window.addEventListener('touchend', dropCamTouch);
  window.addEventListener('touchcancel', dropCamTouch);

  // Клавиатура и мышь (клавиши 1–9 кастуют 9 слотов техник!)
  const keys = {};
  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    keys[e.code] = true;
    if (activeScreen !== 'game' || isEditingLayout) return;
    if (e.code === 'Space') triggerJump();
    if (e.code === 'ShiftLeft') toggleRunWalk();
    if (e.code === 'KeyF' || e.code === 'KeyJ') triggerAttack();
    if (e.code === 'KeyR') triggerSpecialM2();
    if (e.code === 'KeyQ' || e.code === 'KeyE') triggerDash();
    if (e.code === 'KeyK' || e.code === 'KeyB') setBlockingState(true);
    if (e.code === 'KeyC') {
      if (player.isBlocking) castModeComboSkill(2);
      else setChargingState(true);
    }
    if (e.code === 'KeyZ') startModeHold();
    if (e.code === 'KeyL' || e.code === 'ControlLeft') toggleShiftLock();
    if (e.code === 'KeyM') {
      if (gameMenuModal.classList.contains('open')) closeGameMenu();
      else openGameMenu();
    }
    if (e.code.startsWith('Digit')) {
      const n = parseInt(e.code.slice(5), 10);
      if (n >= 1 && n <= 9) castSkillSlot(n - 1);
    }
  });
  window.addEventListener('keyup', (e) => {
    keys[e.code] = false;
    if (e.code === 'KeyK' || e.code === 'KeyB') setBlockingState(false);
    if (e.code === 'KeyC') setChargingState(false);
    if (e.code === 'KeyZ') endModeHold();
  });

  let mDown = false, mLast = { x: 0, y: 0 };
  gameCanvasEl.addEventListener('mousedown', (e) => {
    if (isEditingLayout) return;
    mDown = true; mLast = { x: e.clientX, y: e.clientY };
  });
  window.addEventListener('mousemove', (e) => {
    if (!mDown || activeScreen !== 'game' || isEditingLayout) return;
    const sens = 0.0055 * settings.sensitivity;
    camState.targetYaw -= (e.clientX - mLast.x) * sens;
    camState.targetPitch = Math.max(-1.08, Math.min(1.44, camState.targetPitch + (e.clientY - mLast.y) * sens * (settings.invertY ? -1 : 1)));
    mLast = { x: e.clientX, y: e.clientY };
  });
  window.addEventListener('mouseup', () => { mDown = false; });
  gameCanvasEl.addEventListener('wheel', (e) => {
    e.preventDefault();
    camState.targetDist = Math.max(camState.minDist, Math.min(camState.maxDist, camState.targetDist + e.deltaY * 0.008));
  }, { passive: false });

  document.getElementById('minimapCanvas').addEventListener('click', () => {
    if (!isEditingLayout) { SFX.playClick(); openMapFrom('game'); }
  });

  // ==================== НИЖНИЙ HUD И ОПТИМИЗИРОВАННАЯ МИНИ-КАРТА ====================
  const miniCanvas = document.getElementById('minimapCanvas');
  const miniCtx = miniCanvas.getContext('2d');
  const hudZoneName = document.getElementById('hudZoneName');
  const hudCoords = document.getElementById('hudCoords');
  const hudFps = document.getElementById('hudFps');

  const hudHpFill = document.getElementById('hudHpFill');
  const hudHpText = document.getElementById('hudHpText');
  const hudChakraFill = document.getElementById('hudChakraFill');
  const hudChakraText = document.getElementById('hudChakraText');
  const hudManaFill = document.getElementById('hudManaFill');
  const hudLevelNum = document.getElementById('hudLevelNum');
  const hudLevelArc = document.getElementById('hudLevelArc');

  let prevHpShown = -1, prevChakraShown = -1, prevManaShown = -1, prevZoneShown = '', prevCoordShown = '';
  let lastMiniX = -999, lastMiniZ = -999, lastMiniRot = -999;

  function updateStatusBars() {
    const hpR = Math.round(player.hp);
    const chR = Math.round(player.chakra);
    const mnPctInt = Math.round(Math.max(0, Math.min(100, (player.mana / Math.max(1, player.maxMana)) * 100)));

    if (hpR !== prevHpShown) {
      prevHpShown = hpR;
      const hpPct = Math.max(0, Math.min(100, (player.hp / player.maxHp) * 100));
      hudHpFill.style.width = hpPct.toFixed(1) + '%';
      hudHpText.textContent = hpR;
    }
    if (chR !== prevChakraShown) {
      prevChakraShown = chR;
      const chPct = Math.max(0, Math.min(100, (player.chakra / player.maxChakra) * 100));
      hudChakraFill.style.width = chPct.toFixed(1) + '%';
      hudChakraText.textContent = chR;
    }
    if (hudManaFill && mnPctInt !== prevManaShown) {
      prevManaShown = mnPctInt;
      hudManaFill.style.width = mnPctInt + '%';
    }
    hudLevelNum.textContent = playerProfile.level;
    const xpRatio = playerProfile.level >= MAX_LEVEL
      ? 1
      : Math.min(1, playerProfile.xp / Math.max(1, xpForNextLevel(playerProfile.level)));
    hudLevelArc.style.strokeDashoffset = (188 * (1 - xpRatio)).toFixed(1);
  }
  updateStatusBars();

  function updateHUD(allowMinimapRedraw = true) {
    const land = getActiveLand();
    const px = player.pos.x, pz = player.pos.z;
    const coordStr = `X: ${Math.round(px)}  Z: ${Math.round(pz)}`;
    if (coordStr !== prevCoordShown) {
      prevCoordShown = coordStr;
      hudCoords.textContent = coordStr;
    }

    const distToCenter = Math.hypot(px - VILLAGE_CENTER, pz - VILLAGE_CENTER);
    let zoneLabel = distToCenter <= VILLAGE_RADIUS ? land.name : land.region;
    if (Math.abs(px - VILLAGE_CENTER) < 15 && Math.abs(pz - VILLAGE_CENTER) < 13) {
      zoneLabel = 'Резиденция Каге';
    } else if (Math.abs(px - (VILLAGE_CENTER - 54)) < 14 && Math.abs(pz - (VILLAGE_CENTER + 56)) < 11) {
      zoneLabel = 'Додзё шиноби';
    } else if (Math.hypot(px - (VILLAGE_CENTER - 68), pz - (VILLAGE_CENTER - 68)) < 26) {
      zoneLabel = 'Городской полигон';
    } else {
      for (const poly of OUTDOOR_POLYGONS) {
        if (Math.hypot(px - poly.x, pz - poly.z) < 34) { zoneLabel = 'Лесной полигон'; break; }
      }
    }
    if (zoneLabel !== prevZoneShown) {
      prevZoneShown = zoneLabel;
      hudZoneName.textContent = zoneLabel;
    }

    // Перерисовываем 2D-канвас мини-карты только если игрок сдвинулся/повернулся (убирает конфликты WebView и просадки FPS!)
    if (!allowMinimapRedraw) return;
    if (Math.abs(px - lastMiniX) < 1.2 && Math.abs(pz - lastMiniZ) < 1.2 && Math.abs(player.rotY - lastMiniRot) < 0.08) {
      return;
    }
    lastMiniX = px; lastMiniZ = pz; lastMiniRot = player.rotY;

    const size = 180;
    const cropPx = 184;
    miniCtx.fillStyle = '#e4d2b0';
    miniCtx.fillRect(0, 0, size, size);

    if (miniBgCanvas) {
      const sx = px * MINI_TEX_SCALE - cropPx * 0.5;
      const sz = pz * MINI_TEX_SCALE - cropPx * 0.5;
      miniCtx.drawImage(miniBgCanvas, sx, sz, cropPx, cropPx, 0, 0, size, size);
    }

    miniCtx.save();
    miniCtx.translate(90, 90);
    miniCtx.rotate(-player.rotY + Math.PI);
    miniCtx.fillStyle = '#8c1d18';
    miniCtx.strokeStyle = '#fcf3df';
    miniCtx.lineWidth = 1.6;
    miniCtx.beginPath();
    miniCtx.moveTo(0, -10); miniCtx.lineTo(7, 8); miniCtx.lineTo(0, 4); miniCtx.lineTo(-7, 8);
    miniCtx.closePath();
    miniCtx.fill();
    miniCtx.stroke();
    miniCtx.restore();
  }

  // ==================== ГЛАВНЫЙ ИГРОВОЙ ЦИКЛ (СТАБИЛЬНЫЕ 60 FPS) ====================
  let lastTime = performance.now();
  let hudTimer = 0, miniTimer = 0, fpsFrames = 0, fpsAcc = 0, rippleTimer = 0;

  function gameLoop(now) {
    requestAnimationFrame(gameLoop);
    if (activeScreen !== 'game') { lastTime = now; return; }

    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    updateStreamedChunks(1);

    fpsFrames++; fpsAcc += dt;
    if (fpsAcc >= 0.5) {
      if (settings.showFps) hudFps.textContent = `FPS: ${Math.round(fpsFrames / fpsAcc)}`;
      fpsFrames = 0; fpsAcc = 0;
    }

    if (battleTimer > 0) {
      battleTimer -= dt;
      if (battleTimer <= 0) {
        battleTimer = 0;
        SFX.setMusicState('calm');
      }
    }

    // Обновляем КД всех активных техник
    let anyCdTick = false;
    for (const sid in skillCooldowns) {
      if (skillCooldowns[sid] > 0) {
        skillCooldowns[sid] = Math.max(0, skillCooldowns[sid] - dt);
        anyCdTick = true;
      }
    }

    // Удержание кнопки Мод
    if (player.modeHolding && !player.modeHoldDone) {
      const needDur = player.modeActive ? 0.50 : 1.35;
      player.modeHoldProg = Math.min(1, player.modeHoldProg + dt / needDur);
      setModeHoldArc(player.modeHoldProg);

      const mDef = getEquippedModeDef();
      if (!player.modeActive && mDef) {
        rippleTimer += dt;
        if (rippleTimer >= 0.24) {
          rippleTimer = 0;
          spawnRingVFX(player.pos.x, player.pos.y + 0.08, player.pos.z, mDef.colorHex, 0.40, 1.75, 0.30);
        }
      }

      if (player.modeHoldProg >= 1) {
        player.modeHoldDone = true;
        setModeHoldArc(0);
        btnMode.classList.remove('holding');
        if (!player.isCharging) SFX.setCharging(false);
        if (player.modeActive) deactivateMode(true);
        else activateMode();
      }
    }

    const camSmooth = 1 - Math.exp(-18 * dt);
    camState.yaw += (camState.targetYaw - camState.yaw) * camSmooth;
    camState.pitch += (camState.targetPitch - camState.pitch) * camSmooth;
    camState.dist += (camState.targetDist - camState.dist) * (1 - Math.exp(-14 * dt));

    player.landSquash = Math.max(0, player.landSquash - dt * 5.2);
    player.wallCooldown = Math.max(0, player.wallCooldown - dt);
    player.stepVisualY *= Math.exp(-18 * dt);
    camState.shake = Math.max(0, camState.shake - dt * 1.45);
    camState.fovKick = Math.max(0, camState.fovKick - dt * 26);

    if (player.dashCooldown > 0) {
      player.dashCooldown = Math.max(0, player.dashCooldown - dt);
      if (player.dashCooldown <= 0) btnDash.classList.remove('cooldown');
    }
    if (player.dashTimer > 0) player.dashTimer = Math.max(0, player.dashTimer - dt);

    if (player.specialCooldown > 0) {
      player.specialCooldown = Math.max(0, player.specialCooldown - dt);
      if (player.specialCooldown <= 0) btnSpecial.classList.remove('cooldown');
    }
    if (player.specialTimer > 0) player.specialTimer = Math.max(0, player.specialTimer - dt);
    if (player.skillTimer > 0) player.skillTimer = Math.max(0, player.skillTimer - dt);

    if (player.modeSkillCd1 > 0) player.modeSkillCd1 = Math.max(0, player.modeSkillCd1 - dt);
    if (player.modeSkillCd2 > 0) player.modeSkillCd2 = Math.max(0, player.modeSkillCd2 - dt);

    if (player.attackTimer > 0) {
      player.attackTimer -= dt;
      if (player.attackTimer <= 0 && player.attackQueued) performComboHit();
    }
    if (player.comboWindow > 0) {
      player.comboWindow -= dt;
      if (player.comboWindow <= 0) player.comboStep = 0;
    }

    // 1. Ввод джойстика и клавиш
    let inX = isEditingLayout ? 0 : joyVec.x;
    let inY = isEditingLayout ? 0 : joyVec.y;
    if (!isEditingLayout) {
      if (keys['KeyW'] || keys['ArrowUp']) inY -= 1;
      if (keys['KeyS'] || keys['ArrowDown']) inY += 1;
      if (keys['KeyA'] || keys['ArrowLeft']) inX -= 1;
      if (keys['KeyD'] || keys['ArrowRight']) inX += 1;
    }

    const mag = Math.min(1, Math.hypot(inX, inY));
    if (player.isCharging && mag > 0.25) setChargingState(false);

    let moveSpeed = 0;
    let groundY = getSurfaceHeight(player.pos.x, player.pos.z);

    // ==================== РЕЖИМ А: БЕГ ПО ВЕРТИКАЛЬНЫМ СТЕНАМ И КУПОЛУ ====================
    if (player.onWall && player.wall) {
      const w = player.wall;
      player.onGround = false;
      player.onWater = false;
      player.turnRate = 0;
      player.accelPitch = 0;
      const maxSpd = player.isRunning ? 12.0 : 4.4;

      if (w.isDome) {
        const curSurf = getDomeSurfaceAt(w.theta, player.pos.y, w.domeSide);
        let hSpeed = 0, sSpeed = 0;

        if (mag > 0.08) {
          const len = Math.max(1, Math.hypot(inX, inY));
          const nx = inX / len, ny = inY / len;

          const camRx = Math.cos(camState.yaw), camRz = -Math.sin(camState.yaw);
          const tanX = -Math.sin(w.theta), tanZ = Math.cos(w.theta);
          const hSign = (camRx * tanX + camRz * tanZ) >= 0 ? 1 : -1;

          hSpeed = nx * maxSpd * mag * hSign;
          sSpeed = (-ny) * maxSpd * mag;
          moveSpeed = Math.hypot(hSpeed, sSpeed);
        }

        const nextTheta = w.theta + (hSpeed * dt) / Math.max(10, curSurf.r);
        const testDx = Math.cos(nextTheta) * curSurf.r;
        const testDz = Math.sin(nextTheta) * curSurf.r;
        if (!isInGatehouseZone(testDx, testDz)) w.theta = nextTheta;

        const nextY = player.pos.y + sSpeed * curSurf.ty * dt;

        if (nextY >= DOME_HEIGHT - 0.16 && sSpeed > 0.05) {
          const topR = VILLAGE_RADIUS - 9.6;
          player.pos.set(
            VILLAGE_CENTER + Math.cos(w.theta) * topR,
            DOME_HEIGHT,
            VILLAGE_CENTER + Math.sin(w.theta) * topR
          );
          player.onWall = false;
          player.wall = null;
          player.onGround = true;
          player.velX = 0; player.velZ = 0; player.velY = 0;
          player.wallCooldown = 0.28;
          SFX.playLand(false);
        } else if (nextY <= groundY + 0.15 && sSpeed < -0.05) {
          const botSurf = getDomeSurfaceAt(w.theta, groundY, w.domeSide);
          player.pos.set(botSurf.x + botSurf.nx * 0.48, groundY, botSurf.z + botSurf.nz * 0.48);
          player.onWall = false;
          player.wall = null;
          player.onGround = true;
          player.velX = 0; player.velZ = 0; player.velY = 0;
          player.wallCooldown = 0.28;
        } else {
          const clampedY = Math.max(groundY + 0.12, Math.min(DOME_HEIGHT - 0.16, nextY));
          const nextSurf = getDomeSurfaceAt(w.theta, clampedY, w.domeSide);
          player.pos.set(
            nextSurf.x + nextSurf.nx * 0.11,
            nextSurf.y + nextSurf.ny * 0.11,
            nextSurf.z + nextSurf.nz * 0.11
          );
          w.nx = nextSurf.nx; w.ny = nextSurf.ny; w.nz = nextSurf.nz;
          w.contactX = nextSurf.x; w.contactZ = nextSurf.z;

          if (moveSpeed > 0.2) {
            const tanX = -Math.sin(w.theta), tanZ = Math.cos(w.theta);
            player.wallFwd.set(
              nextSurf.tx * sSpeed + tanX * hSpeed,
              nextSurf.ty * sSpeed,
              nextSurf.tz * sSpeed + tanZ * hSpeed
            ).normalize();
          }
        }
      } else {
        let wvx = 0, wvy = 0, wvz = 0;

        if (mag > 0.08) {
          const len = Math.max(1, Math.hypot(inX, inY));
          const nx = inX / len, ny = inY / len;

          const camRx = Math.cos(camState.yaw), camRz = -Math.sin(camState.yaw);
          const dotR = camRx * w.nx + camRz * w.nz;
          let rx = camRx - w.nx * dotR;
          let rz = camRz - w.nz * dotR;
          const rLen = Math.hypot(rx, rz);
          if (rLen > 0.08) { rx /= rLen; rz /= rLen; }
          else { rx = -w.nz; rz = w.nx; }

          wvx = rx * nx * maxSpd * mag;
          wvz = rz * nx * maxSpd * mag;
          wvy = (-ny) * maxSpd * mag;

          moveSpeed = Math.hypot(wvx, wvy, wvz);
          if (moveSpeed > 0.2) player.wallFwd.set(wvx / moveSpeed, wvy / moveSpeed, wvz / moveSpeed);
        }

        player.pos.x += wvx * dt;
        player.pos.y += wvy * dt;
        player.pos.z += wvz * dt;

        if (player.pos.y >= w.maxY - 0.14 && wvy > 0.1) {
          player.pos.x -= w.nx * 0.68;
          player.pos.z -= w.nz * 0.68;
          player.pos.y = w.maxY + 0.02;
          player.onWall = false;
          player.wall = null;
          player.onGround = true;
          player.velY = 0;
          player.wallCooldown = 0.24;
          SFX.playLand(false);
        } else if (player.pos.y <= groundY + 0.14 && wvy < -0.1) {
          player.pos.x += w.nx * 0.36;
          player.pos.z += w.nz * 0.36;
          player.pos.y = groundY;
          player.onWall = false;
          player.wall = null;
          player.onGround = true;
          player.velY = 0;
          player.wallCooldown = 0.24;
        } else {
          const nextWall = findClimbableWall(player.pos.x, player.pos.y, player.pos.z, -w.nx, -w.nz, colliderGrid, 1.08);
          if (nextWall) {
            player.wall = nextWall;
            const tgtX = nextWall.contactX + nextWall.nx * 0.14;
            const tgtZ = nextWall.contactZ + nextWall.nz * 0.14;
            const snap = 1 - Math.exp(-22 * dt);
            player.pos.x += (tgtX - player.pos.x) * snap;
            player.pos.z += (tgtZ - player.pos.z) * snap;
          } else {
            player.onWall = false;
            player.wall = null;
            player.velY = 0;
            player.velX = w.nx * 1.6;
            player.velZ = w.nz * 1.6;
            player.wallCooldown = 0.24;
          }
        }
      }

      if (player.onWall && player.wall) {
        tmpUp.set(player.wall.nx, player.wall.ny || 0, player.wall.nz).normalize();
        tmpFwd.copy(player.wallFwd).normalize();
        tmpRight.crossVectors(tmpUp, tmpFwd);
        if (tmpRight.lengthSq() < 0.001) tmpRight.set(-player.wall.nz, 0, player.wall.nx);
        tmpRight.normalize();
        tmpFwd.crossVectors(tmpRight, tmpUp).normalize();
        tmpBasis.makeBasis(tmpRight, tmpUp, tmpFwd);
        tmpQuat.setFromRotationMatrix(tmpBasis);
        player.charObj.root.quaternion.slerp(tmpQuat, 1 - Math.exp(-16 * dt));
      }
    } else {
      // ==================== РЕЖИМ Б: ЗЕМЛЯ, ВЕТВИ ДЕРЕВЬЕВ, ВОДА, SHIFT-LOCK И ВОЗДУХ ====================
      let targetVx = 0, targetVz = 0;
      const prevRotY = player.rotY;
      const isRushSkill = player.skillTimer > 0 && (player.skillAnim === 'drill' || player.skillAnim === 'roll');

      if (player.dashTimer > 0) {
        player.velX = player.dashVx;
        player.velZ = player.dashVz;
      } else if (!isRushSkill) {
        if (mag > 0.08 && !player.isCharging && !(player.modeHolding && !player.modeActive)) {
          const len = Math.max(1, Math.hypot(inX, inY));
          const nx = inX / len, ny = inY / len;
          const fwdX = -Math.sin(camState.yaw), fwdZ = -Math.cos(camState.yaw);
          const rightX = Math.cos(camState.yaw), rightZ = -Math.sin(camState.yaw);
          const dirX = fwdX * (-ny) + rightX * nx;
          const dirZ = fwdZ * (-ny) + rightZ * nx;

          const atkSlow = (player.attackTimer > 0 || player.specialTimer > 0 || player.skillTimer > 0) ? 0.22 : 1.0;
          const blkSlow = player.isBlocking ? 0.24 : 1.0;
          const modeSpdBoost = player.modeActive ? 1.12 : 1.0;
          const maxSpd = (player.isRunning ? 13.2 : 4.2) * atkSlow * blkSlow * modeSpdBoost;
          targetVx = dirX * maxSpd * mag;
          targetVz = dirZ * maxSpd * mag;

          if (!player.shiftLock && player.skillTimer <= 0) {
            const targetRot = Math.atan2(dirX, dirZ);
            let diff = targetRot - player.rotY;
            while (diff > Math.PI) diff -= Math.PI * 2;
            while (diff < -Math.PI) diff += Math.PI * 2;
            player.rotY += diff * (1 - Math.exp(-14.0 * dt));
          }
        }

        const accel = player.onGround ? 13.5 : 5.8;
        const blend = 1 - Math.exp(-accel * dt);
        player.velX += (targetVx - player.velX) * blend;
        player.velZ += (targetVz - player.velZ) * blend;
      }

      if (player.shiftLock && player.attackTimer <= 0 && player.specialTimer <= 0 && player.skillTimer <= 0) {
        const camForwardRot = camState.yaw + Math.PI;
        let diff = camForwardRot - player.rotY;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        player.rotY += diff * (1 - Math.exp(-22 * dt));
      }

      let dRot = player.rotY - prevRotY;
      while (dRot > Math.PI) dRot -= Math.PI * 2;
      while (dRot < -Math.PI) dRot += Math.PI * 2;
      player.turnRate = Math.max(-1, Math.min(1, (dRot / Math.max(0.008, dt)) * 0.22));

      player.pos.x += player.velX * dt;
      player.pos.z += player.velZ * dt;

      if (player.lungeVel > 0.1) {
        player.pos.x += Math.sin(player.rotY) * player.lungeVel * dt;
        player.pos.z += Math.cos(player.rotY) * player.lungeVel * dt;
        player.lungeVel *= Math.pow(0.02, dt);
      }

      player.pos.x = Math.max(8, Math.min(WORLD_SIZE - 8, player.pos.x));
      player.pos.z = Math.max(8, Math.min(WORLD_SIZE - 8, player.pos.z));

      moveSpeed = Math.hypot(player.velX, player.velZ);
      const speedDelta = (moveSpeed - player.prevSpeed) / Math.max(0.008, dt);
      player.accelPitch = Math.max(-0.20, Math.min(0.22, speedDelta * 0.008));
      player.prevSpeed = moveSpeed;

      if (!player.onGround && player.wallCooldown <= 0 && player.dashTimer <= 0 && player.specialTimer <= 0 && player.skillTimer <= 0 && mag > 0.22 && player.chakra > 2) {
        const fx = Math.sin(player.rotY), fz = Math.cos(player.rotY);
        const autoWall = findClimbableWall(player.pos.x, player.pos.y + 0.3, player.pos.z, fx, fz, colliderGrid, 0.85);
        if (autoWall && player.pos.y < autoWall.maxY - 0.65) attachToWall(autoWall);
      }

      if (!player.onWall) {
        const pRad = 0.40;
        const pHeight = 1.65;
        const stepUpMax = player.onGround ? 0.58 : 0.42;
        groundY = getSurfaceHeight(player.pos.x, player.pos.z);

        const waterY = getWaterHeight(player.pos.x, player.pos.z);
        let standingOnWater = false;
        if (waterY !== null && waterY >= groundY - 0.05 && player.chakra > 1) {
          groundY = waterY;
          standingOnWater = true;
        }

        const near = colliderGrid.query(
          player.pos.x - 1.2, player.pos.x + 1.2,
          player.pos.z - 1.2, player.pos.z + 1.2,
          playerQueryBuf
        );

        for (let i = 0; i < near.length; i++) {
          const b = near[i];
          if (player.pos.x + pRad > b.minX && player.pos.x - pRad < b.maxX &&
              player.pos.z + pRad > b.minZ && player.pos.z - pRad < b.maxZ) {
            if (player.pos.y >= b.maxY - stepUpMax && player.velY <= 0.8) {
              if (b.maxY > groundY) {
                groundY = b.maxY;
                standingOnWater = false;
              }
            } else if (player.pos.y + pHeight > b.minY && player.pos.y < b.minY + 0.32 && player.velY > 0) {
              player.pos.y = b.minY - pHeight;
              player.velY = 0;
            } else if (player.pos.y + pHeight > b.minY + 0.06 && player.pos.y < b.maxY - stepUpMax) {
              const penL = (player.pos.x + pRad) - b.minX;
              const penR = b.maxX - (player.pos.x - pRad);
              const penT = (player.pos.z + pRad) - b.minZ;
              const penB = b.maxZ - (player.pos.z - pRad);
              const minP = Math.min(penL, penR, penT, penB);
              if (minP === penL) player.pos.x -= penL;
              else if (minP === penR) player.pos.x += penR;
              else if (minP === penT) player.pos.z -= penT;
              else player.pos.z += penB;
            }
          }
        }

        const domeGround = resolveDomeCollision(player.pos, pRad, pHeight, stepUpMax, player.velY, groundY);
        if (domeGround > groundY) {
          groundY = domeGround;
          standingOnWater = false;
        }

        const postSurfY = getSurfaceHeight(player.pos.x, player.pos.z);
        if (postSurfY > groundY) {
          groundY = postSurfY;
          standingOnWater = false;
        }

        if (player.onGround) {
          const oldY = player.pos.y;
          const diffY = oldY - groundY;
          if (diffY >= -0.65 && diffY <= 0.85) {
            player.pos.y = groundY;
            player.velY = 0;
            player.onWater = standingOnWater;
            const jumpStep = groundY - oldY;
            if (Math.abs(jumpStep) > 0.12 && Math.abs(jumpStep) < 0.62) {
              player.stepVisualY = Math.max(-0.5, Math.min(0.5, player.stepVisualY - jumpStep));
            }
          } else if (diffY > 0.85) {
            player.onGround = false;
            player.onWater = false;
          } else {
            player.pos.y = groundY;
            player.velY = 0;
            player.onWater = standingOnWater;
          }
        }

        if (!player.onGround) {
          const prevVel = player.velY;
          player.velY -= 26.0 * dt;
          player.pos.y += player.velY * dt;
          if (player.pos.y <= groundY) {
            player.pos.y = groundY;
            player.velY = 0;
            player.onGround = true;
            player.onWater = standingOnWater;
            player.jumpsUsed = 0;
            player.isFlipping = false;
            const hard = prevVel < -12.0;
            player.landSquash = hard ? 1.0 : 0.50;
            SFX.playLand(hard);
            if (standingOnWater) {
              spawnRingVFX(player.pos.x, groundY + 0.05, player.pos.z, 0x8ae6ff, 0.30, 1.55, 0.40);
            } else if (hard) {
              spawnDustBurst(player.pos.x, groundY, player.pos.z, 4);
            }
          }
        }

        tmpQuat.setFromAxisAngle(UP_VEC, player.rotY);
        player.charObj.root.quaternion.slerp(tmpQuat, 1 - Math.exp(-15 * dt));
      }
    }

    // ==================== МАНА (ТОЛЬКО ДЛЯ МОДА) И ЧАКРА ====================
    const usingFeetChakra = player.onWater || player.onWall;
    const targetGlow = usingFeetChakra ? 1.0 : 0.0;
    player.chakraFeet += (targetGlow - player.chakraFeet) * (1 - Math.exp(-12 * dt));

    if (player.modeActive) {
      const mDef = getEquippedModeDef();
      if (!mDef) {
        deactivateMode(false);
      } else {
        const stScale = 1 + (player.modeStage - 1) * 0.28;
        player.mana = Math.max(0, player.mana - mDef.drainMana * stScale * dt);
        if (player.mana <= 0.1) {
          deactivateMode(true);
          showToast('Мана иссякла — режим отключён!', 1600);
        }
      }
    } else {
      const manaRegen = Math.max(11, player.maxMana * 0.075);
      player.mana = Math.min(player.maxMana, player.mana + manaRegen * dt);
    }

    if (player.isCharging) {
      const rate = Math.max(28, player.maxChakra * 0.24);
      player.chakra = Math.min(player.maxChakra, player.chakra + rate * dt);
      rippleTimer += dt;
      if (rippleTimer >= 0.28) {
        rippleTimer = 0;
        spawnRingVFX(player.pos.x, player.pos.y + 0.06, player.pos.z, 0x72dcff, 0.45, 1.65, 0.35);
      }
    } else if (usingFeetChakra) {
      const drain = player.onWall ? 1.4 : 0.9;
      const regen = 2.6;
      player.chakra = Math.max(1, Math.min(player.maxChakra, player.chakra + (regen - drain) * dt));
    } else {
      player.chakra = Math.min(player.maxChakra, player.chakra + 4.8 * dt);
    }

    if (player.onWater && !player.isCharging && !player.modeHolding) {
      rippleTimer += dt;
      const interval = moveSpeed > 1.0 ? 0.22 : 0.68;
      if (rippleTimer >= interval) {
        rippleTimer = 0;
        spawnRingVFX(player.pos.x, player.pos.y + 0.04, player.pos.z, 0x9cecff, 0.24, moveSpeed > 1.0 ? 1.25 : 0.95, 0.45);
      }
    }

    // ==================== АНИМАЦИЯ И ЗВУКИ ШАГОВ ====================
    const maxRefSpd = player.isRunning ? 13.2 : 4.2;
    player.moveRatio = Math.min(1, moveSpeed / Math.max(1, maxRefSpd));
    if (moveSpeed > 0.35 && player.attackTimer <= 0 && player.specialTimer <= 0 && player.skillTimer <= 0 && !player.isBlocking && !player.isCharging && player.dashTimer <= 0) {
      player.mode = (player.isRunning && moveSpeed > 4.4) ? 'run' : 'walk';
    } else {
      player.mode = 'idle';
    }

    const prevChargingFlag = player.isCharging;
    if (player.modeHolding && !player.modeActive) player.isCharging = true;
    animateShinobi(player.charObj.parts, player, dt);
    player.isCharging = prevChargingFlag;

    if ((player.onGround || player.onWall) && player.mode !== 'idle' && player.attackTimer <= 0 && player.specialTimer <= 0 && player.skillTimer <= 0 && player.dashTimer <= 0) {
      const beat = Math.floor(player.animPhase / Math.PI);
      if (beat !== player.lastStepBeat) {
        player.lastStepBeat = beat;
        const surf = player.onWall ? 'stone' : (player.onWater ? 'water' : getSurfaceType(player.pos.x, player.pos.z));
        const running = player.mode === 'run';
        SFX.playStep(running, surf);
        if (player.onWater) {
          player.chakra = Math.max(1, player.chakra - 0.35);
          spawnRingVFX(player.pos.x, player.pos.y + 0.04, player.pos.z, 0x7ce0ff, 0.22, 1.15, 0.36);
        } else if (player.onWall && player.wall) {
          player.chakra = Math.max(1, player.chakra - 0.45);
          spawnWallChakraRing(player.wall.contactX, player.pos.y, player.wall.contactZ, player.wall.nx, player.wall.ny || 0, player.wall.nz);
        } else if (running && surf !== 'wood') {
          spawnDustBurst(player.pos.x, player.pos.y, player.pos.z, 1);
        }
      }
    }

    const visualY = player.pos.y + player.stepVisualY;
    player.charObj.root.position.set(player.pos.x, visualY, player.pos.z);

    if (player.onWall) {
      player.shadow.visible = false;
    } else {
      player.shadow.visible = true;
      player.shadow.position.set(player.pos.x, groundY + 0.04, player.pos.z);
      const shScale = Math.max(0.30, 1 - Math.max(0, player.pos.y - groundY) * 0.14);
      player.shadow.scale.set(shScale, 1, shScale);
    }

    // ==================== ОКРУЖЕНИЕ, МАНЕКЕНЫ, СКИЛЛЫ И VFX ====================
    animateEnvironment(dt);
    animateDummies(activeDummySystems, dt);
    if (skillEngine) skillEngine.update(dt, player, activeDummySystems);
    updateWorldPetals(dt, now * 0.001);

    if (skyGroup) skyGroup.position.set(player.pos.x, 0, player.pos.z);
    if (sunLight && sunLight.castShadow) {
      const sx = Math.round(player.pos.x * 2) * 0.5;
      const sz = Math.round(player.pos.z * 2) * 0.5;
      sunLight.position.set(sx + 42, player.pos.y + 68, sz + 26);
      sunLight.target.position.set(sx, player.pos.y, sz);
      sunLight.target.updateMatrixWorld();
    }

    updateVFXPool(fullRingPool, dt);
    updateVFXPool(dustPool, dt);
    updateVFXPool(sparkPool, dt);

    // ==================== ПЛАВНАЯ КАМЕРА ====================
    const targetFov = 58 + camState.fovKick;
    if (Math.abs(camera.fov - targetFov) > 0.05) {
      camera.fov += (targetFov - camera.fov) * (1 - Math.exp(-16 * dt));
      camera.updateProjectionMatrix();
    }

    const desiredAimY = player.shiftLock ? 2.36 : 1.68;
    camState.aimOffsetY += (desiredAimY - camState.aimOffsetY) * (1 - Math.exp(-11 * dt));

    const targetX = player.pos.x + (player.onWall && player.wall ? player.wall.nx * 0.85 : 0);
    const targetY = visualY + (player.onWall && player.wall ? (0.72 + (player.wall.ny || 0) * 0.70) : camState.aimOffsetY);
    const targetZ = player.pos.z + (player.onWall && player.wall ? player.wall.nz * 0.85 : 0);

    const sinP = Math.sin(camState.pitch);
    const cosP = Math.cos(camState.pitch);

    const desiredX = targetX + Math.sin(camState.yaw) * cosP * camState.dist;
    const desiredZ = targetZ + Math.cos(camState.yaw) * cosP * camState.dist;
    const desiredY = targetY + sinP * camState.dist;

    const clipped = clipCameraRay(targetX, targetY, targetZ, desiredX, desiredY, desiredZ, colliderGrid);
    const clippedDist = Math.hypot(clipped.x - targetX, clipped.y - targetY, clipped.z - targetZ);

    if (clippedDist < camState.smoothDist) {
      camState.smoothDist = clippedDist;
    } else {
      camState.smoothDist += (clippedDist - camState.smoothDist) * (1 - Math.exp(-11 * dt));
    }

    const ratio = clippedDist > 0.001 ? (camState.smoothDist / clippedDist) : 1;
    const shX = camState.shake > 0 ? (Math.random() - 0.5) * camState.shake : 0;
    const shY = camState.shake > 0 ? (Math.random() - 0.5) * camState.shake : 0;

    const finalX = targetX + (clipped.x - targetX) * ratio + shX;
    const finalZ = targetZ + (clipped.z - targetZ) * ratio;
    const finalY = Math.max(
      getSurfaceHeight(finalX, finalZ) + 0.28,
      targetY + (clipped.y - targetY) * ratio + shY
    );

    camera.position.set(finalX, finalY, finalZ);
    camera.lookAt(targetX, targetY, targetZ);

    camera.updateMatrixWorld();
    projScreenMat.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    camFrustum.setFromProjectionMatrix(projScreenMat);
    for (const ch of loadedTerrainChunks.values()) {
      ch.group.visible = camFrustum.intersectsSphere(ch.boundSphere);
    }
    for (const ch of loadedWildChunks.values()) {
      ch.group.visible = camFrustum.intersectsSphere(ch.boundSphere);
    }

    hudTimer += dt;
    miniTimer += dt;
    if (hudTimer > 0.11) {
      hudTimer = 0;
      const drawMini = miniTimer >= 0.24 && player.onGround;
      if (drawMini) miniTimer = 0;
      updateHUD(drawMini);
      updateStatusBars();
      if (anyCdTick || prevChakraShown !== Math.round(player.chakra)) {
        syncSkillBarUI();
      }
    }

    renderer.render(scene, camera);
  }
})();
