(() => {
  'use strict';

  // ==================== ПОЛНАЯ БАЗА 28 ДЕТАЛИЗИРОВАННЫХ ТЕХНИК (5 СТИХИЙ × 2 + 9 КЛАНОВ × 2) ====================
  const SKILLS_DATA = [
    // ---------- СТИХИЯ 1: ОГОНЬ (КАТОН) ----------
    {
      id: 'el_fire_1', ownerType: 'element', ownerName: 'Огонь', slotOrder: 1,
      name: 'Огненный Шар', kanji: '火', color: '#e85838', colorHex: 0xe85838,
      reqMastery: 1, reqChakraStat: 5, costRyo: 80, cpCost: 22, cooldown: 5.0,
      castAnim: 'breath', castDur: 0.44, dmgMult: 1.45,
      effectTag: 'Поджог 3с • Отброс',
      desc: 'Выдох огромного воксельного шара пламени с вращающейся огненной оболочкой. Поджигает и отбрасывает цель.'
    },
    {
      id: 'el_fire_2', ownerType: 'element', ownerName: 'Огонь', slotOrder: 2,
      name: 'Цветы Феникса', kanji: '鳳', color: '#ff7b3b', colorHex: 0xff7b3b,
      reqMastery: 12, reqChakraStat: 30, costRyo: 320, cpCost: 30, cooldown: 7.5,
      castAnim: 'breath', castDur: 0.56, dmgMult: 1.95,
      effectTag: '5 залпов • Поджог 4с',
      desc: 'Веерная очередь из 5 огненных залпов, летящих дугами вперёд и поджигающих площадь.'
    },

    // ---------- СТИХИЯ 2: ВОДА (СУЙТОН) ----------
    {
      id: 'el_water_1', ownerType: 'element', ownerName: 'Вода', slotOrder: 1,
      name: 'Водяной Хлыст', kanji: '水', color: '#3ba2e0', colorHex: 0x3ba2e0,
      reqMastery: 1, reqChakraStat: 5, costRyo: 80, cpCost: 18, cooldown: 4.5,
      castAnim: 'slash', castDur: 0.40, dmgMult: 1.25,
      effectTag: 'Стан 1.2с • Захват',
      desc: 'Сочленённый воксельный хлыст из бурлящей воды. Хлещет вперёд и сковывает цель.'
    },
    {
      id: 'el_water_2', ownerType: 'element', ownerName: 'Вода', slotOrder: 2,
      name: 'Водяной Дракон', kanji: '龍', color: '#2988d4', colorHex: 0x2988d4,
      reqMastery: 14, reqChakraStat: 35, costRyo: 360, cpCost: 36, cooldown: 8.5,
      castAnim: 'push', castDur: 0.58, dmgMult: 2.30,
      effectTag: 'Мощный отброс • Волна',
      desc: 'Призыв 3D воксельного Водяного Дракона с рогами и извивающимся хвостом, сметающего врагов.'
    },

    // ---------- СТИХИЯ 3: ВЕТЕР (ФУТОН) ----------
    {
      id: 'el_wind_1', ownerType: 'element', ownerName: 'Ветер', slotOrder: 1,
      name: 'Порыв Вакуума', kanji: '風', color: '#63c79e', colorHex: 0x63c79e,
      reqMastery: 1, reqChakraStat: 5, costRyo: 80, cpCost: 18, cooldown: 4.5,
      castAnim: 'slash', castDur: 0.38, dmgMult: 1.35,
      effectTag: 'Пробитие • Отброс',
      desc: 'Острый воксельный серп сжатого воздуха. Летит быстро и прорезает цели насквозь.'
    },
    {
      id: 'el_wind_2', ownerType: 'element', ownerName: 'Ветер', slotOrder: 2,
      name: 'Великий Прорыв', kanji: '嵐', color: '#7be0b8', colorHex: 0x7be0b8,
      reqMastery: 12, reqChakraStat: 30, costRyo: 320, cpCost: 32, cooldown: 7.5,
      castAnim: 'push', castDur: 0.52, dmgMult: 1.90,
      effectTag: 'Конус • Сильный отброс',
      desc: 'Ураганный конус из вращающихся воздушных колец и листьев. Отбрасывает всё перед собой.'
    },

    // ---------- СТИХИЯ 4: ЗЕМЛЯ (ДОТОН) ----------
    {
      id: 'el_earth_1', ownerType: 'element', ownerName: 'Земля', slotOrder: 1,
      name: 'Каменные Шипы', kanji: '土', color: '#c49450', colorHex: 0xc49450,
      reqMastery: 1, reqChakraStat: 5, costRyo: 80, cpCost: 20, cooldown: 5.0,
      castAnim: 'slam', castDur: 0.44, dmgMult: 1.40,
      effectTag: 'Стан 1.0с • Подброс',
      desc: 'Удар ладонью в землю вызывает цепочку из 5 ступенчатых каменных пик прямо под целью.'
    },
    {
      id: 'el_earth_2', ownerType: 'element', ownerName: 'Земля', slotOrder: 2,
      name: 'Земляная Стена', kanji: '壁', color: '#a87c44', colorHex: 0xa87c44,
      reqMastery: 12, reqChakraStat: 30, costRyo: 320, cpCost: 30, cooldown: 9.0,
      castAnim: 'slam', castDur: 0.48, dmgMult: 1.65,
      effectTag: 'Барьер 5с • Отброс',
      desc: 'Выращивает перед шиноби массивную 3D-стену из тёсаного камня, отбрасывающую врагов при подъёме.'
    },

    // ---------- СТИХИЯ 5: МОЛНИЯ (РАЙТОН) ----------
    {
      id: 'el_lightning_1', ownerType: 'element', ownerName: 'Молния', slotOrder: 1,
      name: 'Громовая Игла', kanji: '雷', color: '#f0d448', colorHex: 0xf0d448,
      reqMastery: 1, reqChakraStat: 5, costRyo: 80, cpCost: 20, cooldown: 4.5,
      castAnim: 'thrust', castDur: 0.36, dmgMult: 1.40,
      effectTag: 'Паралич 1.3с',
      desc: 'Мгновенное зигзагообразное копьё молнии. Пронзает цель и парализует разрядом.'
    },
    {
      id: 'el_lightning_2', ownerType: 'element', ownerName: 'Молния', slotOrder: 2,
      name: 'Грозовой Разряд', kanji: '電', color: '#78d2ff', colorHex: 0x78d2ff,
      reqMastery: 14, reqChakraStat: 35, costRyo: 360, cpCost: 34, cooldown: 8.5,
      castAnim: 'burst', castDur: 0.54, dmgMult: 2.05,
      effectTag: 'Круг • Стан 1.8с',
      desc: 'Высвобождает 8 ломаных дуг молнии вокруг тела, оглушая и отбрасывая всех поблизости.'
    },

    // ---------- КЛАН 1: ИНУЗУКА ----------
    {
      id: 'bl_inuzuka_1', ownerType: 'bloodline', ownerName: 'Инузука', slotOrder: 1,
      name: 'Когти Зверя', kanji: '爪', color: '#d48d48', colorHex: 0xd48d48,
      reqMastery: 1, reqChakraStat: 5, costRyo: 90, cpCost: 20, cooldown: 5.0,
      castAnim: 'slash', castDur: 0.40, dmgMult: 1.50,
      effectTag: 'Рывок • Кровоток 3с',
      desc: 'Дикий выпад вперёд со звериными когтями чакры. Разрывает защиту и вызывает кровотечение.'
    },
    {
      id: 'bl_inuzuka_2', ownerType: 'bloodline', ownerName: 'Инузука', slotOrder: 2,
      name: 'Клык над Клыком', kanji: '牙', color: '#f0b660', colorHex: 0xf0b660,
      reqMastery: 14, reqChakraStat: 30, costRyo: 340, cpCost: 32, cooldown: 8.0,
      castAnim: 'drill', castDur: 0.68, dmgMult: 2.20,
      effectTag: 'Бур-рывок • Отброс',
      desc: 'Гацуга: шиноби превращается в стремительный вращающийся воксельный вихрь-сверло.'
    },

    // ---------- КЛАН 2: АБУРАМЕ ----------
    {
      id: 'bl_aburame_1', ownerType: 'bloodline', ownerName: 'Абураме', slotOrder: 1,
      name: 'Рой Кикайчу', kanji: '蟲', color: '#5fa368', colorHex: 0x5fa368,
      reqMastery: 1, reqChakraStat: 10, costRyo: 90, cpCost: 18, cooldown: 5.5,
      castAnim: 'push', castDur: 0.44, dmgMult: 1.25,
      effectTag: 'Урон 3с • +20 CP',
      desc: 'Выпускает рой из 18 воксельных жуков Кикайчу, пожирающих чакру цели и возвращающих её тебе.'
    },
    {
      id: 'bl_aburame_2', ownerType: 'bloodline', ownerName: 'Абураме', slotOrder: 2,
      name: 'Кокон Жуков', kanji: '繭', color: '#45784d', colorHex: 0x45784d,
      reqMastery: 14, reqChakraStat: 35, costRyo: 350, cpCost: 30, cooldown: 9.0,
      castAnim: 'seal', castDur: 0.52, dmgMult: 1.85,
      effectTag: 'Стан 2.0с • +30 CP',
      desc: 'Окутывает врага плотным вращающимся коконом жуков, полностью обездвиживая и вытягивая чакру.'
    },

    // ---------- КЛАН 3: НАРА ----------
    {
      id: 'bl_nara_1', ownerType: 'bloodline', ownerName: 'Нара', slotOrder: 1,
      name: 'Теневой Захват', kanji: '影', color: '#8f82bf', colorHex: 0x8f82bf,
      reqMastery: 1, reqChakraStat: 10, costRyo: 90, cpCost: 22, cooldown: 6.5,
      castAnim: 'seal', castDur: 0.46, dmgMult: 1.05,
      effectTag: 'Стан 2.5с • Тень',
      desc: 'Чёрная полоса тени стремительно скользит по земле и намертво сковывает врага печатью.'
    },
    {
      id: 'bl_nara_2', ownerType: 'bloodline', ownerName: 'Нара', slotOrder: 2,
      name: 'Теневое Удушение', kanji: '絞', color: '#6b58a6', colorHex: 0x6b58a6,
      reqMastery: 14, reqChakraStat: 35, costRyo: 360, cpCost: 32, cooldown: 8.5,
      castAnim: 'seal', castDur: 0.54, dmgMult: 2.05,
      effectTag: 'Стан 1.8с • x1.4 по стану',
      desc: 'Из тени поднимаются чёрные воксельные руки и сжимают цель. Наносит усиленный урон по оглушённым.'
    },

    // ---------- КЛАН 4: ЯМАНАКА ----------
    {
      id: 'bl_yamanaka_1', ownerType: 'bloodline', ownerName: 'Яманака', slotOrder: 1,
      name: 'Ментальный Импульс', kanji: '心', color: '#e38ec0', colorHex: 0xe38ec0,
      reqMastery: 1, reqChakraStat: 10, costRyo: 90, cpCost: 20, cooldown: 6.0,
      castAnim: 'thrust', castDur: 0.42, dmgMult: 1.25,
      effectTag: 'Стан 1.8с • Психо',
      desc: 'Прицельный луч психо-чакры с расходящимися кольцами. Сбивает разум врага и станит его.'
    },
    {
      id: 'bl_yamanaka_2', ownerType: 'bloodline', ownerName: 'Яманака', slotOrder: 2,
      name: 'Психо-Волна Цветов', kanji: '花', color: '#c968b0', colorHex: 0xc968b0,
      reqMastery: 12, reqChakraStat: 30, costRyo: 320, cpCost: 28, cooldown: 8.0,
      castAnim: 'burst', castDur: 0.50, dmgMult: 1.80,
      effectTag: 'Круг • Стан 1.5с • Отброс',
      desc: 'Круговая фиолетовая волна с вихрем лепестков, оглушающая и отталкивающая всех вокруг.'
    },

    // ---------- КЛАН 5: САРУТОБИ ----------
    {
      id: 'bl_sarutobi_1', ownerType: 'bloodline', ownerName: 'Сарутоби', slotOrder: 1,
      name: 'Пепельное Облако', kanji: '灰', color: '#db6c3d', colorHex: 0xdb6c3d,
      reqMastery: 1, reqChakraStat: 10, costRyo: 100, cpCost: 24, cooldown: 6.0,
      castAnim: 'breath', castDur: 0.46, dmgMult: 1.70,
      effectTag: 'Взрыв • Поджог 3с',
      desc: 'Выдох облака горючего пепла, которое через мгновение детонирует мощной огненной вспышкой.'
    },
    {
      id: 'bl_sarutobi_2', ownerType: 'bloodline', ownerName: 'Сарутоби', slotOrder: 2,
      name: 'Алмазный Посох', kanji: '猿', color: '#e6b852', colorHex: 0xe6b852,
      reqMastery: 15, reqChakraStat: 35, costRyo: 400, cpCost: 34, cooldown: 8.5,
      castAnim: 'slam', castDur: 0.56, dmgMult: 2.35,
      effectTag: 'Стан 1.2с • Мощный отброс',
      desc: 'Призыв огромного чёрно-золотого посоха Энмы (7 м), бьющего вперёд и сотрясающего землю.'
    },

    // ---------- КЛАН 6: ХЬЮГА ----------
    {
      id: 'bl_hyuga_1', ownerType: 'bloodline', ownerName: 'Хьюга', slotOrder: 1,
      name: 'Воздушная Ладонь', kanji: '掌', color: '#bce3fa', colorHex: 0xbce3fa,
      reqMastery: 1, reqChakraStat: 10, costRyo: 110, cpCost: 20, cooldown: 5.0,
      castAnim: 'thrust', castDur: 0.36, dmgMult: 1.45,
      effectTag: 'Сильный отброс',
      desc: 'Выпад Мягкого Кулака, посылающий плоскую ударную волну сжатой чакры на большую дистанцию.'
    },
    {
      id: 'bl_hyuga_2', ownerType: 'bloodline', ownerName: 'Хьюга', slotOrder: 2,
      name: 'Небесное Вращение', kanji: '回', color: '#8cd4ff', colorHex: 0x8cd4ff,
      reqMastery: 15, reqChakraStat: 40, costRyo: 420, cpCost: 36, cooldown: 9.0,
      castAnim: 'spin', castDur: 0.85, dmgMult: 2.15,
      effectTag: 'Купол-защита • Отброс',
      desc: 'Кайтэн: стремительное вращение создаёт непробиваемый 3D-купол чакры, сметающий всех рядом.'
    },

    // ---------- КЛАН 7: УЗУМАКИ ----------
    {
      id: 'bl_uzumaki_1', ownerType: 'bloodline', ownerName: 'Узумаки', slotOrder: 1,
      name: 'Спиральный Выброс', kanji: '渦', color: '#e65042', colorHex: 0xe65042,
      reqMastery: 1, reqChakraStat: 15, costRyo: 110, cpCost: 24, cooldown: 5.5,
      castAnim: 'push', castDur: 0.44, dmgMult: 1.50,
      effectTag: 'Отброс • +18 HP',
      desc: 'Вихревой сгусток жизненной чакры Узумаки. Отбрасывает врагов и восстанавливает твоё здоровье.'
    },
    {
      id: 'bl_uzumaki_2', ownerType: 'bloodline', ownerName: 'Узумаки', slotOrder: 2,
      name: 'Адамантовые Цепи', kanji: '鎖', color: '#f2c652', colorHex: 0xf2c652,
      reqMastery: 16, reqChakraStat: 45, costRyo: 440, cpCost: 38, cooldown: 9.5,
      castAnim: 'burst', castDur: 0.56, dmgMult: 2.25,
      effectTag: 'Стан 2.4с • +25 CP',
      desc: '4 золотые воксельные цепи вырываются из-за спины, сковывают цель печатью и вытягивают чакру.'
    },

    // ---------- КЛАН 8: УЧИХА ----------
    {
      id: 'bl_uchiha_1', ownerType: 'bloodline', ownerName: 'Учиха', slotOrder: 1,
      name: 'Сюрикены на Нитях', kanji: '手', color: '#d93832', colorHex: 0xd93832,
      reqMastery: 1, reqChakraStat: 10, costRyo: 120, cpCost: 20, cooldown: 5.0,
      castAnim: 'slash', castDur: 0.38, dmgMult: 1.55,
      effectTag: '3 сюрикена • Поджог',
      desc: 'Веер из 3 крупных вращающихся воксельных сюрикенов с огненными нитями чакры.'
    },
    {
      id: 'bl_uchiha_2', ownerType: 'bloodline', ownerName: 'Учиха', slotOrder: 2,
      name: 'Ворон Гендзюцу', kanji: '烏', color: '#b82222', colorHex: 0xb82222,
      reqMastery: 16, reqChakraStat: 45, costRyo: 460, cpCost: 36, cooldown: 9.5,
      castAnim: 'seal', castDur: 0.54, dmgMult: 2.30,
      effectTag: 'Стан 2.6с • Иллюзия',
      desc: 'Стая из 10 чёрных воксельных воронов с алыми глазами окружает врага и погружает его в гендзюцу.'
    },

    // ---------- КЛАН 9: АКИМИЧИ ----------
    {
      id: 'bl_akimichi_1', ownerType: 'bloodline', ownerName: 'Акимичи', slotOrder: 1,
      name: 'Гигантский Кулак', kanji: '拳', color: '#e87ac4', colorHex: 0xe87ac4,
      reqMastery: 1, reqChakraStat: 10, costRyo: 100, cpCost: 22, cooldown: 5.5,
      castAnim: 'thrust', castDur: 0.46, dmgMult: 1.75,
      effectTag: 'Огромный отброс',
      desc: 'Увеличивает кулак до гигантских размеров — сокрушительный удар с мощной ударной волной.'
    },
    {
      id: 'bl_akimichi_2', ownerType: 'bloodline', ownerName: 'Акимичи', slotOrder: 2,
      name: 'Человек-Валун', kanji: '弾', color: '#d45aa8', colorHex: 0xd45aa8,
      reqMastery: 15, reqChakraStat: 35, costRyo: 380, cpCost: 34, cooldown: 8.5,
      castAnim: 'roll', castDur: 0.78, dmgMult: 2.25,
      effectTag: 'Таран • Подброс • Отброс',
      desc: 'Шиноби превращается в гигантское вращающееся шипастое колесо, сметая всё на своём пути.'
    }
  ];

  const SKILLS_MAP = new Map();
  SKILLS_DATA.forEach(s => SKILLS_MAP.set(s.id, s));

  function getSkillById(id) {
    return SKILLS_MAP.get(id) || null;
  }

  function getSkillsForOwner(ownerType, ownerName) {
    return SKILLS_DATA.filter(s => s.ownerType === ownerType && s.ownerName === ownerName)
      .sort((a, b) => a.slotOrder - b.slotOrder);
  }

  // ==================== КЭШ ГЕОМЕТРИИ И МАТЕРИАЛОВ (ZERO SHADER STUTTER / 60 FPS) ====================
  let SHARED_BOX = null;
  const MAT_CACHE = new Map();

  function getUnitBox() {
    if (!SHARED_BOX) SHARED_BOX = new THREE.BoxGeometry(1, 1, 1);
    return SHARED_BOX;
  }

  function getMat(hex, basic = false, opacity = 1.0) {
    const key = `${hex}_${basic ? 1 : 0}_${Math.round(opacity * 20)}`;
    let m = MAT_CACHE.get(key);
    if (!m) {
      const transparent = opacity < 0.99;
      m = basic
        ? new THREE.MeshBasicMaterial({ color: hex, transparent, opacity, depthWrite: !transparent })
        : new THREE.MeshLambertMaterial({ color: hex, transparent, opacity });
      MAT_CACHE.set(key, m);
    }
    return m;
  }

  function vBox(w, h, d, hex, x = 0, y = 0, z = 0, basic = false, opacity = 1.0, rx = 0, ry = 0, rz = 0) {
    const m = new THREE.Mesh(getUnitBox(), getMat(hex, basic, opacity));
    m.scale.set(w, h, d);
    m.position.set(x, y, z);
    if (rx || ry || rz) m.rotation.set(rx, ry, rz);
    return m;
  }

  // ==================== 3D ВОКСЕЛЬНЫЙ ДВИЖОК СПОСОБНОСТЕЙ ====================
  class SkillEngine {
    constructor(scene, callbacks) {
      this.scene = scene;
      this.cb = callbacks; // { getSurfaceHeight, onSkillHitDummy, onRestore, sfx, spawnRing, spawnDust, spawnSparks, shakeCam }
      this.activeFX = [];
      this.dummyStatuses = new Map(); // dummy -> { stun, burn, bleed, tickAcc, visualGroup, kind }

      // Пул 64 цветных воксельных частиц (ноль аллокаций!)
      this.particles = [];
      this.pCursor = 0;
      const geo = getUnitBox();
      for (let i = 0; i < 64; i++) {
        const mat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.visible = false;
        mesh.frustumCulled = false;
        scene.add(mesh);
        this.particles.push({
          mesh, mat, active: false, life: 0, maxLife: 1,
          vx: 0, vy: 0, vz: 0, grav: 0, s0: 0.2, s1: 0.05, spin: 0
        });
      }
    }

    emitParticle(x, y, z, color, vx, vy, vz, size = 0.22, life = 0.42, grav = 0, spin = 4) {
      const p = this.particles[this.pCursor];
      this.pCursor = (this.pCursor + 1) % this.particles.length;
      p.active = true;
      p.life = life;
      p.maxLife = life;
      p.vx = vx; p.vy = vy; p.vz = vz;
      p.grav = grav;
      p.s0 = size; p.s1 = size * 0.15;
      p.spin = spin;
      p.mat.color.setHex(color);
      p.mat.opacity = 0.92;
      p.mesh.position.set(x, y, z);
      p.mesh.scale.setScalar(size);
      p.mesh.rotation.set(Math.random() * 3, Math.random() * 3, 0);
      p.mesh.visible = true;
    }

    emitBurst(x, y, z, color, count, speed = 4.5, size = 0.22, life = 0.38, grav = 4) {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = (0.35 + Math.random() * 0.65) * speed;
        this.emitParticle(
          x + (Math.random() - 0.5) * 0.4,
          y + (Math.random() - 0.5) * 0.4,
          z + (Math.random() - 0.5) * 0.4,
          color, Math.cos(a) * sp, 1.0 + Math.random() * speed * 0.7, Math.sin(a) * sp,
          size * (0.7 + Math.random() * 0.6), life, grav, 6
        );
      }
    }

    getAimDir(player, camState) {
      if (player.shiftLock) {
        const dx = -Math.sin(camState.yaw);
        const dz = -Math.cos(camState.yaw);
        return { x: dx, z: dz, rotY: Math.atan2(dx, dz) };
      }
      return { x: Math.sin(player.rotY), z: Math.cos(player.rotY), rotY: player.rotY };
    }

    findTargetInFront(player, dir, dummySystems, maxRange = 16) {
      let best = null, bestScore = Infinity;
      for (let s = 0; s < dummySystems.length; s++) {
        const sys = dummySystems[s];
        if (!sys) continue;
        for (let i = 0; i < sys.list.length; i++) {
          const d = sys.list[i];
          const dx = d.x - player.pos.x, dz = d.z - player.pos.z;
          const dist = Math.hypot(dx, dz);
          if (dist > maxRange || Math.abs(d.y - player.pos.y) > 4.5) continue;
          const dot = (dx * dir.x + dz * dir.z) / Math.max(0.01, dist);
          if (dot > 0.35) {
            const score = dist * (1.35 - dot * 0.5);
            if (score < bestScore) { bestScore = score; best = d; }
          }
        }
      }
      return best;
    }

    applyStatusToDummy(dummy, opts) {
      if (!dummy) return;
      let st = this.dummyStatuses.get(dummy);
      if (!st) {
        st = { stun: 0, burn: 0, bleed: 0, tickAcc: 0, visual: null, kind: '' };
        this.dummyStatuses.set(dummy, st);
      }

      if (opts.stun && opts.stun > st.stun) {
        st.stun = opts.stun;
        st.kind = opts.stunKind || 'generic';
        if (st.visual) { this.scene.remove(st.visual); st.visual = null; }
        const vg = new THREE.Group();
        vg.position.set(dummy.x, dummy.y, dummy.z);

        if (st.kind === 'shadow') {
          vg.add(vBox(1.5, 0.06, 1.5, 0x110e18, 0, 0.05, 0, true, 0.88));
          vg.add(vBox(0.95, 0.14, 0.95, 0x241838, 0, 1.15, 0, true, 0.82));
          vg.add(vBox(0.95, 0.14, 0.95, 0x241838, 0, 1.65, 0, true, 0.82));
        } else if (st.kind === 'chains') {
          for (let y of [0.85, 1.35, 1.85]) {
            vg.add(vBox(1.05, 0.14, 1.05, 0xf2c652, 0, y, 0, true, 0.92, 0, y * 1.3, 0));
          }
        } else if (st.kind === 'mind') {
          vg.add(vBox(0.95, 0.10, 0.95, 0xe88ac8, 0, 2.55, 0, true, 0.88));
          vg.add(vBox(0.55, 0.10, 0.55, 0xffffff, 0, 2.75, 0, true, 0.90));
        } else if (st.kind === 'genjutsu') {
          vg.add(vBox(1.85, 0.06, 1.85, 0xb81a1a, 0, 0.06, 0, true, 0.85));
          for (let i = 0; i < 4; i++) {
            const a = (i / 4) * Math.PI * 2;
            vg.add(vBox(0.36, 0.14, 0.22, 0x14141a, Math.cos(a) * 0.9, 1.9, Math.sin(a) * 0.9, false, 1, 0, -a, 0));
          }
        } else if (st.kind === 'bugs') {
          for (let i = 0; i < 12; i++) {
            const a = (i / 12) * Math.PI * 2;
            vg.add(vBox(0.18, 0.12, 0.24, 0x1e2c20, Math.cos(a) * 0.62, 0.7 + (i % 4) * 0.35, Math.sin(a) * 0.62));
          }
        } else if (st.kind === 'lightning') {
          for (let i = 0; i < 4; i++) {
            const a = (i / 4) * Math.PI * 2;
            vg.add(vBox(0.12, 0.85, 0.12, 0x8ce2ff, Math.cos(a) * 0.58, 1.35, Math.sin(a) * 0.58, true, 0.92, 0.2, a, 0.3));
          }
        } else {
          vg.add(vBox(0.90, 0.10, 0.90, 0xf2d478, 0, 2.50, 0, true, 0.88));
        }
        this.scene.add(vg);
        st.visual = vg;
      }
      if (opts.burn) st.burn = Math.max(st.burn, opts.burn);
      if (opts.bleed) st.bleed = Math.max(st.bleed, opts.bleed);
    }

    hitDummy(dummy, skill, dirX, dirZ, opts = {}) {
      if (!dummy) return;
      const st = this.dummyStatuses.get(dummy);
      const bonusStun = (opts.bonusIfStunned && st && st.stun > 0) ? 1.45 : 1.0;
      const kb = opts.knockback || 8.0;

      dummy.velX += dirZ * kb;
      dummy.velZ -= dirX * kb;
      dummy.flash = 1.0;

      if (opts.stun || opts.burn || opts.bleed) {
        this.applyStatusToDummy(dummy, opts);
      }
      if (opts.restoreCp || opts.restoreHp) {
        this.cb.onRestore(opts.restoreHp || 0, opts.restoreCp || 0);
      }

      this.cb.onSkillHitDummy(dummy, skill, (opts.dmgScale || 1.0) * bonusStun, opts.statusNote || '');
    }

    hitArea(cx, cy, cz, radius, skill, dirX, dirZ, dummySystems, hitSet, opts = {}) {
      let count = 0;
      for (let s = 0; s < dummySystems.length; s++) {
        const sys = dummySystems[s];
        if (!sys) continue;
        for (let i = 0; i < sys.list.length; i++) {
          const d = sys.list[i];
          if (hitSet && hitSet.has(d)) continue;
          const dist = Math.hypot(d.x - cx, d.z - cz);
          if (dist <= radius + (d.radius || 0.5) && Math.abs(d.y - cy) <= 3.6) {
            if (hitSet) hitSet.add(d);
            const dx = dist > 0.05 ? (d.x - cx) / dist : dirX;
            const dz = dist > 0.05 ? (d.z - cz) / dist : dirZ;
            this.hitDummy(d, skill, opts.radial ? dx : dirX, opts.radial ? dz : dirZ, opts);
            count++;
          }
        }
      }
      return count;
    }

    // ==================== ЗАПУСК КАЖДОЙ ИЗ 28 УНИКАЛЬНЫХ 3D-ТЕХНИК ====================
    cast(skillId, player, camState, dummySystems) {
      const skill = getSkillById(skillId);
      if (!skill) return false;

      const dir = this.getAimDir(player, camState);
      player.rotY = dir.rotY;
      const fx = dir.x, fz = dir.z;
      const px = player.pos.x, py = player.pos.y, pz = player.pos.z;
      const nearTarget = this.findTargetInFront(player, dir, dummySystems, 18);

      // Запускаем звук стихии / клана
      if (this.cb.sfx && this.cb.sfx.playSkillCast) {
        this.cb.sfx.playSkillCast(skill.ownerName, skill.slotOrder);
      }

      const addFX = (group, life, onUpdate, onEnd = null) => {
        if (group) this.scene.add(group);
        this.activeFX.push({ group, life, maxLife: life, age: 0, onUpdate, onEnd });
      };

      // -------------------- 1. ОГОНЬ --------------------
      if (skillId === 'el_fire_1') {
        // Огненный Шар (Гокакю): ядро + вращающийся панцирь пламени
        const g = new THREE.Group();
        g.position.set(px + fx * 1.4, py + 1.35, pz + fz * 1.4);
        const core = vBox(0.95, 0.95, 0.95, 0xfff0a6, 0, 0, 0, true, 0.95);
        const mid = vBox(1.42, 1.42, 1.42, 0xff6e24, 0, 0, 0, true, 0.72);
        const outer = vBox(1.82, 1.82, 1.82, 0xc9281a, 0, 0, 0, true, 0.42);
        g.add(core, mid, outer);
        const hitSet = new Set();

        addFX(g, 1.15, (fxObj, dt) => {
          g.position.x += fx * 22 * dt;
          g.position.z += fz * 22 * dt;
          mid.rotation.x += dt * 7; mid.rotation.y += dt * 6;
          outer.rotation.z -= dt * 5; outer.rotation.x += dt * 4;
          if (Math.random() < 0.75) {
            this.emitParticle(g.position.x, g.position.y, g.position.z, Math.random() > 0.4 ? 0xff7b29 : 0xffe484,
              -fx * 3 + (Math.random() - 0.5) * 3, 1.2 + Math.random() * 2, -fz * 3 + (Math.random() - 0.5) * 3, 0.34, 0.32);
          }
          const hits = this.hitArea(g.position.x, g.position.y - 1.0, g.position.z, 1.85, skill, fx, fz, dummySystems, hitSet, {
            knockback: 11.5, burn: 3.0, statusNote: 'Поджог!'
          });
          if (hits > 0) {
            this.emitBurst(g.position.x, g.position.y, g.position.z, 0xff6822, 14, 6.5, 0.32, 0.45);
            this.cb.shakeCam(0.24);
            fxObj.life = 0;
          }
        });
      } else if (skillId === 'el_fire_2') {
        // Цветы Феникса: 5 огненных снарядов веером
        const angles = [-0.30, -0.15, 0, 0.15, 0.30];
        angles.forEach((offA, idx) => {
          const ang = dir.rotY + offA;
          const dx = Math.sin(ang), dz = Math.cos(ang);
          const g = new THREE.Group();
          g.position.set(px + dx * 1.2, py + 1.35, pz + dz * 1.2);
          g.add(vBox(0.48, 0.48, 0.72, 0xffef96, 0, 0, 0, true, 0.96));
          g.add(vBox(0.76, 0.76, 0.95, 0xf05224, 0, 0, 0, true, 0.62));
          g.rotation.y = ang;
          const hitSet = new Set();
          const delay = idx * 0.05;
          addFX(g, 0.95 + delay, (fxObj, dt) => {
            if (fxObj.age < delay) { g.visible = false; return; }
            g.visible = true;
            g.position.x += dx * 24 * dt;
            g.position.z += dz * 24 * dt;
            g.position.y = py + 1.35 + Math.sin((fxObj.age - delay) * 6) * 0.28;
            g.rotation.z += dt * 10;
            if (Math.random() < 0.45) {
              this.emitParticle(g.position.x, g.position.y, g.position.z, 0xff6e24, 0, 0.8, 0, 0.20, 0.25);
            }
            if (this.hitArea(g.position.x, g.position.y - 1.0, g.position.z, 1.15, skill, dx, dz, dummySystems, hitSet, {
              dmgScale: 0.48, knockback: 5.5, burn: 4.0, statusNote: 'Ожог!'
            }) > 0) {
              this.emitBurst(g.position.x, g.position.y, g.position.z, 0xff7b29, 7, 5, 0.22, 0.35);
              fxObj.life = 0;
            }
          });
        });

      // -------------------- 2. ВОДА --------------------
      } else if (skillId === 'el_water_1') {
        // Водяной Хлыст: 8 сочленённых воксельных звеньев, выстреливающих вперёд
        const g = new THREE.Group();
        g.position.set(px, py + 1.2, pz);
        g.rotation.y = dir.rotY;
        const segs = [];
        for (let i = 0; i < 8; i++) {
          const s = vBox(0.24 - i * 0.015, 0.24 - i * 0.015, 0.95, i % 2 === 0 ? 0x3ba8e8 : 0x8ce2ff, 0, 0, 0.6 + i * 0.85, true, 0.86);
          g.add(s);
          segs.push(s);
        }
        const hitSet = new Set();
        addFX(g, 0.44, (fxObj) => {
          const k = fxObj.age / fxObj.maxLife;
          const ext = Math.sin(k * Math.PI);
          for (let i = 0; i < segs.length; i++) {
            segs[i].position.z = 0.5 + i * 0.95 * ext;
            segs[i].position.x = Math.sin(k * 9 + i * 0.7) * 0.42 * ext;
            segs[i].position.y = Math.cos(k * 7 + i * 0.5) * 0.16;
          }
          if (k > 0.22 && k < 0.72) {
            for (let d = 1.5; d <= 7.5; d += 1.5) {
              this.hitArea(px + fx * d, py, pz + fz * d, 1.25, skill, fx, fz, dummySystems, hitSet, {
                knockback: 5.0, stun: 1.2, stunKind: 'generic', statusNote: 'Захват хлыстом!'
              });
            }
          }
        });
        this.emitBurst(px + fx * 3.5, py + 1.2, pz + fz * 3.5, 0x8ce2ff, 10, 4.5, 0.20, 0.36, 5);
      } else if (skillId === 'el_water_2') {
        // 3D ВОКСЕЛЬНЫЙ ВОДЯНОЙ ДРАКОН (голова с рогами + глаза + 7 извивающихся сегментов тела!)
        const g = new THREE.Group();
        g.position.set(px + fx * 1.8, py + 1.5, pz + fz * 1.8);
        g.rotation.y = dir.rotY;

        // Голова дракона
        const head = new THREE.Group();
        head.add(vBox(1.15, 0.85, 1.45, 0x2682cf, 0, 0.1, 0, false, 0.92));
        head.add(vBox(0.95, 0.35, 1.15, 0x70d0ff, 0, -0.35, 0.25, true, 0.85)); // нижняя челюсть
        head.add(vBox(0.20, 0.20, 0.16, 0xfff49c, -0.45, 0.28, 0.65, true, 1)); // левый глаз
        head.add(vBox(0.20, 0.20, 0.16, 0xfff49c,  0.45, 0.28, 0.65, true, 1)); // правый глаз
        head.add(vBox(0.18, 0.72, 0.18, 0xb8f0ff, -0.42, 0.72, -0.35, true, 0.92, -0.45, 0, 0.25)); // рога
        head.add(vBox(0.18, 0.72, 0.18, 0xb8f0ff,  0.42, 0.72, -0.35, true, 0.92, -0.45, 0, -0.25));
        g.add(head);

        const bodySegs = [];
        for (let i = 0; i < 7; i++) {
          const sc = 1.0 - i * 0.085;
          const sg = new THREE.Group();
          sg.position.z = -1.25 - i * 0.98;
          sg.add(vBox(0.98 * sc, 0.82 * sc, 1.05, i % 2 === 0 ? 0x2b92de : 0x56bcf0, 0, 0, 0, true, 0.82));
          sg.add(vBox(0.22, 0.48 * sc, 0.65, 0xc4f2ff, 0, 0.52 * sc, 0, true, 0.75)); // спинной гребень
          g.add(sg);
          bodySegs.push(sg);
        }
        const hitSet = new Set();
        this.cb.shakeCam(0.22);

        addFX(g, 1.35, (fxObj, dt) => {
          g.position.x += fx * 20 * dt;
          g.position.z += fz * 20 * dt;
          g.position.y = this.cb.getSurfaceHeight(g.position.x, g.position.z) + 1.45 + Math.sin(fxObj.age * 9) * 0.35;
          head.rotation.x = Math.cos(fxObj.age * 9) * 0.18;
          for (let i = 0; i < bodySegs.length; i++) {
            bodySegs[i].position.y = Math.sin(fxObj.age * 11 - i * 0.75) * 0.42;
            bodySegs[i].position.x = Math.cos(fxObj.age * 8 - i * 0.65) * 0.32;
          }
          if (Math.random() < 0.75) {
            this.emitParticle(g.position.x, g.position.y - 0.5, g.position.z, 0xa8ebff,
              (Math.random() - 0.5) * 4, 2.2, (Math.random() - 0.5) * 4, 0.28, 0.38, 7);
          }
          if (this.hitArea(g.position.x, g.position.y - 1.2, g.position.z, 2.2, skill, fx, fz, dummySystems, hitSet, {
            knockback: 15.0, statusNote: 'Смыт драконом!'
          }) > 0) {
            this.emitBurst(g.position.x, g.position.y, g.position.z, 0x70d4ff, 14, 7.0, 0.30, 0.45, 7);
            this.cb.shakeCam(0.30);
          }
        });

      // -------------------- 3. ВЕТЕР --------------------
      } else if (skillId === 'el_wind_1') {
        // Порыв Вакуума: острый воксельный серп ветра (пробивает насквозь)
        const g = new THREE.Group();
        g.position.set(px + fx * 1.4, py + 1.25, pz + fz * 1.4);
        g.rotation.y = dir.rotY;
        g.add(vBox(2.2, 0.16, 0.42, 0xe8fff8, 0, 0, 0.25, true, 0.92));
        g.add(vBox(1.5, 0.14, 0.38, 0x6ce0b4, -0.75, 0, -0.15, true, 0.76, 0, 0.45, 0));
        g.add(vBox(1.5, 0.14, 0.38, 0x6ce0b4,  0.75, 0, -0.15, true, 0.76, 0, -0.45, 0));
        const hitSet = new Set();

        addFX(g, 0.85, (fxObj, dt) => {
          g.position.x += fx * 28 * dt;
          g.position.z += fz * 28 * dt;
          const sc = 1 + fxObj.age * 0.75;
          g.scale.set(sc, 1, sc);
          this.hitArea(g.position.x, g.position.y - 1.0, g.position.z, 1.9 * sc * 0.7, skill, fx, fz, dummySystems, hitSet, {
            knockback: 10.5
          });
        });
      } else if (skillId === 'el_wind_2') {
        // Великий Прорыв: конус из 3 вращающихся воздушных колец + листья
        const g = new THREE.Group();
        g.position.set(px + fx * 1.2, py + 1.2, pz + fz * 1.2);
        g.rotation.y = dir.rotY;
        const rings = [];
        for (let r = 0; r < 3; r++) {
          const rg = new THREE.Group();
          rg.position.z = 1.2 + r * 2.2;
          const rad = 0.85 + r * 0.55;
          for (let i = 0; i < 6; i++) {
            const a = (i / 6) * Math.PI * 2;
            rg.add(vBox(0.55, 0.18, 0.22, i % 2 === 0 ? 0xd8fff2 : 0x5ec99e, Math.cos(a) * rad, Math.sin(a) * rad, 0, true, 0.78, 0, 0, a + Math.PI / 2));
          }
          g.add(rg);
          rings.push(rg);
        }
        const hitSet = new Set();
        this.cb.shakeCam(0.22);
        for (let i = 0; i < 12; i++) {
          this.emitParticle(px + fx * 1.5, py + 1.2, pz + fz * 1.5, i % 2 === 0 ? 0x9ef0cf : 0x4ca658,
            fx * (12 + Math.random() * 10) + (Math.random() - 0.5) * 6, (Math.random() - 0.2) * 4,
            fz * (12 + Math.random() * 10) + (Math.random() - 0.5) * 6, 0.24, 0.55);
        }
        addFX(g, 0.62, (fxObj, dt) => {
          const k = fxObj.age / fxObj.maxLife;
          g.position.x += fx * 10 * dt;
          g.position.z += fz * 10 * dt;
          rings.forEach((rg, idx) => {
            rg.rotation.z += dt * (11 + idx * 3);
            rg.scale.setScalar(1 + k * 0.8);
          });
          if (k < 0.75) {
            for (let d = 1.8; d <= 9.5; d += 1.8) {
              this.hitArea(px + fx * d, py, pz + fz * d, 2.2 + d * 0.16, skill, fx, fz, dummySystems, hitSet, {
                knockback: 16.0, stun: 0.7, statusNote: 'Снесён ветром!'
              });
            }
          }
        });

      // -------------------- 4. ЗЕМЛЯ --------------------
      } else if (skillId === 'el_earth_1') {
        // Каменные Шипы: 5 вырастающих воксельных пик в ряд
        const g = new THREE.Group();
        const spikes = [];
        for (let i = 0; i < 5; i++) {
          const dist = 2.0 + i * 1.85;
          const sx = px + fx * dist, sz = pz + fz * dist;
          const sy = this.cb.getSurfaceHeight(sx, sz);
          const sg = new THREE.Group();
          sg.position.set(sx, sy - 2.6, sz);
          const h = 2.0 + i * 0.32;
          sg.add(vBox(1.15, h * 0.45, 1.15, 0x6e5f50, 0, h * 0.22, 0));
          sg.add(vBox(0.76, h * 0.40, 0.76, 0x8a7763, 0, h * 0.62, 0));
          sg.add(vBox(0.38, h * 0.35, 0.38, 0xa89278, 0, h * 0.96, 0));
          g.add(sg);
          spikes.push({ sg, targetY: sy, delay: i * 0.065, popped: false, sx, sy, sz });
        }
        const hitSet = new Set();
        this.cb.shakeCam(0.20);
        addFX(g, 1.65, (fxObj) => {
          for (const sp of spikes) {
            const localT = fxObj.age - sp.delay;
            if (localT < 0) continue;
            if (!sp.popped) {
              sp.popped = true;
              this.emitBurst(sp.sx, sp.sy + 0.5, sp.sz, 0x8f7a62, 6, 4.5, 0.24, 0.40, 8);
              this.hitArea(sp.sx, sp.sy, sp.sz, 1.55, skill, fx, fz, dummySystems, hitSet, {
                knockback: 9.0, stun: 1.0, statusNote: 'Подброшен камнем!'
              });
            }
            const up = Math.min(1, localT / 0.14);
            const sink = fxObj.life < 0.35 ? (1 - fxObj.life / 0.35) : 0;
            sp.sg.position.y = sp.targetY - 2.6 * (1 - up) - 2.8 * sink;
          }
        });
      } else if (skillId === 'el_earth_2') {
        // Земляная Стена (Дорюхэки): массивная крепостная стена из земли (стоит 5с!)
        const wx = px + fx * 3.4, wz = pz + fz * 3.4;
        const wy = this.cb.getSurfaceHeight(wx, wz);
        const g = new THREE.Group();
        g.position.set(wx, wy - 4.2, wz);
        g.rotation.y = dir.rotY;
        g.add(vBox(7.2, 4.0, 1.25, 0x7d6b58, 0, 2.0, 0));
        g.add(vBox(7.6, 0.52, 1.52, 0x99856e, 0, 4.1, 0));
        g.add(vBox(7.5, 0.65, 1.48, 0x5c4f41, 0, 0.32, 0));
        // Декоративные рельефные камни-зубцы
        for (let bx = -2.6; bx <= 2.6; bx += 1.3) {
          g.add(vBox(0.85, 0.55, 1.35, 0x8f7a64, bx, 4.55, 0));
        }
        const hitSet = new Set();
        this.emitBurst(wx, wy + 0.5, wz, 0x8c775e, 14, 5.5, 0.30, 0.50, 8);
        this.cb.shakeCam(0.26);
        this.hitArea(wx, wy, wz, 4.2, skill, fx, fz, dummySystems, hitSet, {
          knockback: 13.0, statusNote: 'Отброшен стеной!'
        });
        addFX(g, 5.0, (fxObj) => {
          const rise = Math.min(1, fxObj.age / 0.22);
          const sink = fxObj.life < 0.45 ? (1 - fxObj.life / 0.45) : 0;
          g.position.y = wy - 4.2 * (1 - rise) - 4.4 * sink;
        });

      // -------------------- 5. МОЛНИЯ --------------------
      } else if (skillId === 'el_lightning_1') {
        // Громовая Игла: зигзагообразное копьё молнии
        const g = new THREE.Group();
        g.position.set(px + fx * 1.1, py + 1.25, pz + fz * 1.1);
        g.rotation.y = dir.rotY;
        let zCur = 0;
        for (let i = 0; i < 6; i++) {
          const zig = (i % 2 === 0 ? 1 : -1) * 0.26;
          g.add(vBox(0.18, 0.18, 1.45, i % 2 === 0 ? 0xfff480 : 0x7be0ff, zig, 0, zCur + 0.7, true, 0.95, 0, zig * 1.1, 0));
          zCur += 1.35;
        }
        const hitSet = new Set();
        this.cb.shakeCam(0.16);
        for (let d = 1.5; d <= 9.5; d += 1.6) {
          this.hitArea(px + fx * d, py, pz + fz * d, 1.4, skill, fx, fz, dummySystems, hitSet, {
            knockback: 4.5, stun: 1.3, stunKind: 'lightning', statusNote: 'Паралич!'
          });
        }
        this.emitBurst(px + fx * 5.0, py + 1.25, pz + fz * 5.0, 0xfff078, 10, 6.0, 0.18, 0.30);
        addFX(g, 0.32, (fxObj) => {
          g.rotation.z += 0.35;
          g.scale.set(1, 1 - (fxObj.age / fxObj.maxLife) * 0.6, 1);
        });
      } else if (skillId === 'el_lightning_2') {
        // Грозовой Разряд (Чидори Нагаси): 8 ломаных дуг тока вокруг тела
        const g = new THREE.Group();
        g.position.set(px, py + 1.0, pz);
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          const ag = new THREE.Group();
          ag.rotation.y = a;
          ag.add(vBox(0.16, 0.16, 2.2, 0x8ce2ff, 0.2, 0.2, 1.4, true, 0.94, 0, 0.22, 0));
          ag.add(vBox(0.14, 0.14, 2.1, 0xfff280, -0.2, -0.1, 3.2, true, 0.94, 0, -0.28, 0));
          g.add(ag);
        }
        this.cb.spawnRing(px, py + 0.12, pz, 0x7be0ff, 0.6, 5.2, 0.44);
        this.cb.shakeCam(0.28);
        const hitSet = new Set();
        this.hitArea(px, py, pz, 5.0, skill, fx, fz, dummySystems, hitSet, {
          radial: true, knockback: 11.0, stun: 1.8, stunKind: 'lightning', statusNote: 'Паралич 1.8с!'
        });
        this.emitBurst(px, py + 1.1, pz, 0x8ce2ff, 16, 7.0, 0.20, 0.38);
        addFX(g, 0.48, (fxObj, dt) => {
          g.position.set(player.pos.x, player.pos.y + 1.0, player.pos.z);
          g.rotation.y += dt * 14;
        });

      // -------------------- 6. КЛАН ИНУЗУКА --------------------
      } else if (skillId === 'bl_inuzuka_1') {
        // Когти Зверя: рывок вперёд + 6 огненно-янтарных полос-когтей
        player.lungeVel = 15.0;
        const g = new THREE.Group();
        g.position.set(px + fx * 1.4, py + 1.2, pz + fz * 1.4);
        g.rotation.y = dir.rotY;
        for (let i = -1; i <= 1; i++) {
          g.add(vBox(0.11, 0.12, 2.4, 0xffd080, i * 0.28 - 0.15, i * 0.22, 0.6, true, 0.94, 0, 0.18, 0.55));
          g.add(vBox(0.11, 0.12, 2.4, 0xe87b30, i * 0.28 + 0.15, -i * 0.22, 0.7, true, 0.88, 0, -0.18, -0.55));
        }
        const hitSet = new Set();
        addFX(g, 0.36, (fxObj, dt) => {
          g.position.x = player.pos.x + fx * 1.5;
          g.position.y = player.pos.y + 1.2;
          g.position.z = player.pos.z + fz * 1.5;
          this.hitArea(g.position.x, player.pos.y, g.position.z, 2.3, skill, fx, fz, dummySystems, hitSet, {
            knockback: 7.5, bleed: 3.0, statusNote: 'Кровоток!'
          });
        });
      } else if (skillId === 'bl_inuzuka_2') {
        // Клык над Клыком (Гацуга): вращающийся воксельный вихрь-сверло, несущий героя вперёд!
        const g = new THREE.Group();
        g.rotation.y = dir.rotY;
        for (let i = 0; i < 5; i++) {
          const r = 1.15 - i * 0.16;
          g.add(vBox(r * 1.6, r * 1.6, 0.75, i % 2 === 0 ? 0xf5e8d0 : 0xd98a42, 0, 0, -1.2 + i * 0.85, true, 0.76, 0, 0, i * 0.6));
        }
        const hitSet = new Set();
        this.cb.shakeCam(0.24);
        addFX(g, 0.66, (fxObj, dt) => {
          player.velX = fx * 20;
          player.velZ = fz * 20;
          g.position.set(player.pos.x + fx * 0.6, player.pos.y + 1.05, player.pos.z + fz * 0.6);
          g.rotation.z += dt * 22;
          if (Math.random() < 0.8) {
            this.emitParticle(player.pos.x, player.pos.y + 0.6, player.pos.z, 0xe8d6b8, -fx * 5, 1.5, -fz * 5, 0.28, 0.30);
          }
          this.hitArea(g.position.x, player.pos.y, g.position.z, 2.4, skill, fx, fz, dummySystems, hitSet, {
            knockback: 15.0, statusNote: 'Гацуга!'
          });
        });

      // -------------------- 7. КЛАН АБУРАМЕ --------------------
      } else if (skillId === 'bl_aburame_1') {
        // Рой Кикайчу: 18 летящих воксельных жуков
        const g = new THREE.Group();
        g.position.set(px + fx * 1.2, py + 1.2, pz + fz * 1.2);
        const bugs = [];
        for (let i = 0; i < 18; i++) {
          const b = vBox(0.18, 0.11, 0.24, i % 3 === 0 ? 0x2c4230 : 0x161c18,
            (Math.random() - 0.5) * 1.4, (Math.random() - 0.5) * 1.0, (Math.random() - 0.5) * 1.4);
          g.add(b);
          bugs.push({ m: b, ph: Math.random() * 6.28, rad: 0.35 + Math.random() * 0.75 });
        }
        const hitSet = new Set();
        addFX(g, 1.35, (fxObj, dt) => {
          g.position.x += fx * 15 * dt;
          g.position.z += fz * 15 * dt;
          bugs.forEach(b => {
            b.ph += dt * 11;
            b.m.position.x = Math.cos(b.ph) * b.rad;
            b.m.position.y = Math.sin(b.ph * 1.4) * 0.45;
          });
          this.hitArea(g.position.x, g.position.y - 1.0, g.position.z, 1.8, skill, fx, fz, dummySystems, hitSet, {
            knockback: 3.0, bleed: 3.0, restoreCp: 20, statusNote: '+20 CP (Кикайчу)!'
          });
        });
      } else if (skillId === 'bl_aburame_2') {
        // Кокон Жуков (Мусидама)
        const tx = nearTarget ? nearTarget.x : (px + fx * 6.5);
        const tz = nearTarget ? nearTarget.z : (pz + fz * 6.5);
        const ty = this.cb.getSurfaceHeight(tx, tz);
        const g = new THREE.Group();
        g.position.set(tx, ty + 1.25, tz);
        g.add(vBox(1.8, 2.0, 1.8, 0x1d261f, 0, 0, 0, true, 0.72));
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2;
          g.add(vBox(0.22, 0.14, 0.28, 0x3b6e44, Math.cos(a) * 1.05, (i % 3 - 1) * 0.6, Math.sin(a) * 1.05));
        }
        const hitSet = new Set();
        this.hitArea(tx, ty, tz, 2.6, skill, fx, fz, dummySystems, hitSet, {
          knockback: 2.0, stun: 2.0, stunKind: 'bugs', restoreCp: 30, statusNote: 'Кокон 2.0с • +30 CP!'
        });
        addFX(g, 1.9, (fxObj, dt) => {
          g.rotation.y += dt * 4.5;
          const fade = fxObj.life < 0.35 ? (fxObj.life / 0.35) : 1;
          g.scale.setScalar(fade);
        });

      // -------------------- 8. КЛАН НАРА --------------------
      } else if (skillId === 'bl_nara_1') {
        // Теневой Захват (Кагэманэ): чёрная лента скользит по земле вперёд
        const g = new THREE.Group();
        const segs = [];
        for (let i = 0; i < 10; i++) {
          const dist = 0.8 + i * 1.15;
          const sx = px + fx * dist, sz = pz + fz * dist;
          const sy = this.cb.getSurfaceHeight(sx, sz) + 0.06;
          const m = vBox(0.68, 0.06, 1.25, 0x110e18, sx, sy, sz, true, 0.92, 0, dir.rotY, 0);
          m.visible = false;
          g.add(m);
          segs.push({ m, sx, sy, sz, delay: i * 0.032, hitChecked: false });
        }
        const hitSet = new Set();
        addFX(g, 1.5, (fxObj) => {
          for (const sg of segs) {
            if (fxObj.age >= sg.delay) {
              sg.m.visible = true;
              if (!sg.hitChecked) {
                sg.hitChecked = true;
                this.hitArea(sg.sx, sg.sy, sg.sz, 1.4, skill, fx, fz, dummySystems, hitSet, {
                  knockback: 1.0, stun: 2.5, stunKind: 'shadow', statusNote: 'Теневой захват 2.5с!'
                });
              }
            }
          }
        });
      } else if (skillId === 'bl_nara_2') {
        // Теневое Удушение: чёрные воксельные руки поднимаются из-под цели!
        const tx = nearTarget ? nearTarget.x : (px + fx * 6.5);
        const tz = nearTarget ? nearTarget.z : (pz + fz * 6.5);
        const ty = this.cb.getSurfaceHeight(tx, tz);
        const g = new THREE.Group();
        g.position.set(tx, ty, tz);
        g.add(vBox(2.2, 0.06, 2.2, 0x110d1a, 0, 0.06, 0, true, 0.92));
        const armL = vBox(0.28, 2.3, 0.28, 0x181226, -0.65, 1.1, 0, true, 0.95, 0, 0, -0.25);
        const armR = vBox(0.28, 2.3, 0.28, 0x181226,  0.65, 1.1, 0, true, 0.95, 0, 0,  0.25);
        const ring = vBox(1.15, 0.22, 1.15, 0x7b56c4, 0, 1.75, 0, true, 0.85);
        g.add(armL, armR, ring);
        const hitSet = new Set();
        this.hitArea(tx, ty, tz, 2.5, skill, fx, fz, dummySystems, hitSet, {
          knockback: 2.5, stun: 1.8, stunKind: 'shadow', bonusIfStunned: true, statusNote: 'Теневое удушение!'
        });
        this.cb.shakeCam(0.20);
        addFX(g, 1.15, (fxObj) => {
          const k = Math.min(1, fxObj.age / 0.24);
          armL.position.x = -0.75 + k * 0.42;
          armR.position.x =  0.75 - k * 0.42;
          ring.scale.setScalar(1.3 - k * 0.45);
        });

      // -------------------- 9. КЛАН ЯМАНАКА --------------------
      } else if (skillId === 'bl_yamanaka_1') {
        // Ментальный Импульс: психо-луч + 3 кольца
        const g = new THREE.Group();
        g.position.set(px + fx * 1.1, py + 1.35, pz + fz * 1.1);
        g.rotation.y = dir.rotY;
        g.add(vBox(0.24, 0.24, 11.0, 0xe88ac8, 0, 0, 5.5, true, 0.85));
        g.add(vBox(0.12, 0.12, 11.0, 0xffffff, 0, 0, 5.5, true, 0.95));
        for (let i = 1; i <= 3; i++) {
          g.add(vBox(0.95, 0.95, 0.12, 0xd868b8, 0, 0, i * 3.0, true, 0.72, 0, 0, i * 0.5));
        }
        const hitSet = new Set();
        for (let d = 1.5; d <= 12.0; d += 1.8) {
          this.hitArea(px + fx * d, py, pz + fz * d, 1.5, skill, fx, fz, dummySystems, hitSet, {
            knockback: 3.5, stun: 1.8, stunKind: 'mind', statusNote: 'Дезориентация 1.8с!'
          });
        }
        addFX(g, 0.42, (fxObj) => {
          const s = 1 - fxObj.age / fxObj.maxLife;
          g.scale.set(s, s, 1);
        });
      } else if (skillId === 'bl_yamanaka_2') {
        // Психо-Волна Цветов
        this.cb.spawnRing(px, py + 0.16, pz, 0xe38ec0, 0.6, 5.4, 0.52);
        this.cb.spawnRing(px, py + 1.05, pz, 0xb85ca8, 0.5, 4.8, 0.46);
        this.emitBurst(px, py + 1.2, pz, 0xf7b2d9, 18, 6.5, 0.24, 0.55, 2);
        const hitSet = new Set();
        this.hitArea(px, py, pz, 5.2, skill, fx, fz, dummySystems, hitSet, {
          radial: true, knockback: 10.0, stun: 1.5, stunKind: 'mind', statusNote: 'Психо-волна 1.5с!'
        });
        this.cb.shakeCam(0.20);

      // -------------------- 10. КЛАН САРУТОБИ --------------------
      } else if (skillId === 'bl_sarutobi_1') {
        // Пепельное Облако: серое облако -> через 0.45с детонация огнём!
        const cx = px + fx * 4.5, cz = pz + fz * 4.5;
        const cy = this.cb.getSurfaceHeight(cx, cz) + 1.2;
        const g = new THREE.Group();
        g.position.set(cx, cy, cz);
        const puffs = [];
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          const pf = vBox(1.5, 1.2, 1.5, 0x5c5856, Math.cos(a) * 1.4, (i % 2) * 0.4, Math.sin(a) * 1.4, true, 0.72);
          g.add(pf);
          puffs.push(pf);
        }
        let exploded = false;
        const hitSet = new Set();
        addFX(g, 0.85, (fxObj, dt) => {
          g.rotation.y += dt * 1.6;
          if (!exploded && fxObj.age >= 0.42) {
            exploded = true;
            this.scene.remove(g);
            fxObj.group = null;
            this.cb.spawnRing(cx, cy - 0.9, cz, 0xff5a22, 0.7, 5.2, 0.44);
            this.emitBurst(cx, cy, cz, 0xff6e24, 20, 8.0, 0.36, 0.50, 4);
            this.cb.shakeCam(0.32);
            if (this.cb.sfx && this.cb.sfx.playSkillCast) this.cb.sfx.playSkillCast('Огонь', 2);
            this.hitArea(cx, cy - 1.0, cz, 4.6, skill, fx, fz, dummySystems, hitSet, {
              radial: true, knockback: 13.5, burn: 3.0, statusNote: 'Взрыв пепла!'
            });
          }
        });
      } else if (skillId === 'bl_sarutobi_2') {
        // Алмазный Посох Энмы: гигантский чёрно-золотой посох бьёт сверху вниз!
        const g = new THREE.Group();
        g.position.set(px + fx * 1.0, py + 1.4, pz + fz * 1.0);
        g.rotation.y = dir.rotY;
        const pivot = new THREE.Group();
        pivot.add(vBox(0.56, 0.56, 7.4, 0x222026, 0, 0, 3.7));
        pivot.add(vBox(0.68, 0.68, 0.75, 0xe8c058, 0, 0, 0.6));
        pivot.add(vBox(0.68, 0.68, 0.95, 0xe8c058, 0, 0, 7.1));
        pivot.rotation.x = -1.25;
        g.add(pivot);
        let slammed = false;
        const hitSet = new Set();
        addFX(g, 0.78, (fxObj) => {
          const k = Math.min(1, fxObj.age / 0.20);
          pivot.rotation.x = -1.25 + k * 1.38;
          if (!slammed && k >= 0.95) {
            slammed = true;
            this.cb.shakeCam(0.34);
            for (let d = 2.0; d <= 8.4; d += 1.6) {
              this.emitBurst(px + fx * d, py + 0.3, pz + fz * d, 0x948068, 4, 5.5, 0.28, 0.42, 9);
              this.hitArea(px + fx * d, py, pz + fz * d, 2.0, skill, fx, fz, dummySystems, hitSet, {
                knockback: 14.5, stun: 1.2, statusNote: 'Удар Энмы!'
              });
            }
          }
        });

      // -------------------- 11. КЛАН ХЬЮГА --------------------
      } else if (skillId === 'bl_hyuga_1') {
        // Воздушная Ладонь: быстрая плоская волна-ладонь чакры
        const g = new THREE.Group();
        g.position.set(px + fx * 1.3, py + 1.25, pz + fz * 1.3);
        g.rotation.y = dir.rotY;
        g.add(vBox(1.85, 1.45, 0.24, 0xc8ecff, 0, 0, 0, true, 0.78));
        g.add(vBox(1.25, 0.95, 0.34, 0xffffff, 0, 0, 0.08, true, 0.92));
        const hitSet = new Set();
        addFX(g, 0.78, (fxObj, dt) => {
          g.position.x += fx * 27 * dt;
          g.position.z += fz * 27 * dt;
          const sc = 1 + fxObj.age * 1.2;
          g.scale.set(sc, sc, 1);
          if (this.hitArea(g.position.x, g.position.y - 1.0, g.position.z, 1.75 * sc * 0.7, skill, fx, fz, dummySystems, hitSet, {
            knockback: 15.5, statusNote: 'Воздушная ладонь!'
          }) > 0) {
            this.emitBurst(g.position.x, g.position.y, g.position.z, 0xbce8ff, 10, 6.0, 0.22, 0.36);
            this.cb.shakeCam(0.20);
            fxObj.life = 0;
          }
        });
      } else if (skillId === 'bl_hyuga_2') {
        // Небесное Вращение (Кайтэн): 3D воксельный купол вращающейся чакры!
        const g = new THREE.Group();
        for (let tier = 0; tier < 3; tier++) {
          const rad = 2.6 - tier * 0.52;
          const y = 0.55 + tier * 0.82;
          const segs = 8 - tier * 2;
          for (let i = 0; i < segs; i++) {
            const a = (i / segs) * Math.PI * 2 + tier * 0.4;
            g.add(vBox(1.15, 0.72, 0.28, i % 2 === 0 ? 0x8cd4ff : 0xeef9ff,
              Math.cos(a) * rad, y, Math.sin(a) * rad, true, 0.72, 0, -a + Math.PI / 2, 0.28));
          }
        }
        g.add(vBox(1.4, 0.35, 1.4, 0xd8f4ff, 0, 2.75, 0, true, 0.72));
        this.cb.spawnRing(px, py + 0.12, pz, 0x8cd4ff, 0.7, 4.4, 0.65);
        this.cb.shakeCam(0.26);
        const hitSet = new Set();
        addFX(g, 0.85, (fxObj, dt) => {
          g.position.set(player.pos.x, player.pos.y, player.pos.z);
          g.rotation.y += dt * 16;
          this.hitArea(player.pos.x, player.pos.y, player.pos.z, 3.6, skill, fx, fz, dummySystems, hitSet, {
            radial: true, knockback: 16.5, statusNote: 'Кайтэн!'
          });
        });

      // -------------------- 12. КЛАН УЗУМАКИ --------------------
      } else if (skillId === 'bl_uzumaki_1') {
        // Спиральный Выброс Чакры (+18 HP)
        const g = new THREE.Group();
        g.position.set(px + fx * 1.3, py + 1.25, pz + fz * 1.3);
        g.rotation.y = dir.rotY;
        g.add(vBox(1.1, 1.1, 1.1, 0xff5a4a, 0, 0, 0, true, 0.82));
        g.add(vBox(1.6, 0.28, 1.6, 0xffd278, 0, 0, 0, true, 0.86));
        g.add(vBox(0.28, 1.6, 1.6, 0xffd278, 0, 0, 0, true, 0.86));
        this.cb.onRestore(18, 0);
        const hitSet = new Set();
        addFX(g, 1.0, (fxObj, dt) => {
          g.position.x += fx * 20 * dt;
          g.position.z += fz * 20 * dt;
          g.rotation.z += dt * 14;
          g.rotation.x += dt * 6;
          if (this.hitArea(g.position.x, g.position.y - 1.0, g.position.z, 1.85, skill, fx, fz, dummySystems, hitSet, {
            knockback: 12.5, statusNote: '+18 HP!'
          }) > 0) {
            this.emitBurst(g.position.x, g.position.y, g.position.z, 0xff7054, 12, 6, 0.26, 0.42);
            fxObj.life = 0;
          }
        });
      } else if (skillId === 'bl_uzumaki_2') {
        // 4 Золотые Адамантовые Цепи из-за спины!
        const tx = nearTarget ? nearTarget.x : (px + fx * 7.0);
        const tz = nearTarget ? nearTarget.z : (pz + fz * 7.0);
        const ty = this.cb.getSurfaceHeight(tx, tz) + 1.2;
        const g = new THREE.Group();
        const dist = Math.max(2.5, Math.hypot(tx - px, tz - pz));
        const ang = Math.atan2(tx - px, tz - pz);
        g.position.set(px, py + 1.25, pz);
        g.rotation.y = ang;

        const offsets = [[-0.55, 0.35], [0.55, 0.35], [-0.45, -0.25], [0.45, -0.25]];
        const links = [];
        for (const [ox, oy] of offsets) {
          for (let i = 0; i < 8; i++) {
            const m = vBox(0.18, 0.14, 0.65, i % 2 === 0 ? 0xf7cf56 : 0xfff0a8,
              ox * (1 - i / 9), oy * (1 - i / 9), (i + 0.5) * (dist / 8), true, 0.94, 0, 0, (i % 2) * 1.57);
            g.add(m);
            links.push({ m, ratio: i / 8 });
          }
        }
        const hitSet = new Set();
        this.hitArea(tx, ty - 1.1, tz, 2.6, skill, fx, fz, dummySystems, hitSet, {
          knockback: 2.0, stun: 2.4, stunKind: 'chains', restoreCp: 25, statusNote: 'Цепи 2.4с • +25 CP!'
        });
        this.cb.shakeCam(0.24);
        addFX(g, 1.35, (fxObj) => {
          const ext = Math.min(1, fxObj.age / 0.18);
          for (const lk of links) lk.m.visible = lk.ratio <= ext;
        });

      // -------------------- 13. КЛАН УЧИХА --------------------
      } else if (skillId === 'bl_uchiha_1') {
        // 3 крупных вращающихся воксельных сюрикена с огненными нитями
        const offs = [-0.24, 0, 0.24];
        offs.forEach(offA => {
          const ang = dir.rotY + offA;
          const dx = Math.sin(ang), dz = Math.cos(ang);
          const g = new THREE.Group();
          g.position.set(px + dx * 1.2, py + 1.3, pz + dz * 1.2);
          g.add(vBox(0.92, 0.08, 0.22, 0xd8e0e8, 0, 0, 0));
          g.add(vBox(0.22, 0.08, 0.92, 0xd8e0e8, 0, 0, 0));
          g.add(vBox(0.26, 0.12, 0.26, 0xd93028, 0, 0, 0, true, 0.95));
          const hitSet = new Set();
          addFX(g, 0.85, (fxObj, dt) => {
            g.position.x += dx * 28 * dt;
            g.position.z += dz * 28 * dt;
            g.rotation.y += dt * 22;
            if (Math.random() < 0.5) {
              this.emitParticle(g.position.x, g.position.y, g.position.z, 0xff5428, 0, 0.5, 0, 0.15, 0.22);
            }
            if (this.hitArea(g.position.x, g.position.y - 1.0, g.position.z, 1.25, skill, dx, dz, dummySystems, hitSet, {
              dmgScale: 0.62, knockback: 5.5, burn: 2.5, statusNote: 'Сюрикен + Огонь!'
            }) > 0) {
              this.emitBurst(g.position.x, g.position.y, g.position.z, 0xff6e38, 7, 5, 0.18, 0.30);
              fxObj.life = 0;
            }
          });
        });
      } else if (skillId === 'bl_uchiha_2') {
        // Ворон Гендзюцу: 10 чёрных воксельных воронов с алыми глазами кружат вокруг цели!
        const tx = nearTarget ? nearTarget.x : (px + fx * 6.5);
        const tz = nearTarget ? nearTarget.z : (pz + fz * 6.5);
        const ty = this.cb.getSurfaceHeight(tx, tz);
        const g = new THREE.Group();
        g.position.set(tx, ty + 1.4, tz);
        const crows = [];
        for (let i = 0; i < 10; i++) {
          const cg = new THREE.Group();
          cg.add(vBox(0.24, 0.20, 0.42, 0x15151c, 0, 0, 0));
          cg.add(vBox(0.75, 0.06, 0.22, 0x1e1e28, 0, 0.05, 0));
          cg.add(vBox(0.14, 0.08, 0.08, 0xff2222, 0, 0.04, 0.22, true, 1));
          g.add(cg);
          crows.push({ cg, ang: (i / 10) * Math.PI * 2, h: (i % 3 - 1) * 0.55, r: 1.15 + (i % 2) * 0.55 });
        }
        this.cb.spawnRing(tx, ty + 0.10, tz, 0xd62424, 0.6, 3.4, 0.65);
        const hitSet = new Set();
        this.hitArea(tx, ty, tz, 3.0, skill, fx, fz, dummySystems, hitSet, {
          knockback: 2.0, stun: 2.6, stunKind: 'genjutsu', statusNote: 'Гендзюцу 2.6с!'
        });
        this.cb.shakeCam(0.22);
        addFX(g, 1.55, (fxObj, dt) => {
          crows.forEach(c => {
            c.ang += dt * 7.5;
            c.cg.position.set(Math.cos(c.ang) * c.r, c.h + Math.sin(c.ang * 2) * 0.25, Math.sin(c.ang) * c.r);
            c.cg.rotation.y = -c.ang;
          });
        });

      // -------------------- 14. КЛАН АКИМИЧИ --------------------
      } else if (skillId === 'bl_akimichi_1') {
        // Гигантский Кулак (Бубун Байка): огромный 3D воксельный кулак!
        const g = new THREE.Group();
        g.position.set(px + fx * 1.4, py + 1.35, pz + fz * 1.4);
        g.rotation.y = dir.rotY;
        // Ладонь, перчатка и 4 согнутых пальца
        g.add(vBox(1.55, 1.35, 1.65, 0xecd0b7, 0, 0, 0.8));
        g.add(vBox(1.62, 0.55, 1.10, 0x22262e, 0, 0.45, 0.55));
        g.add(vBox(1.30, 0.95, 1.30, 0xede7da, 0, 0, -0.55)); // бинтованное предплечье
        g.add(vBox(1.70, 1.50, 1.80, 0xe87ac4, 0, 0, 0.8, true, 0.28)); // аура чакры Акимичи
        const hitSet = new Set();
        this.cb.shakeCam(0.26);
        addFX(g, 0.44, (fxObj, dt) => {
          const k = Math.sin((fxObj.age / fxObj.maxLife) * Math.PI);
          g.position.set(player.pos.x + fx * (1.2 + k * 2.8), player.pos.y + 1.35, player.pos.z + fz * (1.2 + k * 2.8));
          g.scale.setScalar(0.75 + k * 0.45);
          if (this.hitArea(g.position.x, player.pos.y, g.position.z, 2.35, skill, fx, fz, dummySystems, hitSet, {
            knockback: 18.0, statusNote: 'Гигантский Кулак!'
          }) > 0) {
            this.emitBurst(g.position.x, g.position.y, g.position.z, 0xf2a6d8, 12, 7.5, 0.30, 0.44, 6);
            this.cb.shakeCam(0.35);
          }
        });
      } else if (skillId === 'bl_akimichi_2') {
        // Человек-Валун (Никудан Сэнся): гигантское вращающееся шипастое колесо!
        const g = new THREE.Group();
        g.rotation.y = dir.rotY;
        const wheel = new THREE.Group();
        wheel.add(vBox(1.85, 2.25, 2.25, 0x3b2c26, 0, 0, 0));
        wheel.add(vBox(1.98, 2.35, 0.55, 0xd45aa8, 0, 0, 0, true, 0.82));
        wheel.add(vBox(1.98, 0.55, 2.35, 0xd45aa8, 0, 0, 0, true, 0.82));
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          wheel.add(vBox(0.95, 0.42, 0.42, 0xe8d8c4, 0, Math.sin(a) * 1.32, Math.cos(a) * 1.32, false, 1, a, 0, 0));
        }
        g.add(wheel);
        const hitSet = new Set();
        this.cb.shakeCam(0.28);
        addFX(g, 0.76, (fxObj, dt) => {
          player.velX = fx * 21;
          player.velZ = fz * 21;
          g.position.set(player.pos.x, player.pos.y + 1.15, player.pos.z);
          wheel.rotation.x += dt * 16;
          if (Math.random() < 0.85) {
            this.emitParticle(player.pos.x, player.pos.y + 0.25, player.pos.z, 0xd8c8a8, -fx * 5, 2.2, -fz * 5, 0.34, 0.38, 7);
          }
          this.hitArea(player.pos.x, player.pos.y, player.pos.z, 2.6, skill, fx, fz, dummySystems, hitSet, {
            knockback: 17.5, stun: 1.0, statusNote: 'Человек-Валун!'
          });
        });
      }

      return true;
    }

    // ==================== ОБНОВЛЕНИЕ ВСЕХ АКТИВНЫХ СКИЛЛОВ, СТАТУСОВ И ЧАСТИЦ ====================
    update(dt, player, dummySystems) {
      // 1. Активные 3D-конструкции техник
      for (let i = this.activeFX.length - 1; i >= 0; i--) {
        const fx = this.activeFX[i];
        fx.age += dt;
        fx.life -= dt;
        if (fx.onUpdate) fx.onUpdate(fx, dt);
        if (fx.life <= 0) {
          if (fx.group) this.scene.remove(fx.group);
          if (fx.onEnd) fx.onEnd(fx);
          this.activeFX.splice(i, 1);
        }
      }

      // 2. Статусы на манекенах (Стан, Поджог, Кровоток)
      for (const [dummy, st] of this.dummyStatuses.entries()) {
        let alive = false;
        if (st.stun > 0) {
          st.stun -= dt;
          alive = true;
          if (st.visual) {
            st.visual.rotation.y += dt * 2.8;
            if (st.kind === 'lightning') {
              st.visual.position.x = dummy.x + (Math.random() - 0.5) * 0.14;
              st.visual.position.z = dummy.z + (Math.random() - 0.5) * 0.14;
            }
          }
          if (st.stun <= 0 && st.visual) {
            this.scene.remove(st.visual);
            st.visual = null;
          }
        }
        if (st.burn > 0 || st.bleed > 0) {
          alive = true;
          st.tickAcc += dt;
          if (st.burn > 0) {
            st.burn -= dt;
            if (Math.random() < 0.35) {
              this.emitParticle(dummy.x, dummy.y + 1.1, dummy.z, Math.random() > 0.4 ? 0xff6e24 : 0xffe484,
                (Math.random() - 0.5) * 1.4, 2.2, (Math.random() - 0.5) * 1.4, 0.22, 0.32);
            }
          }
          if (st.bleed > 0) {
            st.bleed -= dt;
            if (Math.random() < 0.28) {
              this.emitParticle(dummy.x, dummy.y + 1.2, dummy.z, 0xc92626,
                (Math.random() - 0.5) * 2.0, 0.8, (Math.random() - 0.5) * 2.0, 0.16, 0.30, 7);
            }
          }
          if (st.tickAcc >= 0.75) {
            st.tickAcc = 0;
            dummy.flash = 0.65;
          }
        }
        if (!alive) {
          if (st.visual) this.scene.remove(st.visual);
          this.dummyStatuses.delete(dummy);
        }
      }

      // 3. Пул воксельных частиц
      for (let i = 0; i < this.particles.length; i++) {
        const p = this.particles[i];
        if (!p.active) continue;
        p.life -= dt;
        if (p.life <= 0) {
          p.active = false;
          p.mesh.visible = false;
        } else {
          const k = 1 - (p.life / p.maxLife);
          p.vy -= p.grav * dt;
          p.mesh.position.x += p.vx * dt;
          p.mesh.position.y += p.vy * dt;
          p.mesh.position.z += p.vz * dt;
          p.mesh.rotation.x += p.spin * dt;
          p.mesh.rotation.y += p.spin * 0.7 * dt;
          p.mesh.scale.setScalar(p.s0 + (p.s1 - p.s0) * k);
          p.mat.opacity = (1 - k) * 0.90;
        }
      }
    }

    clear() {
      for (const fx of this.activeFX) {
        if (fx.group) this.scene.remove(fx.group);
      }
      this.activeFX.length = 0;
      for (const st of this.dummyStatuses.values()) {
        if (st.visual) this.scene.remove(st.visual);
      }
      this.dummyStatuses.clear();
      for (const p of this.particles) {
        p.active = false;
        p.mesh.visible = false;
      }
    }
  }

  window.SKILLS = {
    SKILLS_DATA,
    getSkillById,
    getSkillsForOwner,
    SkillEngine
  };
})();
