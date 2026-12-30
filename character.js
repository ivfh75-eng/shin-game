(() => {
  'use strict';

  const OPTIONS = {
    hairStyles: ['Шипы', 'Длинные', 'Хвост', 'Ёжик', 'Каре', 'На бок', 'Странник'],
    hairColors: [0x1f2129, 0x3b2c26, 0x5c3e30, 0xc89e4c, 0x9e3a32, 0xd8dde6, 0x314563, 0x45594c],
    eyeStyles: ['Обычные', 'Острые', 'Спокойные', 'Выразит.', 'Звериные', 'Прищур'],
    eyeColors: [0x222938, 0x2d64b8, 0xa82a2a, 0x29784a, 0xc78328, 0x6f3da8, 0xbdd1e6, 0x247874],
    mouthStyles: ['Спокойный', 'Улыбка', 'Ухмылка', 'Серьёзный', 'Маска', 'Боевой'],
    markStyles: ['Нет', 'Шрам', 'Полосы', 'Клыки', 'Ромб', 'Наглазник'],
    skinColors: [0xf5dec9, 0xecd0b7, 0xdcb391, 0xc28f6b, 0x8f6246],
    headbandStyles: ['На лбу', 'На шее', 'Отступник', 'Нет'],
    outfitStyles: ['Жилет', 'Кимоно', 'Плащ', 'Броня', 'Туника', 'АНБУ'],
    outfitColors: [0x2b3847, 0x354d3c, 0x5c2b29, 0x3d384f, 0x574c40, 0xd8d2c6, 0x23252c, 0x294b57],
    accessories: ['Нет', 'Шарф', 'Свиток', 'Шляпа каса', 'Маска лисы'],
    accentColors: [0x992b27, 0x274f7d, 0x326340, 0xb08035, 0x5c3b73, 0x2d3038, 0xc4beb2]
  };

  const DEFAULT_APPEARANCE = {
    hairStyle: 0,
    hairColor: 0x1f2129,
    eyeStyle: 1,
    eyeColor: 0x222938,
    mouthStyle: 0,
    markStyle: 0,
    skinColor: 0xecd0b7,
    headbandStyle: 0,
    outfitStyle: 0,
    outfitColor: 0x2b3847,
    accessory: 1,
    accentColor: 0x992b27
  };

  // ==================== ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ ====================
  function hexStr(num) {
    return '#' + (num & 0xffffff).toString(16).padStart(6, '0');
  }

  function shadeHex(hex, factor) {
    const c = new THREE.Color(hex);
    if (factor >= 1) c.lerp(new THREE.Color(0xffffff), Math.min(1, factor - 1));
    else c.multiplyScalar(Math.max(0, factor));
    return '#' + c.getHexString();
  }

  function makePixelTex(w, h, drawFn) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    drawFn(ctx, w, h);
    const tex = new THREE.CanvasTexture(c);
    tex.magFilter = THREE.NearestFilter;
    tex.minFilter = THREE.LinearFilter;
    tex.generateMipmaps = false;
    return tex;
  }

  function applyVoxelShading(ctx, w, h, strength = 0.16) {
    const vGrad = ctx.createLinearGradient(0, 0, 0, h);
    vGrad.addColorStop(0.0, `rgba(255, 250, 238, ${strength * 0.65})`);
    vGrad.addColorStop(0.45, 'rgba(255, 255, 255, 0)');
    vGrad.addColorStop(1.0, `rgba(16, 11, 8, ${strength})`);
    ctx.fillStyle = vGrad;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = `rgba(16, 11, 8, ${strength * 0.45})`;
    ctx.fillRect(0, 0, 2, h);
    ctx.fillRect(w - 2, 0, 2, h);
  }

  // ==================== ОБЩИЕ ПИКСЕЛЬНЫЕ ТЕКСТУРЫ ====================
  let SHARED_TEX = null;
  function getSharedTextures() {
    if (SHARED_TEX) return SHARED_TEX;

    const skin = makePixelTex(32, 32, (ctx, w, h) => {
      ctx.fillStyle = '#f5f5f5';
      ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 2) {
        for (let x = 0; x < w; x += 2) {
          const v = 240 + (((x * 5 + y * 11) % 4) * 3);
          ctx.fillStyle = `rgb(${v},${v},${v})`;
          ctx.fillRect(x, y, 2, 2);
        }
      }
      applyVoxelShading(ctx, w, h, 0.11);
    });

    const neckSkin = makePixelTex(32, 32, (ctx, w, h) => {
      ctx.fillStyle = '#f0f0f0';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(54, 28, 16, 0.24)';
      ctx.fillRect(0, 0, w, 9);
      ctx.fillStyle = 'rgba(64, 34, 20, 0.16)';
      ctx.fillRect(8, 10, 2, 18);
      ctx.fillRect(22, 10, 2, 18);
      ctx.fillRect(14, 22, 4, 6);
    });

    const hair = makePixelTex(64, 64, (ctx, w, h) => {
      ctx.fillStyle = '#dedede';
      ctx.fillRect(0, 0, w, h);
      for (let x = 0; x < w; x += 2) {
        const mod = x % 8;
        const v = mod === 0 ? 194 : (mod === 4 ? 244 : (mod === 2 ? 226 : 212));
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect(x, 0, 2, h);
      }
      for (let x = 0; x < w; x += 4) {
        const off = Math.round(Math.sin(x * 0.24) * 3);
        ctx.fillStyle = 'rgba(255, 252, 245, 0.24)';
        ctx.fillRect(x, 12 + off, 4, 6);
      }
      applyVoxelShading(ctx, w, h, 0.18);
    });

    const cloth = makePixelTex(64, 64, (ctx, w, h) => {
      ctx.fillStyle = '#e5e5e5';
      ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 2) {
        for (let x = 0; x < w; x += 2) {
          const twill = ((x + y) % 6 === 0) ? 236 : (((x + y) % 6 === 2) ? 226 : 216);
          ctx.fillStyle = `rgb(${twill},${twill},${twill})`;
          ctx.fillRect(x, y, 2, 2);
        }
      }
      ctx.fillStyle = 'rgba(0,0,0,0.09)';
      ctx.fillRect(0, h - 5, w, 2);
      applyVoxelShading(ctx, w, h, 0.15);
    });

    const metal = makePixelTex(32, 32, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0.0, '#b9c4d1');
      g.addColorStop(0.35, '#f2f7fc');
      g.addColorStop(0.60, '#cbd5e1');
      g.addColorStop(1.0, '#8e9bab');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.fillRect(4, 3, 4, h - 6);
      ctx.fillStyle = 'rgba(20,26,38,0.28)';
      ctx.fillRect(0, 0, w, 2);
      ctx.fillRect(0, h - 2, w, 2);
    });

    const straw = makePixelTex(64, 64, (ctx, w, h) => {
      ctx.fillStyle = '#d4b26c';
      ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 4) {
        ctx.fillStyle = y % 8 === 0 ? '#c39c52' : '#e2c480';
        ctx.fillRect(0, y, w, 3);
        ctx.fillStyle = 'rgba(72, 46, 16, 0.22)';
        ctx.fillRect(0, y + 3, w, 1);
      }
      for (let x = 0; x < w; x += 8) {
        ctx.fillStyle = 'rgba(80, 52, 18, 0.16)';
        ctx.fillRect(x, 0, 2, h);
      }
      applyVoxelShading(ctx, w, h, 0.15);
    });

    const wood = makePixelTex(32, 32, (ctx, w, h) => {
      ctx.fillStyle = '#9c7148';
      ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 4) {
        ctx.fillStyle = y % 8 === 0 ? '#8a603b' : '#ad8257';
        ctx.fillRect(0, y, w, 3);
      }
      applyVoxelShading(ctx, w, h, 0.16);
    });

    const auraRing = makePixelTex(64, 64, (ctx, w, h) => {
      const g = ctx.createRadialGradient(w / 2, h / 2, 3, w / 2, h / 2, w / 2);
      g.addColorStop(0.0, 'rgba(255, 255, 255, 0.96)');
      g.addColorStop(0.42, 'rgba(235, 235, 235, 0.72)');
      g.addColorStop(0.78, 'rgba(200, 200, 200, 0.28)');
      g.addColorStop(1.0, 'rgba(200, 200, 200, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.90)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, w * 0.34, 0, Math.PI * 2);
      ctx.stroke();
    });

    const auraFlame = makePixelTex(32, 64, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, h, 0, 0);
      g.addColorStop(0.0, 'rgba(255, 255, 255, 0.0)');
      g.addColorStop(0.18, 'rgba(255, 255, 255, 0.85)');
      g.addColorStop(0.55, 'rgba(255, 255, 255, 0.50)');
      g.addColorStop(1.0, 'rgba(255, 255, 255, 0.0)');
      ctx.fillStyle = g;
      ctx.fillRect(6, 4, 20, h - 8);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.58)';
      ctx.fillRect(12, 14, 8, h - 22);
    });

    SHARED_TEX = { skin, neckSkin, hair, cloth, metal, straw, wood, auraRing, auraFlame };
    return SHARED_TEX;
  }

  // ==================== ЛИЦО 128x128 ====================
  function makeFaceTexture(app) {
    return makePixelTex(128, 128, (ctx) => {
      const skin = hexStr(app.skinColor);
      const skinShadow = shadeHex(app.skinColor, 0.85);
      const eyeCol = hexStr(app.eyeColor);
      const eyeLight = shadeHex(app.eyeColor, 1.44);
      const eyeDark = shadeHex(app.eyeColor, 0.48);
      const hairCol = hexStr(app.hairColor);
      const accentCol = hexStr(app.accentColor);

      ctx.fillStyle = skin;
      ctx.fillRect(0, 0, 128, 128);

      const topSh = ctx.createLinearGradient(0, 0, 0, 40);
      topSh.addColorStop(0, 'rgba(54, 26, 14, 0.17)');
      topSh.addColorStop(1, 'rgba(54, 26, 14, 0)');
      ctx.fillStyle = topSh;
      ctx.fillRect(0, 0, 128, 40);

      ctx.fillStyle = 'rgba(64, 34, 20, 0.08)';
      ctx.fillRect(0, 120, 128, 8);
      ctx.fillRect(0, 0, 4, 128);
      ctx.fillRect(124, 0, 4, 128);

      ctx.fillStyle = 'rgba(220, 110, 100, 0.14)';
      ctx.fillRect(16, 86, 18, 6);
      ctx.fillRect(94, 86, 18, 6);

      const drawEye = (side) => {
        const cx = side < 0 ? 37 : 91;
        const st = app.eyeStyle;

        ctx.fillStyle = hairCol;
        if (st === 1 || st === 4) {
          for (let i = 0; i < 24; i += 2) {
            const x = side < 0 ? (cx - 12 + i) : (cx + 10 - i);
            ctx.fillRect(x, 48 + Math.floor(i * 0.20), 3, 4);
          }
        } else if (st === 2 || st === 5) {
          ctx.fillRect(cx - 12, 53, 24, 3);
        } else if (st === 3) {
          ctx.fillRect(cx - 12, 46, 24, 4);
        } else {
          ctx.fillRect(cx - 12, 49, 24, 4);
        }

        let ey = 61, eh = 19, ew = 25;
        if (st === 1) { ey = 63; eh = 15; ew = 26; }
        else if (st === 2) { ey = 66; eh = 12; ew = 24; }
        else if (st === 3) { ey = 59; eh = 22; ew = 26; }
        else if (st === 4) { ey = 62; eh = 17; ew = 26; }
        else if (st === 5) { ey = 67; eh = 10; ew = 26; }

        const ex = Math.floor(cx - ew / 2);
        ctx.fillStyle = '#fcfcfe';
        ctx.fillRect(ex, ey, ew, eh);
        ctx.fillStyle = 'rgba(30, 44, 76, 0.16)';
        ctx.fillRect(ex, ey, ew, 4);

        const iw = st === 3 ? 16 : 14;
        const ih = Math.max(8, eh - 1);
        const ix = Math.floor(cx - iw / 2 + (side < 0 ? 2 : -2));

        ctx.fillStyle = eyeDark;
        ctx.fillRect(ix, ey + 1, iw, ih);
        ctx.fillStyle = eyeCol;
        ctx.fillRect(ix + 1, ey + 4, iw - 2, Math.max(4, ih - 4));
        ctx.fillStyle = eyeLight;
        ctx.fillRect(ix + 2, ey + ih - 3, iw - 4, 2);

        ctx.fillStyle = '#0d0f16';
        if (st === 4) {
          ctx.fillRect(ix + Math.floor(iw / 2) - 1, ey + 2, 3, ih - 2);
        } else {
          const pw = Math.max(4, iw - 8);
          const ph = Math.max(4, ih - 7);
          ctx.fillRect(ix + Math.floor((iw - pw) / 2), ey + Math.floor((ih - ph) / 2) + 1, pw, ph);
        }

        ctx.fillStyle = '#ffffff';
        ctx.fillRect(ix + 2, ey + 3, 4, 4);
        if (eh >= 15) ctx.fillRect(ix + iw - 4, ey + ih - 4, 2, 2);

        ctx.fillStyle = '#161318';
        ctx.fillRect(ex - 2, ey - 2, ew + 4, 4);
        if (st === 1 || st === 4 || st === 5) {
          ctx.fillRect(side < 0 ? ex - 4 : ex + ew + 1, ey - 4, 3, 3);
        }
        ctx.fillStyle = skinShadow;
        ctx.fillRect(ex + 2, ey - 6, ew - 4, 2);
        ctx.fillStyle = 'rgba(32, 24, 28, 0.35)';
        ctx.fillRect(ex + 3, ey + eh, ew - 6, 2);
      };

      drawEye(-1);
      drawEye(1);

      const mk = app.markStyle;
      if (mk === 1) {
        ctx.fillStyle = '#8c4444';
        for (let i = 0; i < 48; i += 2) ctx.fillRect(28 + Math.floor(i * 0.35), 42 + i, 3, 3);
        ctx.fillStyle = 'rgba(255, 228, 218, 0.45)';
        for (let i = 0; i < 44; i += 2) ctx.fillRect(31 + Math.floor(i * 0.35), 42 + i, 2, 2);
      } else if (mk === 2) {
        ctx.fillStyle = 'rgba(84, 42, 26, 0.52)';
        for (const row of [84, 91, 98]) {
          ctx.fillRect(10, row, 17, 2);
          ctx.fillRect(101, row, 17, 2);
        }
      } else if (mk === 3) {
        ctx.fillStyle = '#a32c26';
        ctx.beginPath(); ctx.moveTo(12, 80); ctx.lineTo(29, 88); ctx.lineTo(14, 97); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(116, 80); ctx.lineTo(99, 88); ctx.lineTo(114, 97); ctx.closePath(); ctx.fill();
      } else if (mk === 4) {
        ctx.fillStyle = '#533580';
        ctx.beginPath();
        ctx.moveTo(64, 38); ctx.lineTo(70, 46); ctx.lineTo(64, 54); ctx.lineTo(58, 46);
        ctx.closePath(); ctx.fill();
      } else if (mk === 5) {
        ctx.fillStyle = '#1f2229';
        ctx.fillRect(20, 58, 35, 24);
        ctx.fillRect(0, 60, 22, 6);
        ctx.fillRect(54, 53, 74, 5);
        ctx.fillStyle = accentCol;
        ctx.fillRect(20, 58, 35, 3);
      }

      ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
      ctx.fillRect(62, 82, 4, 7);
      ctx.fillStyle = 'rgba(95, 54, 36, 0.28)';
      ctx.fillRect(61, 90, 6, 2);

      const m = app.mouthStyle;
      if (m === 4) {
        ctx.fillStyle = '#20242d';
        ctx.fillRect(0, 86, 128, 42);
        ctx.fillStyle = accentCol;
        ctx.fillRect(0, 86, 128, 3);
        ctx.fillStyle = 'rgba(255,255,255,0.08)';
        ctx.fillRect(14, 97, 100, 3);
        ctx.fillRect(22, 110, 84, 3);
        ctx.fillStyle = 'rgba(0,0,0,0.24)';
        ctx.fillRect(10, 102, 108, 3);
      } else if (m === 0) {
        ctx.fillStyle = '#734237';
        ctx.fillRect(54, 105, 20, 3);
      } else if (m === 1) {
        ctx.fillStyle = '#734237';
        ctx.fillRect(52, 105, 24, 3);
        ctx.fillRect(48, 102, 5, 3);
        ctx.fillRect(75, 102, 5, 3);
      } else if (m === 2) {
        ctx.fillStyle = '#69382f';
        ctx.fillRect(51, 106, 18, 3);
        ctx.fillRect(68, 103, 9, 3);
        ctx.fillRect(75, 100, 5, 3);
      } else if (m === 3) {
        ctx.fillStyle = '#5e3129';
        ctx.fillRect(49, 106, 30, 3);
        ctx.fillRect(47, 108, 4, 2);
        ctx.fillRect(77, 108, 4, 2);
      } else {
        ctx.fillStyle = '#3d1c1b';
        ctx.fillRect(47, 101, 34, 11);
        ctx.fillStyle = '#f8f5ef';
        ctx.fillRect(50, 103, 28, 7);
        ctx.fillStyle = 'rgba(55, 25, 25, 0.30)';
        ctx.fillRect(57, 103, 2, 7);
        ctx.fillRect(64, 103, 2, 7);
        ctx.fillRect(71, 103, 2, 7);
      }
    });
  }

  // ==================== ТЕКСТУРЫ ОДЕЖДЫ ====================
  function drawFullTorsoCanvas(app, isFront) {
    const c = document.createElement('canvas');
    c.width = 64; c.height = 64;
    const ctx = c.getContext('2d');
    const s = 64;

    const base = hexStr(app.outfitColor);
    const light = shadeHex(app.outfitColor, 1.18);
    const dark = shadeHex(app.outfitColor, 0.66);
    const acc = hexStr(app.accentColor);
    const accDark = shadeHex(app.accentColor, 0.70);
    const st = app.outfitStyle;

    ctx.fillStyle = base;
    ctx.fillRect(0, 0, s, s);
    for (let y = 0; y < s; y += 2) {
      for (let x = 0; x < s; x += 2) {
        ctx.fillStyle = ((x + y) % 6 === 0) ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.045)';
        ctx.fillRect(x, y, 2, 2);
      }
    }

    if (st === 0) {
      ctx.fillStyle = light;
      ctx.fillRect(4, 3, s - 8, 46);
      ctx.fillStyle = dark;
      ctx.fillRect(4, 3, s - 8, 3);
      ctx.fillRect(4, 47, s - 8, 3);
      if (isFront) {
        ctx.fillStyle = dark;
        ctx.fillRect(30, 3, 4, 46);
        ctx.fillStyle = 'rgba(0,0,0,0.10)';
        ctx.fillRect(8, 21, 20, 2);
        ctx.fillRect(36, 21, 20, 2);
        for (const px of [9, 39]) {
          ctx.fillStyle = dark; ctx.fillRect(px, 26, 16, 17);
          ctx.fillStyle = base; ctx.fillRect(px + 2, 28, 12, 13);
          ctx.fillStyle = acc;  ctx.fillRect(px, 26, 16, 4);
          ctx.fillStyle = dark; ctx.fillRect(px + 2, 10, 12, 7);
        }
      } else {
        ctx.strokeStyle = acc;
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(32, 23, 11, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(32, 23, 5, 0, Math.PI * 1.5); ctx.stroke();
      }
    } else if (st === 1) {
      if (isFront) {
        ctx.fillStyle = '#252932';
        ctx.fillRect(22, 0, 20, 17);
        ctx.strokeStyle = '#f3ece0';
        ctx.lineWidth = 5.5;
        ctx.beginPath();
        ctx.moveTo(15, 0); ctx.lineTo(35, 36);
        ctx.moveTo(49, 0); ctx.lineTo(28, 36);
        ctx.stroke();
        ctx.strokeStyle = dark;
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(15, 0); ctx.lineTo(35, 36); ctx.stroke();
      } else {
        ctx.fillStyle = '#f3ece0';
        ctx.beginPath(); ctx.arc(32, 22, 10, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = acc;
        ctx.beginPath(); ctx.arc(32, 22, 5.5, 0, Math.PI * 2); ctx.fill();
      }
    } else if (st === 2) {
      if (isFront) {
        ctx.fillStyle = acc;
        ctx.fillRect(29, 0, 6, 51);
        ctx.fillStyle = '#e8c77a';
        for (const cy of [12, 24, 36]) ctx.fillRect(27, cy, 10, 3);
      } else {
        ctx.fillStyle = acc;
        ctx.fillRect(10, 41, 44, 4);
        ctx.fillStyle = '#e8c77a';
        ctx.fillRect(26, 15, 12, 12);
        ctx.fillStyle = acc;
        ctx.fillRect(29, 18, 6, 6);
      }
    } else if (st === 3) {
      for (let row = 5; row < 48; row += 10) {
        ctx.fillStyle = light; ctx.fillRect(5, row, s - 10, 8);
        ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(5, row, s - 10, 2);
        ctx.fillStyle = dark;  ctx.fillRect(5, row + 7, s - 10, 3);
        ctx.fillStyle = acc;
        for (let lx = 10; lx < s - 10; lx += 12) ctx.fillRect(lx, row + 2, 4, 6);
      }
    } else if (st === 4) {
      ctx.fillStyle = acc;
      ctx.fillRect(0, 0, s, 8);
      ctx.strokeStyle = '#3b2b20';
      ctx.lineWidth = 6.5;
      ctx.beginPath();
      ctx.moveTo(isFront ? 6 : 58, 0);
      ctx.lineTo(isFront ? 58 : 6, 51);
      ctx.stroke();
      if (isFront) {
        ctx.fillStyle = '#e4c272';
        ctx.fillRect(28, 22, 8, 8);
      }
    } else {
      ctx.fillStyle = '#20242c';
      ctx.fillRect(0, 0, s, s);
      ctx.fillStyle = '#d8dce3';
      ctx.fillRect(7, 5, s - 14, 38);
      ctx.fillStyle = '#9aa3b0';
      ctx.fillRect(7, 23, s - 14, 3);
      ctx.fillRect(7, 40, s - 14, 3);
      ctx.fillStyle = acc;
      ctx.fillRect(14, 0, 6, 12);
      ctx.fillRect(44, 0, 6, 12);
    }

    ctx.fillStyle = acc;
    ctx.fillRect(0, 51, s, 13);
    ctx.fillStyle = accDark;
    ctx.fillRect(0, 51, s, 2);
    ctx.fillRect(0, 62, s, 2);
    if (isFront) {
      ctx.fillStyle = '#e6c574';
      ctx.fillRect(27, 54, 10, 7);
      ctx.fillStyle = accDark;
      ctx.fillRect(29, 56, 6, 3);
    }
    applyVoxelShading(ctx, s, s, 0.14);
    return c;
  }

  function makeTorsoSplitTextures(app, isFront) {
    const full = drawFullTorsoCanvas(app, isFront);
    const chestTex = makePixelTex(64, 38, (ctx) => ctx.drawImage(full, 0, 0, 64, 38, 0, 0, 64, 38));
    const waistTex = makePixelTex(64, 28, (ctx) => ctx.drawImage(full, 0, 36, 64, 28, 0, 0, 64, 28));
    return { chestTex, waistTex };
  }

  function makeArmTexture(app, isUpper) {
    return makePixelTex(32, 32, (ctx, w, h) => {
      if (isUpper) {
        ctx.fillStyle = app.outfitStyle === 5 ? '#20242c' : hexStr(app.outfitColor);
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = 'rgba(255,255,255,0.10)';
        ctx.fillRect(4, 2, w - 8, 5);
        ctx.fillStyle = 'rgba(0,0,0,0.14)';
        ctx.fillRect(0, 12, w, 2);
        ctx.fillStyle = app.outfitStyle === 1 ? '#f2ebe0' : hexStr(app.accentColor);
        ctx.fillRect(0, h - 5, w, 5);
      } else {
        ctx.fillStyle = '#ede7da';
        ctx.fillRect(0, 0, w, h);
        for (let y = 0; y < h; y += 6) {
          ctx.fillStyle = '#f7f2e8';
          ctx.fillRect(0, y, w, 2);
          ctx.fillStyle = '#c4bba8';
          ctx.fillRect(0, y + 5, w, 1);
        }
        ctx.fillStyle = 'rgba(60, 48, 36, 0.14)';
        ctx.fillRect(14, 0, 3, h);
      }
      applyVoxelShading(ctx, w, h, 0.15);
    });
  }

  function makeHandTexture(app) {
    return makePixelTex(32, 32, (ctx, w, h) => {
      ctx.fillStyle = '#22262e';
      ctx.fillRect(0, 0, w, 18);
      ctx.fillStyle = '#dae2ec';
      ctx.fillRect(6, 4, 20, 9);
      ctx.fillStyle = 'rgba(20, 26, 36, 0.25)';
      ctx.fillRect(6, 12, 20, 2);
      ctx.fillStyle = hexStr(app.skinColor);
      ctx.fillRect(0, 18, w, 14);
      ctx.fillStyle = 'rgba(72, 38, 22, 0.24)';
      for (const fx of [8, 16, 24]) ctx.fillRect(fx, 21, 1, 11);
      applyVoxelShading(ctx, w, h, 0.12);
    });
  }

  function makeLegTexture(app, isUpper, hasHolster) {
    return makePixelTex(32, 32, (ctx, w, h) => {
      if (isUpper) {
        ctx.fillStyle = '#202630';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = 'rgba(255,255,255,0.05)';
        ctx.fillRect(6, 4, 20, 14);
        if (hasHolster) {
          ctx.fillStyle = '#ede7da';
          ctx.fillRect(0, 13, w, 7);
          ctx.fillStyle = '#3b2b20';
          ctx.fillRect(0, 15, w, 3);
        }
      } else {
        ctx.fillStyle = '#ede7da';
        ctx.fillRect(0, 0, w, 24);
        for (let y = 0; y < 24; y += 5) {
          ctx.fillStyle = '#f7f2e8';
          ctx.fillRect(0, y, w, 2);
          ctx.fillStyle = '#c4bba8';
          ctx.fillRect(0, y + 4, w, 1);
        }
        ctx.fillStyle = 'rgba(56, 44, 34, 0.15)';
        ctx.fillRect(10, 15, 2, 9);
        ctx.fillRect(20, 15, 2, 9);
        ctx.fillStyle = '#22262e';
        ctx.fillRect(0, 24, w, 8);
      }
      applyVoxelShading(ctx, w, h, 0.16);
    });
  }

  // ==================== 3D ВОКСЕЛЬНОЕ ОРУЖИЕ ====================
  function buildEquippedWeaponMeshes(weaponId, chest, rightWrist, leftWrist, sh, accentMat, metalMat, goldMat) {
    const lam = (col, map) => new THREE.MeshLambertMaterial({ color: col, map });
    const box = (w, h, d, mat, x, y, z, rx = 0, ry = 0, rz = 0) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z);
      m.rotation.set(rx, ry, rz);
      m.castShadow = true;
      return m;
    };

    const backGroup = new THREE.Group();
    const handR = new THREE.Group();
    const handL = new THREE.Group();
    handR.position.set(0, -0.06, 0.04);
    handL.position.set(0, -0.06, 0.04);
    backGroup.position.set(0, 0.12, -0.165);

    const scabbardMat = lam(0x1f1e26, sh.cloth);
    const wrapMat = lam(0xf2ece0, sh.cloth);
    const darkSteel = lam(0x2d323c, sh.metal);
    const crimsonBlade = lam(0xb82420, sh.metal);
    const stormBlade = lam(0x74c6ff, sh.metal);
    const staffWood = lam(0x6e4728, sh.wood);

    let hasWeapon = false;

    const addKatanaShape = (grp, bladeLen, bladeMat, scabbard = false, rotZ = 0) => {
      const k = new THREE.Group();
      k.rotation.z = rotZ;
      if (scabbard) {
        k.add(box(0.062, bladeLen + 0.06, 0.044, scabbardMat, 0, -bladeLen * 0.06, 0));
        k.add(box(0.070, 0.085, 0.050, accentMat, 0, bladeLen * 0.20, 0));
        k.add(box(0.066, 0.045, 0.048, goldMat, 0, -bladeLen * 0.54, 0));
        k.add(box(0.16, 0.036, 0.11, goldMat, 0, bladeLen * 0.45, 0));
        k.add(box(0.054, 0.23, 0.042, wrapMat, 0, bladeLen * 0.45 + 0.13, 0));
      } else {
        k.add(box(0.048, 0.048, 0.24, wrapMat, 0, 0, -0.02));
        k.add(box(0.14, 0.10, 0.034, goldMat, 0, 0, 0.10));
        k.add(box(0.026, 0.058, bladeLen, bladeMat, 0, 0.008, 0.11 + bladeLen * 0.5));
      }
      grp.add(k);
    };

    if (weaponId === 'kunai') {
      hasWeapon = true;
      handR.add(box(0.036, 0.036, 0.13, wrapMat, 0, 0, 0.0));
      handR.add(box(0.056, 0.056, 0.03, darkSteel, 0, 0, -0.08));
      handR.add(box(0.028, 0.082, 0.18, metalMat, 0, 0, 0.15));
      handR.add(box(0.022, 0.052, 0.09, metalMat, 0, 0, 0.26));
    } else if (weaponId === 'tanto') {
      hasWeapon = true;
      addKatanaShape(backGroup, 0.52, metalMat, true, -1.25);
      addKatanaShape(handR, 0.48, metalMat, false);
    } else if (weaponId === 'katana') {
      hasWeapon = true;
      addKatanaShape(backGroup, 0.78, metalMat, true, -0.58);
      addKatanaShape(handR, 0.78, metalMat, false);
    } else if (weaponId === 'dual_blades') {
      hasWeapon = true;
      addKatanaShape(backGroup, 0.72, metalMat, true, -0.54);
      addKatanaShape(backGroup, 0.72, metalMat, true,  0.54);
      addKatanaShape(handR, 0.68, metalMat, false);
      addKatanaShape(handL, 0.68, metalMat, false);
    } else if (weaponId === 'bo_staff') {
      hasWeapon = true;
      backGroup.add(box(0.058, 1.38, 0.058, staffWood, 0, 0.04, 0, 0, 0, -0.52));
      backGroup.add(box(0.066, 0.10, 0.066, goldMat, -0.32, 0.60, 0, 0, 0, -0.52));
      handR.add(box(0.054, 0.054, 1.42, staffWood, 0, 0, 0.18));
      handR.add(box(0.064, 0.064, 0.12, goldMat, 0, 0, 0.85));
      handR.add(box(0.064, 0.064, 0.12, goldMat, 0, 0, -0.50));
    } else if (weaponId === 'crimson_katana') {
      hasWeapon = true;
      addKatanaShape(backGroup, 0.86, crimsonBlade, true, -0.58);
      addKatanaShape(handR, 0.86, crimsonBlade, false);
    } else if (weaponId === 'thunder_fang') {
      hasWeapon = true;
      addKatanaShape(backGroup, 0.74, stormBlade, true, -0.54);
      addKatanaShape(backGroup, 0.74, stormBlade, true,  0.54);
      addKatanaShape(handR, 0.72, stormBlade, false);
      addKatanaShape(handL, 0.72, stormBlade, false);
    } else if (weaponId === 'kage_greatsword') {
      hasWeapon = true;
      const gsBack = new THREE.Group();
      gsBack.rotation.z = -0.55;
      gsBack.add(box(0.20, 1.05, 0.045, darkSteel, 0, 0.02, 0));
      gsBack.add(box(0.06, 0.34, 0.055, wrapMat, 0, 0.68, 0));
      backGroup.add(gsBack);
      handR.add(box(0.055, 0.055, 0.32, wrapMat, 0, 0, -0.02));
      handR.add(box(0.042, 0.21, 1.05, darkSteel, 0, 0.02, 0.66));
    }

    chest.add(backGroup);
    rightWrist.add(handR);
    leftWrist.add(handL);

    handR.visible = false;
    handL.visible = false;
    backGroup.visible = hasWeapon && weaponId !== 'kunai';

    return { id: weaponId, hasWeapon, backGroup, handR, handL };
  }

  // ==================== СБОРКА КВАДРАТНОГО ВОКСЕЛЬНОГО ПЕРСОНАЖА ====================
  function createShinobi(app, weaponId = 'none') {
    const sh = getSharedTextures();
    const ownedTextures = [];
    const trackTex = (t) => { ownedTextures.push(t); return t; };

    const accIdx = (app.accessory >= 0 && app.accessory < OPTIONS.accessories.length) ? app.accessory : 0;

    const root = new THREE.Group();
    const flipPivot = new THREE.Group();
    flipPivot.position.y = 0.92;
    root.add(flipPivot);

    const body = new THREE.Group();
    body.position.y = -0.92;
    flipPivot.add(body);

    const clothTails = [];
    const lamMat = (color, map) => new THREE.MeshLambertMaterial({ color, map });

    const box = (w, h, d, mat, x, y, z, rx = 0, ry = 0, rz = 0) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z);
      m.rotation.set(rx, ry, rz);
      m.castShadow = true;
      m.receiveShadow = true;
      return m;
    };

    const skinMat = lamMat(app.skinColor, sh.skin);
    const neckMat = lamMat(app.skinColor, sh.neckSkin);
    const hairMat = lamMat(app.hairColor, sh.hair);
    const hairDarkMat = lamMat(new THREE.Color(app.hairColor).multiplyScalar(0.84).getHex(), sh.hair);
    const accentMat = lamMat(app.accentColor, sh.cloth);
    const accentDarkMat = lamMat(new THREE.Color(app.accentColor).multiplyScalar(0.76).getHex(), sh.cloth);
    const outfitMat = lamMat(app.outfitColor, sh.cloth);
    const metalMat = lamMat(0xdce4ec, sh.metal);
    const goldMat = lamMat(0xe4c272, sh.metal);
    const leatherMat = lamMat(0x3f2e22, sh.cloth);
    const pantsMat = lamMat(0x202630, sh.cloth);

    // --- 1. ТАЗ ---
    const hips = new THREE.Group();
    hips.position.y = 0.87;
    body.add(hips);

    hips.add(box(0.42, 0.14, 0.24, pantsMat, 0, -0.02, 0));
    hips.add(box(0.20, 0.115, 0.10, leatherMat, 0, 0.03, -0.158));

    if (app.outfitStyle === 1 || app.outfitStyle === 2) {
      const len1 = app.outfitStyle === 2 ? 0.30 : 0.21;
      const len2 = app.outfitStyle === 2 ? 0.26 : 0.17;
      const fUp = new THREE.Group();
      fUp.position.set(0, 0.03, -0.128);
      fUp.add(box(0.43, len1, 0.04, outfitMat, 0, -len1 / 2, -0.01));
      const fLow = new THREE.Group();
      fLow.position.set(0, -len1, -0.01);
      fLow.add(box(0.45, len2, 0.038, outfitMat, 0, -len2 / 2, 0));
      fLow.add(box(0.45, 0.05, 0.044, accentMat, 0, -len2 + 0.028, 0));
      fUp.add(fLow);
      hips.add(fUp);
      clothTails.push({ upper: fUp, lower: fLow, base: 0.08, mult: 0.65, phaseOff: 0.4, swayMul: 0.55 });
    }

    // --- 2. ПОДВИЖНЫЙ КВАДРАТНЫЙ ТОРС ---
    const frontSplit = makeTorsoSplitTextures(app, true);
    const backSplit = makeTorsoSplitTextures(app, false);
    trackTex(frontSplit.chestTex); trackTex(frontSplit.waistTex);
    trackTex(backSplit.chestTex);  trackTex(backSplit.waistTex);

    const torsoSide = app.outfitStyle === 5 ? lamMat(0x20242c, sh.cloth) : outfitMat;

    const waist = new THREE.Group();
    waist.position.y = 0.04;
    hips.add(waist);

    const waistMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.425, 0.28, 0.235),
      [torsoSide, torsoSide, torsoSide, torsoSide, lamMat(0xffffff, frontSplit.waistTex), lamMat(0xffffff, backSplit.waistTex)]
    );
    waistMesh.position.y = 0.13;
    waistMesh.castShadow = true;
    waistMesh.receiveShadow = true;
    waist.add(waistMesh);

    const chest = new THREE.Group();
    chest.position.y = 0.24;
    waist.add(chest);

    const chestMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.445, 0.36, 0.248),
      [torsoSide, torsoSide, torsoSide, torsoSide, lamMat(0xffffff, frontSplit.chestTex), lamMat(0xffffff, backSplit.chestTex)]
    );
    chestMesh.position.y = 0.175;
    chestMesh.castShadow = true;
    chestMesh.receiveShadow = true;
    chest.add(chestMesh);

    if (app.outfitStyle === 0 || app.outfitStyle === 2) {
      const collarMat = app.outfitStyle === 2
        ? outfitMat
        : lamMat(new THREE.Color(app.outfitColor).multiplyScalar(1.16).getHex(), sh.cloth);
      chest.add(box(0.39, 0.092, 0.268, collarMat, 0, 0.355, -0.01));
    }

    if (app.outfitStyle === 2) {
      const cUp = new THREE.Group();
      cUp.position.set(0, 0.32, -0.13);
      cUp.add(box(0.48, 0.32, 0.04, outfitMat, 0, -0.16, -0.015));
      const cLow = new THREE.Group();
      cLow.position.set(0, -0.32, -0.015);
      cLow.add(box(0.52, 0.32, 0.038, outfitMat, 0, -0.16, 0));
      cLow.add(box(0.52, 0.06, 0.044, accentMat, 0, -0.29, 0));
      cUp.add(cLow);
      chest.add(cUp);
      clothTails.push({ upper: cUp, lower: cLow, base: 0.09, mult: 0.80, phaseOff: 0.1, swayMul: 0.85 });
    }

    // --- 3. ШЕЯ И ГОЛОВА ---
    const neck = new THREE.Group();
    neck.position.set(0, 0.345, 0);
    chest.add(neck);
    neck.add(box(0.145, 0.125, 0.145, neckMat, 0, 0.05, 0));

    if (app.headbandStyle === 1) {
      neck.add(box(0.235, 0.075, 0.235, accentMat, 0, 0.052, 0));
      neck.add(box(0.14, 0.056, 0.028, metalMat, 0, 0.052, 0.122));
    }

    const head = new THREE.Group();
    head.position.set(0, 0.095, 0);
    neck.add(head);

    const faceMat = lamMat(0xffffff, trackTex(makeFaceTexture(app)));
    const headCube = new THREE.Mesh(
      new THREE.BoxGeometry(0.43, 0.43, 0.43),
      [skinMat, skinMat, skinMat, skinMat, faceMat, skinMat]
    );
    headCube.position.y = 0.215;
    headCube.castShadow = true;
    headCube.receiveShadow = true;
    head.add(headCube);

    const eyeGlowMat = new THREE.MeshBasicMaterial({ color: 0xe62e2e, transparent: true, opacity: 0.85 });
    const eyeGlowGroup = new THREE.Group();
    eyeGlowGroup.visible = false;
    for (const side of [-1, 1]) {
      const eg = new THREE.Mesh(new THREE.BoxGeometry(0.064, 0.044, 0.008), eyeGlowMat);
      eg.position.set(side * 0.088, 0.194, 0.2175);
      eyeGlowGroup.add(eg);
    }
    head.add(eyeGlowGroup);

    const eyelidPivots = [];
    for (const side of [-1, 1]) {
      const ep = new THREE.Group();
      ep.position.set(side * 0.090, 0.231, 0.219);
      ep.scale.y = 0.001;
      ep.visible = false;
      ep.add(box(0.096, 0.074, 0.008, skinMat, 0, -0.037, 0));
      head.add(ep);
      eyelidPivots.push(ep);
    }

    if (app.headbandStyle === 0 || app.headbandStyle === 2) {
      head.add(box(0.452, 0.086, 0.452, accentMat, 0, 0.34, 0));
      head.add(box(0.22, 0.070, 0.022, metalMat, 0, 0.34, 0.228));
      if (app.headbandStyle === 2) {
        head.add(box(0.20, 0.015, 0.026, leatherMat, 0, 0.34, 0.232));
      }
      const bUp = new THREE.Group();
      bUp.position.set(0, 0.325, -0.228);
      bUp.add(box(0.052, 0.14, 0.022, accentMat, -0.04, -0.07, -0.012, 0, 0, -0.14));
      bUp.add(box(0.052, 0.12, 0.022, accentMat,  0.04, -0.06, -0.012, 0, 0,  0.16));
      const bLow = new THREE.Group();
      bLow.position.set(0, -0.13, -0.012);
      bLow.add(box(0.048, 0.13, 0.02, accentDarkMat, -0.055, -0.065, 0, 0, 0, -0.1));
      bLow.add(box(0.048, 0.11, 0.02, accentDarkMat,  0.055, -0.055, 0, 0, 0,  0.12));
      bUp.add(bLow);
      head.add(bUp);
      clothTails.push({ upper: bUp, lower: bLow, base: 0.14, mult: 0.95, phaseOff: 1.1, swayMul: 1.0 });
    }

    // Причёски
    head.add(box(0.462, 0.105, 0.462, hairMat, 0, 0.425, -0.008));
    head.add(box(0.462, 0.295, 0.075, hairMat, 0, 0.27, -0.21));
    head.add(box(0.06, 0.195, 0.215, hairMat, -0.213, 0.29, -0.06));
    head.add(box(0.06, 0.195, 0.215, hairMat,  0.213, 0.29, -0.06));

    if (app.hairStyle === 0) {
      head.add(box(0.24, 0.10, 0.24, hairMat, 0, 0.50, -0.04, -0.08, 0, 0));
      head.add(box(0.18, 0.09, 0.20, hairMat, -0.13, 0.48, -0.02, 0.06, 0, 0.16));
      head.add(box(0.18, 0.09, 0.20, hairMat,  0.13, 0.48, -0.02, 0.06, 0, -0.16));
      head.add(box(0.32, 0.10, 0.10, hairDarkMat, 0, 0.40, -0.245, -0.28, 0, 0));
      head.add(box(0.065, 0.19, 0.055, hairMat, -0.20, 0.235, 0.19));
      head.add(box(0.065, 0.19, 0.055, hairMat,  0.20, 0.235, 0.19));
      head.add(box(0.14, 0.07, 0.05, hairMat, -0.08, 0.38, 0.215, 0, 0, 0.14));
      head.add(box(0.12, 0.07, 0.05, hairMat,  0.09, 0.38, 0.215, 0, 0, -0.14));
    } else if (app.hairStyle === 1) {
      const hUp = new THREE.Group();
      hUp.position.set(0, 0.205, -0.222);
      hUp.add(box(0.44, 0.30, 0.075, hairMat, 0, -0.15, -0.015));
      const hLow = new THREE.Group();
      hLow.position.set(0, -0.29, -0.015);
      hLow.add(box(0.39, 0.26, 0.068, hairDarkMat, 0, -0.13, 0));
      hUp.add(hLow);
      head.add(hUp);
      clothTails.push({ upper: hUp, lower: hLow, base: 0.07, mult: 0.58, phaseOff: 0.6, swayMul: 0.65 });
      head.add(box(0.07, 0.35, 0.085, hairMat, -0.213, 0.155, 0.09));
      head.add(box(0.07, 0.35, 0.085, hairMat,  0.213, 0.155, 0.09));
      head.add(box(0.35, 0.065, 0.05, hairMat, 0, 0.395, 0.21));
    } else if (app.hairStyle === 2) {
      head.add(box(0.13, 0.10, 0.13, accentMat, 0, 0.475, -0.20));
      const pUp = new THREE.Group();
      pUp.position.set(0, 0.465, -0.245);
      pUp.add(box(0.15, 0.25, 0.12, hairMat, 0, -0.11, -0.05, 0.24, 0, 0));
      const pLow = new THREE.Group();
      pLow.position.set(0, -0.23, -0.10);
      pLow.add(box(0.11, 0.24, 0.095, hairDarkMat, 0, -0.12, 0, 0.14, 0, 0));
      pUp.add(pLow);
      head.add(pUp);
      clothTails.push({ upper: pUp, lower: pLow, base: 0.12, mult: 0.84, phaseOff: 0.8, swayMul: 0.95 });
      head.add(box(0.06, 0.16, 0.05, hairMat, -0.20, 0.255, 0.185));
      head.add(box(0.06, 0.16, 0.05, hairMat,  0.20, 0.255, 0.185));
    } else if (app.hairStyle === 3) {
      head.add(box(0.42, 0.065, 0.42, hairMat, 0, 0.485, 0));
    } else if (app.hairStyle === 4) {
      head.add(box(0.47, 0.34, 0.09, hairMat, 0, 0.195, -0.215));
      head.add(box(0.075, 0.32, 0.24, hairMat, -0.217, 0.185, 0.0));
      head.add(box(0.075, 0.32, 0.24, hairMat,  0.217, 0.185, 0.0));
      head.add(box(0.40, 0.08, 0.05, hairMat, 0, 0.39, 0.21));
    } else if (app.hairStyle === 5) {
      head.add(box(0.28, 0.095, 0.28, hairMat, -0.07, 0.49, 0.02, 0, 0, 0.12));
      head.add(box(0.20, 0.09, 0.24, hairDarkMat, 0.11, 0.485, -0.03, 0, 0, -0.10));
      head.add(box(0.14, 0.20, 0.055, hairMat, -0.14, 0.295, 0.21, 0, 0, 0.12));
      head.add(box(0.06, 0.18, 0.055, hairMat, 0.20, 0.245, 0.19));
    } else {
      head.add(box(0.48, 0.12, 0.47, hairMat, 0, 0.45, -0.02));
      head.add(box(0.46, 0.25, 0.10, hairDarkMat, 0, 0.175, -0.22));
      head.add(box(0.08, 0.24, 0.11, hairMat, -0.215, 0.195, 0.11));
      head.add(box(0.08, 0.24, 0.11, hairMat,  0.215, 0.195, 0.11));
      head.add(box(0.22, 0.07, 0.05, hairMat, 0, 0.39, 0.21));
    }

    // --- 4. АКСЕССУАРЫ ---
    if (accIdx === 1) {
      chest.add(box(0.465, 0.10, 0.295, accentMat, 0, 0.345, 0));
      const sUp = new THREE.Group();
      sUp.position.set(0, 0.335, -0.15);
      sUp.add(box(0.15, 0.29, 0.04, accentMat, -0.06, -0.145, -0.012));
      sUp.add(box(0.12, 0.22, 0.038, accentDarkMat, 0.07, -0.11, -0.025));
      const sLow = new THREE.Group();
      sLow.position.set(0, -0.28, -0.012);
      sLow.add(box(0.14, 0.28, 0.036, accentMat, -0.06, -0.14, 0));
      sUp.add(sLow);
      chest.add(sUp);
      clothTails.push({ upper: sUp, lower: sLow, base: 0.14, mult: 0.98, phaseOff: 0.2, swayMul: 1.05 });
    } else if (accIdx === 2) {
      const sc = new THREE.Group();
      sc.position.set(0, 0.11, -0.22);
      sc.rotation.z = 0.20;
      sc.add(box(0.20, 0.74, 0.20, accentMat, 0, 0, 0));
      sc.add(box(0.21, 0.22, 0.21, lamMat(0xf4e8ce, sh.cloth), 0, 0, 0));
      sc.add(box(0.23, 0.05, 0.23, goldMat, 0, 0.38, 0));
      sc.add(box(0.23, 0.05, 0.23, goldMat, 0, -0.38, 0));
      sc.add(box(0.11, 0.09, 0.11, lamMat(0x5c3a22, sh.wood), 0, 0.44, 0));
      sc.add(box(0.11, 0.09, 0.11, lamMat(0x5c3a22, sh.wood), 0, -0.44, 0));
      chest.add(sc);
    } else if (accIdx === 3) {
      const hatMat = lamMat(0xffffff, sh.straw);
      const hat = new THREE.Group();
      hat.position.set(0, 0.47, 0);
      hat.rotation.x = 0.06;
      hat.add(box(0.98, 0.06, 0.98, hatMat, 0, 0, 0));
      hat.add(box(0.76, 0.075, 0.76, hatMat, 0, 0.068, 0));
      hat.add(box(0.50, 0.075, 0.50, hatMat, 0, 0.14, 0));
      hat.add(box(0.26, 0.068, 0.26, hatMat, 0, 0.205, 0));
      hat.add(box(0.12, 0.05, 0.12, accentMat, 0, 0.255, 0));
      head.add(hat);
    } else if (accIdx === 4) {
      const mWhite = lamMat(0xf5f0e6, sh.cloth);
      const mRed = lamMat(0xb82622, sh.cloth);
      const mDark = lamMat(0x16161a, sh.cloth);
      const mask = new THREE.Group();
      mask.position.set(0.232, 0.315, 0.06);
      mask.rotation.set(-0.08, 1.05, 0.16);
      mask.add(box(0.30, 0.30, 0.055, mWhite, 0, 0, 0));
      mask.add(box(0.08, 0.10, 0.045, mWhite, -0.095, 0.185, 0));
      mask.add(box(0.08, 0.10, 0.045, mWhite,  0.095, 0.185, 0));
      mask.add(box(0.04, 0.06, 0.052, mRed, -0.095, 0.175, 0.01));
      mask.add(box(0.04, 0.06, 0.052, mRed,  0.095, 0.175, 0.01));
      mask.add(box(0.075, 0.032, 0.06, mDark, -0.07, 0.038, 0.01));
      mask.add(box(0.075, 0.032, 0.06, mDark,  0.07, 0.038, 0.01));
      mask.add(box(0.11, 0.025, 0.06, mRed, 0, -0.065, 0.01));
      head.add(mask);
    }

    // --- 5. КВАДРАТНЫЕ РУКИ ---
    const armUpperMat = lamMat(0xffffff, trackTex(makeArmTexture(app, true)));
    const armLowerMat = lamMat(0xffffff, trackTex(makeArmTexture(app, false)));
    const handMat = lamMat(0xffffff, trackTex(makeHandTexture(app)));

    function makeArm(side) {
      const clavicle = new THREE.Group();
      clavicle.position.set(side * 0.13, 0.29, 0);

      const upper = new THREE.Group();
      upper.position.set(side * 0.168, -0.015, 0);
      upper.add(box(0.156, 0.285, 0.156, armUpperMat, 0, -0.105, 0));

      const lower = new THREE.Group();
      lower.position.set(0, -0.24, 0);
      lower.add(box(0.144, 0.245, 0.144, armLowerMat, 0, -0.095, 0));

      const wrist = new THREE.Group();
      wrist.position.set(0, -0.21, 0);
      wrist.add(box(0.132, 0.125, 0.132, handMat, 0, -0.048, 0.004));
      lower.add(wrist);

      upper.add(lower);
      clavicle.add(upper);
      return { clavicle, upper, lower, wrist };
    }
    const leftArm = makeArm(-1);
    const rightArm = makeArm(1);
    chest.add(leftArm.clavicle, rightArm.clavicle);

    const weaponRig = buildEquippedWeaponMeshes(weaponId, chest, rightArm.wrist, leftArm.wrist, sh, accentMat, metalMat, goldMat);

    // --- 6. КВАДРАТНЫЕ НОГИ ---
    const legUpLMat = lamMat(0xffffff, trackTex(makeLegTexture(app, true, false)));
    const legUpRMat = lamMat(0xffffff, trackTex(makeLegTexture(app, true, true)));
    const legLowMat = lamMat(0xffffff, trackTex(makeLegTexture(app, false, false)));
    const shoeMat = lamMat(0x20242c, sh.cloth);

    const chakraFeet = [];

    function makeLeg(side) {
      const upper = new THREE.Group();
      upper.position.set(side * 0.118, -0.01, 0);
      upper.add(box(0.184, 0.425, 0.194, side === 1 ? legUpRMat : legUpLMat, 0, -0.195, 0));
      if (side === 1) {
        upper.add(box(0.052, 0.138, 0.094, leatherMat, 0.106, -0.20, 0));
      }

      const lower = new THREE.Group();
      lower.position.set(0, -0.395, 0);
      lower.add(box(0.170, 0.39, 0.180, legLowMat, 0, -0.175, 0));

      const foot = new THREE.Group();
      foot.position.set(0, -0.365, 0);
      foot.add(box(0.176, 0.092, 0.178, shoeMat, 0, -0.054, 0.008));

      const toe = new THREE.Group();
      toe.position.set(0, -0.068, 0.092);
      toe.add(box(0.168, 0.066, 0.102, shoeMat, 0, 0.003, 0.044));
      toe.add(box(0.132, 0.044, 0.048, skinMat, 0, 0.001, 0.088));
      foot.add(toe);

      const discGeo = new THREE.PlaneGeometry(0.46, 0.46);
      discGeo.rotateX(-Math.PI / 2);
      const coreGeo = new THREE.BoxGeometry(0.18, 0.055, 0.26);

      const chakraNode = new THREE.Group();
      chakraNode.position.set(0, -0.102, 0.045);
      chakraNode.visible = false;

      const disc = new THREE.Mesh(
        discGeo,
        new THREE.MeshBasicMaterial({
          map: sh.auraRing, color: 0x58ceff, transparent: true, opacity: 0.88, depthWrite: false, side: THREE.DoubleSide
        })
      );
      const aura = new THREE.Mesh(
        coreGeo,
        new THREE.MeshBasicMaterial({ color: 0x62d4ff, transparent: true, opacity: 0.55, depthWrite: false })
      );
      aura.position.y = 0.025;
      chakraNode.add(disc, aura);
      foot.add(chakraNode);
      chakraFeet.push({ node: chakraNode, disc, aura });

      lower.add(foot);
      upper.add(lower);
      return { upper, lower, foot, toe };
    }
    const leftLeg = makeLeg(-1);
    const rightLeg = makeLeg(1);
    hips.add(leftLeg.upper, rightLeg.upper);

    // --- 7. УНИВЕРСАЛЬНАЯ АУРА (ЧАКРА / МОД) ---
    const auraGroup = new THREE.Group();
    auraGroup.visible = false;

    const sealGeo = new THREE.PlaneGeometry(1.75, 1.75);
    sealGeo.rotateX(-Math.PI / 2);
    const sealMat = new THREE.MeshBasicMaterial({
      map: sh.auraRing, color: 0x58ceff, transparent: true, opacity: 0.82, depthWrite: false, side: THREE.DoubleSide
    });
    const sealMesh = new THREE.Mesh(sealGeo, sealMat);
    sealMesh.position.y = 0.05;
    auraGroup.add(sealMesh);

    const flamePanels = [];
    const flameMats = [];
    const fGeo = new THREE.PlaneGeometry(0.76, 2.08);
    for (let i = 0; i < 4; i++) {
      const fMat = new THREE.MeshBasicMaterial({
        map: sh.auraFlame, color: 0x58ceff, transparent: true, opacity: 0.65, depthWrite: false, side: THREE.DoubleSide
      });
      const fm = new THREE.Mesh(fGeo, fMat);
      const ang = (i / 4) * Math.PI * 2;
      fm.position.set(Math.cos(ang) * 0.44, 1.05, Math.sin(ang) * 0.44);
      fm.rotation.y = -ang + Math.PI / 2;
      auraGroup.add(fm);
      flamePanels.push(fm);
      flameMats.push(fMat);
    }
    root.add(auraGroup);

    return {
      root,
      ownedTextures,
      parts: {
        flipPivot, body, hips, waist, chest, neck, head,
        leftArm, rightArm, leftLeg, rightLeg,
        clothTails, eyelidPivots, chakraFeet,
        weaponRig, auraGroup, sealMesh, sealMat, flamePanels, flameMats,
        eyeGlowGroup, eyeGlowMat
      }
    };
  }

  function disposeShinobi(charObj) {
    if (!charObj) return;
    if (Array.isArray(charObj.ownedTextures)) {
      for (const t of charObj.ownedTextures) t.dispose();
    }
    if (charObj.root) {
      charObj.root.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) {
          if (Array.isArray(o.material)) o.material.forEach(m => m.dispose());
          else o.material.dispose();
        }
      });
    }
  }

  // ==================== РЕАЛИСТИЧНЫЙ ВОКСЕЛЬНЫЙ АНИМАТОР ====================
  function punchCurve(t) {
    if (t < 0.18) return -0.36 * Math.sin((t / 0.18) * Math.PI * 0.5);
    if (t < 0.44) {
      const k = (t - 0.18) / 0.26;
      return -0.36 + 1.36 * (1 - Math.pow(1 - k, 3.8));
    }
    const k = (t - 0.44) / 0.56;
    return Math.pow(1 - k, 2.0);
  }

  const _auraColTmp = new THREE.Color();

  function animateShinobi(parts, state, dt) {
    const p = parts;
    const damp = (cur, tgt, lambda) => cur + (tgt - cur) * (1 - Math.exp(-lambda * dt));

    // 1. Моргание и фокус
    if (state.blinkTimer === undefined) {
      state.blinkTimer = 2.0 + Math.random() * 2.4;
      state.blinkProg = 0;
    }
    if (state.blinkProg > 0) {
      state.blinkProg = Math.max(0, state.blinkProg - dt * 7.0);
    } else {
      state.blinkTimer -= dt;
      if (state.blinkTimer <= 0) {
        state.blinkProg = 1.0;
        state.blinkTimer = 2.5 + Math.random() * 3.5;
      }
    }
    const lidVal = Math.max(
      state.blinkProg > 0 ? Math.sin(state.blinkProg * Math.PI) : 0,
      state.isCharging ? 0.82 : ((state.attackTimer > 0 && state.comboStep === 4) ? 0.30 : 0)
    );
    for (let i = 0; i < p.eyelidPivots.length; i++) {
      const ep = p.eyelidPivots[i];
      ep.visible = lidVal > 0.04;
      if (ep.visible) ep.scale.y = lidVal;
    }

    // 2. Свечение чакры под ступнями
    const chakraLvl = state.chakraFeet || 0;
    state.chakraPulse = (state.chakraPulse || 0) + dt * 8.5;
    for (let i = 0; i < p.chakraFeet.length; i++) {
      const cf = p.chakraFeet[i];
      if (chakraLvl > 0.03) {
        cf.node.visible = true;
        const pulse = 0.90 + Math.sin(state.chakraPulse + i * 1.4) * 0.14;
        cf.disc.scale.setScalar(pulse * chakraLvl);
        cf.disc.rotation.y += dt * 3.2 * (i === 0 ? 1 : -1);
        cf.disc.material.opacity = 0.85 * chakraLvl;
        cf.aura.material.opacity = (0.45 + Math.sin(state.chakraPulse * 1.5) * 0.12) * chakraLvl;
      } else {
        cf.node.visible = false;
      }
    }

    // 3. Свечение глаз и цветная аура
    const modeOn = !!state.modeActive;
    if (p.eyeGlowGroup) {
      const showEyes = modeOn && state.modeEyeColor && lidVal < 0.65;
      p.eyeGlowGroup.visible = !!showEyes;
      if (showEyes) p.eyeGlowMat.color.setHex(state.modeEyeColor);
    }

    if (p.auraGroup) {
      const wantAura = !!state.isCharging || modeOn;
      const stageBoost = modeOn ? Math.min(1.35, 0.82 + (state.modeStage || 1) * 0.10) : 1.0;
      state.auraAlpha = damp(state.auraAlpha || 0, wantAura ? 1 : 0, 10);

      if (state.auraAlpha > 0.03) {
        p.auraGroup.visible = true;
        const targetHex = state.isCharging ? 0x58ceff : (state.modeColor || 0xe04838);
        _auraColTmp.setHex(targetHex);
        p.sealMat.color.lerp(_auraColTmp, 1 - Math.exp(-12 * dt));

        const a = state.auraAlpha * (state.isCharging ? 0.95 : 0.72);
        const sp = (0.88 + Math.sin(state.chakraPulse * 1.4) * 0.12) * stageBoost;
        p.sealMesh.rotation.y += dt * (state.isCharging ? 2.8 : 1.8);
        p.sealMesh.scale.setScalar(sp * state.auraAlpha);
        p.sealMat.opacity = 0.74 * a;

        for (let i = 0; i < p.flamePanels.length; i++) {
          const fm = p.flamePanels[i];
          const fMat = p.flameMats[i];
          fMat.color.copy(p.sealMat.color);
          const wave = Math.sin(state.chakraPulse * 1.9 + i * 1.6);
          fm.scale.set((0.86 + wave * 0.14) * stageBoost, (0.80 + Math.abs(wave) * 0.25) * stageBoost * state.auraAlpha, 1);
          fm.position.y = 0.94 + wave * 0.10;
          fMat.opacity = (0.50 + wave * 0.15) * a;
        }
        p.auraGroup.rotation.y += dt * (state.isCharging ? 1.6 : 1.1);
      } else {
        p.auraGroup.visible = false;
      }
    }

    // 4. Выхватывание оружия
    const weaponId = state.weaponId || (p.weaponRig ? p.weaponRig.id : 'none');
    if (p.weaponRig && p.weaponRig.hasWeapon) {
      const drawn = (state.attackTimer > 0) || (state.specialTimer > 0) || !!state.isBlocking || (state.mode === 'combo') || (state.mode === 'special');
      p.weaponRig.handR.visible = drawn;
      p.weaponRig.handL.visible = drawn && (p.weaponRig.id === 'dual_blades' || p.weaponRig.id === 'thunder_fang');
      p.weaponRig.backGroup.visible = !drawn && p.weaponRig.id !== 'kunai';
    }

    // 5. Инерция поворотов и веса
    const turnRate = Math.max(-1, Math.min(1, state.turnRate || 0));
    const accelPitch = Math.max(-0.22, Math.min(0.24, state.accelPitch || 0));
    state.smoothTurn = damp(state.smoothTurn || 0, turnRate, 10);
    state.smoothAccel = damp(state.smoothAccel || 0, accelPitch, 10);

    const targetMoveWeight = (state.mode === 'idle') ? 0 : (state.moveRatio !== undefined ? Math.max(0.25, state.moveRatio) : 1.0);
    state.smoothMoveW = damp(state.smoothMoveW || 0, targetMoveWeight, 11);

    let bodyX = 0, bodyY = 0, bodyZ = 0, bodyRotY = 0, bodyRotZ = 0;
    let hipsX = 0, hipsY = 0, hipsZ = 0;
    let waistX = 0, waistY = 0, waistZ = 0;
    let chestX = 0, chestY = 0, chestZ = 0, chestScaleY = 1;
    let neckX = 0, neckY = 0, headX = 0, headY = 0, headZ = 0;

    let lClavY = 0, lClavZ = 0, lArmX = 0, lArmZ = -0.09, lForeX = -0.24, lWristX = 0, lWristZ = 0;
    let rClavY = 0, rClavZ = 0, rArmX = 0, rArmZ =  0.09, rForeX = -0.24, rWristX = 0, rWristZ = 0;

    let lLegX = 0, lLegZ = 0, lShinX = 0.05, lFootX = 0, lToeX = 0;
    let rLegX = 0, rLegZ = 0, rShinX = 0.05, rFootX = 0, rToeX = 0;

    let wind = modeOn ? 0.42 : 0.12;
    let lambda = 13;
    let customFlipPivot = false;
    let directBodyRotY = false;

    if (state.isFlipping) {
      customFlipPivot = true;
      state.flipAngle += dt * 12.6;
      if (state.flipAngle >= Math.PI * 2) {
        state.flipAngle = 0;
        state.isFlipping = false;
      }
      p.flipPivot.rotation.x = state.flipAngle;
      p.flipPivot.rotation.z = damp(p.flipPivot.rotation.z, 0, 16);
      const tuck = Math.sin(Math.min(1, state.flipAngle / (Math.PI * 2)) * Math.PI);
      waistX = 0.34 * tuck; chestX = 0.36 * tuck; neckX = 0.25 * tuck; headX = 0.22 * tuck;
      lLegX = -1.35 * tuck; lShinX = 1.90 * tuck; lFootX = 0.38 * tuck;
      rLegX = -1.35 * tuck; rShinX = 1.90 * tuck; rFootX = 0.38 * tuck;
      lArmX = -1.02 * tuck; lForeX = -1.42 * tuck; lWristX = -0.3 * tuck;
      rArmX = -1.02 * tuck; rForeX = -1.42 * tuck; rWristX = -0.3 * tuck;
      wind = 1.42;
      lambda = 24;
    } else if (state.skillTimer > 0) {
      // ==================== 10 БОЕВЫХ АНИМАЦИЙ КАСТА ТЕХНИК ====================
      const dur = state.skillDur || 0.46;
      const t = Math.max(0, Math.min(1, 1 - state.skillTimer / dur));
      const k = punchCurve(t);
      const snap = Math.max(0, k);
      const anim = state.skillAnim || 'push';
      lambda = 24;

      if (anim === 'breath') {
        // Выдох Огненного Шара / Феникса / Пепельного облака
        const inhale = t < 0.25 ? Math.sin((t / 0.25) * Math.PI * 0.5) : 0;
        bodyZ = 0.20 * snap - 0.10 * inhale;
        bodyY = -0.10 * snap;
        waistX = -0.22 * inhale + 0.18 * snap;
        chestX = -0.26 * inhale + 0.22 * snap;
        headX = -0.24 * inhale - 0.14 * snap;
        // Руки сложены у губ в печати Тигра!
        lClavY = -0.32; rClavY = 0.32;
        lArmX = -1.38; lArmZ = 0.52; lForeX = -1.62; lWristZ = 0.45;
        rArmX = -1.38; rArmZ = -0.52; rForeX = -1.62; rWristZ = -0.45;
        lLegX = -0.42 * snap; lShinX = 0.52 * snap;
        rLegX = 0.46 * snap; rShinX = 0.28 * snap;
        wind = 1.85;
      } else if (anim === 'slam') {
        // Удар ладонями в землю (Каменные Шипы, Стена, Посох Энмы)
        const raise = t < 0.28 ? Math.sin((t / 0.28) * Math.PI * 0.5) : 0;
        bodyY = 0.08 * raise - 0.46 * snap;
        bodyZ = 0.26 * snap;
        waistX = -0.18 * raise + 0.58 * snap;
        chestX = -0.20 * raise + 0.54 * snap;
        headX = -0.30 * snap;
        lArmX = -2.45 * raise - 1.15 * snap; lArmZ = 0.22 * snap; lForeX = -0.35 * raise - 0.18 * snap; lWristX = -0.95 * snap;
        rArmX = -2.45 * raise - 1.15 * snap; rArmZ = -0.22 * snap; rForeX = -0.35 * raise - 0.18 * snap; rWristX = -0.95 * snap;
        lLegX = -0.82 * snap; lShinX = 1.28 * snap;
        rLegX = 0.65 * snap; rShinX = 1.05 * snap;
        wind = 1.75;
      } else if (anim === 'seal') {
        // Классические ручные печати шиноби (Нара, Абураме, Учиха Гендзюцу)
        bodyY = -0.10;
        waistX = 0.08; chestX = 0.06;
        lClavY = -0.32; rClavY = 0.32;
        lArmX = -1.05; lArmZ = 0.56; lForeX = -1.48; lWristZ = 0.48;
        rArmX = -1.05; rArmZ = -0.56; rForeX = -1.48; rWristZ = -0.48;
        lLegX = -0.26; lLegZ = -0.14; lShinX = 0.46;
        rLegX = 0.26; rLegZ = 0.14; rShinX = 0.40;
        wind = 1.60;
      } else if (anim === 'thrust') {
        // Резкий пробивной выпад (Громовая Игла, Воздушная Ладонь, Гигантский Кулак)
        bodyZ = 0.38 * snap; bodyY = -0.14 * snap;
        hipsY = -0.54 * k; waistY = -0.38 * k; waistX = 0.16 * snap;
        chestY = -0.48 * k; chestX = 0.18 * snap;
        neckY = 0.54 * k; headY = 0.56 * k;
        rClavY = 0.36 * k; rArmX = -1.70 * k; rArmZ = 0.08 * snap; rForeX = -0.05; rWristX = -0.95 * snap;
        lArmX = 0.58 * snap; lArmZ = -0.38; lForeX = -1.35;
        lLegX = -0.62 * snap; lShinX = 0.64 * snap;
        rLegX = 0.58 * snap; rShinX = 0.30 * snap;
        wind = 1.60;
      } else if (anim === 'slash') {
        // Хлёсткий пронос (Водяной Хлыст, Серп Ветра, Когти Зверя, Сюрикены)
        bodyZ = 0.32 * snap; bodyY = -0.12 * snap;
        hipsY = 0.56 * k; waistY = 0.42 * k; chestY = 0.54 * k; chestX = 0.16 * snap;
        neckY = -0.48 * k; headY = -0.52 * k;
        rArmX = -1.52 * k; rArmZ = 0.92 * k - 0.35; rForeX = -0.18;
        lArmX = -1.25 * k; lArmZ = -0.78 * k; lForeX = -0.42;
        lLegX = -0.52 * snap; lShinX = 0.54 * snap;
        rLegX = 0.50 * snap; rShinX = 0.30 * snap;
        wind = 1.55;
      } else if (anim === 'burst') {
        // Концентрация и круговой взрыв (Грозовой Разряд, Психо-Волна, Адамантовые Цепи)
        const charge = t < 0.28 ? Math.sin((t / 0.28) * Math.PI * 0.5) : 0;
        bodyY = -0.22 * charge + 0.06 * snap;
        waistX = 0.24 * charge - 0.16 * snap;
        chestX = 0.26 * charge - 0.18 * snap;
        headX = 0.18 * charge - 0.24 * snap;
        lArmX = -0.95 * charge - 0.28 * snap; lArmZ = 0.48 * charge - 1.25 * snap; lForeX = -1.45 * charge - 0.18 * snap;
        rArmX = -0.95 * charge - 0.28 * snap; rArmZ = -0.48 * charge + 1.25 * snap; rForeX = -1.45 * charge - 0.18 * snap;
        lLegX = -0.42 * charge - 0.20 * snap; lLegZ = -0.18; lShinX = 0.78 * charge + 0.34 * snap;
        rLegX = -0.42 * charge - 0.20 * snap; rLegZ =  0.18; rShinX = 0.78 * charge + 0.34 * snap;
        wind = 2.1;
      } else if (anim === 'spin') {
        // Кайтэн (Небесное Вращение Хьюга): стремительное вращение корпуса на 360°!
        directBodyRotY = true;
        bodyRotY = t * Math.PI * 10;
        bodyY = -0.14;
        waistX = 0.10; chestX = 0.10;
        lArmX = -0.45; lArmZ = -1.32; lForeX = -0.22; lWristX = -0.55;
        rArmX = -0.45; rArmZ =  1.32; rForeX = -0.22; rWristX = -0.55;
        lLegX = -0.30; lLegZ = -0.20; lShinX = 0.56;
        rLegX =  0.30; rLegZ =  0.20; rShinX = 0.56;
        wind = 2.2;
      } else if (anim === 'drill') {
        // Гацуга (Клык над Клыком Инузука): горизонтальный вращающийся бур-рывок!
        customFlipPivot = true;
        p.flipPivot.rotation.x = Math.PI * 0.44;
        p.flipPivot.rotation.z = t * Math.PI * 12;
        lArmX = -2.8; lArmZ = 0.25; lForeX = -0.2;
        rArmX = -2.8; rArmZ = -0.25; rForeX = -0.2;
        lLegX = 0.25; lShinX = 0.20;
        rLegX = 0.25; rShinX = 0.20;
        wind = 2.3;
      } else if (anim === 'roll') {
        // Человек-Валун (Акимичи): плотно сгруппированное вращение вперёд!
        customFlipPivot = true;
        p.flipPivot.rotation.x = t * Math.PI * 10;
        p.flipPivot.rotation.z = 0;
        waistX = 0.42; chestX = 0.42; headX = 0.35;
        lLegX = -1.55; lShinX = 2.10; rLegX = -1.55; rShinX = 2.10;
        lArmX = -1.15; lForeX = -1.65; rArmX = -1.15; rForeX = -1.65;
        wind = 2.2;
      } else {
        // 'push': мощный двойной выброс ладоней (Водяной Дракон, Великий Прорыв, Рой, Спираль)
        const charge = t < 0.22 ? Math.sin((t / 0.22) * Math.PI * 0.5) : 0;
        bodyZ = 0.36 * snap - 0.10 * charge;
        bodyY = -0.16 * snap - 0.14 * charge;
        waistX = 0.22 * snap; chestX = 0.24 * snap;
        lArmX = -1.65 * k; lArmZ = 0.22 * snap - 0.35 * charge; lForeX = k > 0.18 ? -0.06 : -1.58; lWristX = -1.05 * snap;
        rArmX = -1.65 * k; rArmZ = -0.22 * snap + 0.35 * charge; rForeX = k > 0.18 ? -0.06 : -1.58; rWristX = -1.05 * snap;
        lLegX = -0.58 * snap; lShinX = 0.64 * snap;
        rLegX = 0.56 * snap; rShinX = 0.34 * snap;
        wind = 1.85;
      }
    } else if (state.dashTimer > 0) {
      const lx = state.dashLocalX || 0;
      const lz = state.dashLocalZ !== undefined ? state.dashLocalZ : 1;
      lambda = 24;
      bodyY = -0.14;
      bodyRotZ = -lx * 0.38;
      waistX = lz * 0.34; chestX = lz * 0.36; chestZ = -lx * 0.22;
      neckX = -lz * 0.30; headX = -lz * 0.24; headY = lx * 0.30;

      if (lz >= -0.2) {
        lArmX = 1.25; lArmZ = -0.36; lForeX = -0.35;
        rArmX = 1.25; rArmZ =  0.36; rForeX = -0.35;
        lLegX = -0.78; lShinX = 0.92;
        rLegX =  0.88; rShinX = 0.54; rFootX = 0.42;
      } else {
        waistX = 0.14; chestX = 0.16;
        lArmX = -0.82; lArmZ = -0.38; lForeX = -0.68;
        rArmX = -0.82; rArmZ =  0.38; rForeX = -0.68;
        lLegX = -0.58; lShinX = 0.84;
        rLegX =  0.36; rShinX = 0.48;
      }
      wind = 1.65;
    } else if (state.specialTimer > 0) {
      const dur = state.specialDur || 0.46;
      const t = Math.max(0, Math.min(1, 1 - state.specialTimer / dur));
      const k = punchCurve(t);
      const snap = Math.max(0, k);
      const kind = state.specialKind || 'launcher';
      lambda = 25;

      if (kind === 'launcher') {
        bodyZ = 0.28 * snap; bodyY = 0.10 * snap;
        waistX = -0.32 * snap; chestX = -0.30 * snap; hipsY = -0.45 * snap;
        neckX = 0.26 * snap; headX = 0.22 * snap; headY = 0.35 * snap;
        rLegX = -2.15 * k; rLegZ = 0.14 * snap;
        rShinX = k > 0.20 ? 0.06 : 1.75; rFootX = 0.55 * snap;
        lLegX = 0.46 * snap; lShinX = 1.15 * snap; lFootX = 0.35 * snap;
        lArmX = 0.65 * snap; lArmZ = -0.68 * snap; lForeX = -0.65;
        rArmX = 0.78 * snap; rArmZ =  0.52 * snap; rForeX = -0.58;
        wind = 1.65;
      } else if (kind === 'kunai' || kind === 'blade') {
        bodyZ = 0.34 * snap; hipsY = -0.52 * k;
        waistY = -0.36 * k; waistX = -0.14 * snap;
        chestY = -0.46 * k; chestX = -0.16 * snap;
        neckY = 0.52 * k; headY = 0.52 * k;
        rClavY = 0.34 * k; rArmX = -2.35 * k; rArmZ = 0.26 * snap; rForeX = -0.10; rWristX = -0.35 * snap;
        lArmX = -0.72 * snap; lArmZ = 0.42; lForeX = -1.45;
        lLegX = -0.55 * snap; lShinX = 0.75 * snap;
        rLegX = 0.42 * snap; rShinX = 0.58 * snap;
        wind = 1.55;
      } else if (kind === 'mode1') {
        bodyZ = 0.36 * snap; bodyY = -0.14 * snap;
        waistX = 0.22 * snap; chestX = 0.24 * snap;
        lArmX = -1.55 * k; lArmZ = 0.24 * snap; lForeX = -0.12; lWristX = -0.95 * snap;
        rArmX = -1.55 * k; rArmZ = -0.24 * snap; rForeX = -0.12; rWristX = -0.95 * snap;
        lLegX = -0.58 * snap; lShinX = 0.68 * snap;
        rLegX = 0.56 * snap; rShinX = 0.34 * snap;
        wind = 1.85;
      } else {
        const charge = t < 0.30 ? Math.sin((t / 0.30) * Math.PI * 0.5) : 0;
        bodyY = -0.20 * charge + 0.06 * snap;
        waistX = 0.24 * charge - 0.16 * snap; chestX = 0.26 * charge - 0.18 * snap;
        headX = 0.18 * charge - 0.22 * snap;
        lArmX = -0.95 * charge - 0.35 * snap; lArmZ = 0.48 * charge - 1.18 * snap; lForeX = -1.45 * charge - 0.22 * snap;
        rArmX = -0.95 * charge - 0.35 * snap; rArmZ = -0.48 * charge + 1.18 * snap; rForeX = -1.45 * charge - 0.22 * snap;
        lLegX = -0.42 * charge - 0.22 * snap; lLegZ = -0.18; lShinX = 0.78 * charge + 0.34 * snap;
        rLegX = -0.42 * charge - 0.22 * snap; rLegZ =  0.18; rShinX = 0.78 * charge + 0.34 * snap;
        wind = 2.0;
      }
    } else if (state.attackTimer > 0) {
      const dur = state.attackDur || (state.comboStep === 4 ? 0.46 : 0.30);
      const t = Math.max(0, Math.min(1, 1 - state.attackTimer / dur));
      const k = punchCurve(t);
      const snap = Math.max(0, k);
      lambda = 26;

      const isKunai = weaponId === 'kunai';
      const isBlade = weaponId !== 'none' && weaponId !== 'kunai';

      if (isKunai) {
        if (state.comboStep === 1) {
          bodyZ = 0.28 * snap; bodyY = -0.10 * snap;
          hipsY = -0.42 * k; waistY = -0.34 * k; chestY = -0.48 * k; chestX = 0.16 * snap;
          neckY = 0.46 * k; headY = 0.52 * k;
          rClavY = 0.34 * k; rArmX = -1.58 * k; rArmZ = -0.22 * snap; rForeX = -0.14; rWristX = 0.22 * snap;
          lArmX = 0.52 * snap; lArmZ = -0.32; lForeX = -0.75;
          lLegX = -0.52 * snap; lShinX = 0.52 * snap; rLegX = 0.50 * snap; rShinX = 0.28 * snap;
          wind = 0.95;
        } else if (state.comboStep === 2) {
          bodyZ = 0.30 * snap; bodyY = -0.12 * snap;
          hipsY = 0.44 * k; waistY = 0.36 * k; chestY = 0.48 * k; chestX = 0.14 * snap;
          neckY = -0.45 * k; headY = -0.50 * k;
          rClavY = -0.24 * k; rArmX = -1.35 * k; rArmZ = 0.85 * k; rForeX = -0.42; rWristZ = -0.65 * snap;
          lArmX = -0.52 * snap; lArmZ = 0.36; lForeX = -1.55;
          rLegX = -0.50 * snap; rShinX = 0.48 * snap; lLegX = 0.46 * snap; lShinX = 0.26 * snap;
          wind = 1.05;
        } else if (state.comboStep === 3) {
          bodyZ = 0.34 * snap; bodyY = -0.15 * snap;
          hipsY = -0.60 * k; waistY = -0.42 * k; chestY = -0.52 * k; chestX = 0.24 * snap;
          neckY = 0.56 * k; headY = 0.56 * k;
          rClavY = 0.36 * k; rArmX = -1.72 * k; rArmZ = 0.08 * snap; rForeX = -0.04; rWristX = 0.30 * snap;
          lArmX = 0.78 * snap; lArmZ = -0.42; lForeX = -0.45;
          lLegX = -0.62 * snap; lShinX = 0.64 * snap; rLegX = 0.56 * snap; rShinX = 0.32 * snap;
          wind = 1.25;
        } else {
          bodyZ = 0.42 * snap; bodyY = -0.18 * snap;
          waistX = 0.24 * snap; chestX = 0.26 * snap; chestY = 0.48 * k;
          rArmX = -1.85 * k; rArmZ = 0.55 * k; rForeX = -0.08; rWristX = 0.38 * snap;
          lArmX = -1.48 * k; lArmZ = -0.42 * k; lForeX = -0.45;
          lLegX = -0.66 * snap; lShinX = 0.72 * snap; rLegX = 0.62 * snap; rShinX = 0.38 * snap;
          wind = 1.50;
        }
      } else if (isBlade) {
        if (state.comboStep === 1) {
          const swing = Math.sin(t * Math.PI);
          bodyZ = 0.26 * snap; bodyY = -0.11 * snap;
          hipsY = -0.48 * k; waistY = -0.36 * k; chestY = -0.52 * k; chestX = 0.18 * snap;
          neckY = 0.48 * k; headY = 0.50 * k;
          rClavY = 0.32 * k;
          rArmX = t < 0.24 ? -2.45 * (t / 0.24) : (-2.45 + 2.15 * Math.min(1, (t - 0.24) / 0.36));
          rArmZ = 0.45 - 0.85 * swing; rForeX = -0.22; rWristX = 0.40 * snap;
          lArmX = -0.62 * snap; lArmZ = 0.34; lForeX = -1.45;
          lLegX = -0.54 * snap; lShinX = 0.54 * snap; rLegX = 0.48 * snap; rShinX = 0.26 * snap;
          wind = 1.05;
        } else if (state.comboStep === 2) {
          bodyZ = 0.30 * snap; bodyY = -0.13 * snap;
          hipsY = 0.56 * k; waistY = 0.44 * k; chestY = 0.58 * k; chestX = 0.16 * snap;
          neckY = -0.52 * k; headY = -0.56 * k;
          rArmX = -1.48 * k; rArmZ = 1.05 * k - 0.35; rForeX = -0.14; rWristZ = -0.75 * snap;
          lArmX = -1.18 * k; lArmZ = -0.65 * k; lForeX = -0.38;
          rLegX = -0.56 * snap; rShinX = 0.54 * snap; lLegX = 0.48 * snap; lShinX = 0.28 * snap;
          wind = 1.18;
        } else if (state.comboStep === 3) {
          bodyZ = 0.28 * snap; bodyY = -0.04 * snap;
          hipsY = -0.52 * k; waistX = -0.14 * snap; chestY = -0.44 * k; chestX = -0.12 * snap;
          neckY = 0.46 * k; headY = 0.46 * k;
          rArmX = -2.25 * k; rArmZ = 0.28 * snap; rForeX = -0.12; rWristX = -0.25 * snap;
          lArmX = 0.56 * snap; lArmZ = -0.45; lForeX = -0.75;
          lLegX = -0.48 * snap; lShinX = 0.46 * snap; rLegX = 0.44 * snap; rShinX = 0.26 * snap;
          wind = 1.30;
        } else {
          const charge = t < 0.24 ? Math.sin((t / 0.24) * Math.PI * 0.5) : 0;
          bodyZ = 0.42 * snap - 0.10 * charge;
          bodyY = -0.20 * snap - 0.14 * charge;
          waistX = 0.28 * snap - 0.16 * charge;
          chestX = 0.30 * snap - 0.18 * charge;
          rArmX = -2.60 * charge - 0.65 * snap; rArmZ = 0.18 * snap; rForeX = -0.15; rWristX = 0.55 * snap;
          lArmX = -2.20 * charge - 0.85 * snap; lArmZ = -0.18 * snap; lForeX = -0.22;
          lLegX = -0.68 * snap; lShinX = 0.74 * snap; rLegX = 0.64 * snap; rShinX = 0.38 * snap;
          wind = 1.60;
        }
      } else {
        if (state.comboStep === 1) {
          bodyZ = 0.26 * snap; bodyY = -0.10 * snap;
          hipsY = -0.38 * k; waistY = -0.32 * k; waistX = 0.12 * snap;
          chestY = -0.44 * k; chestX = 0.16 * snap;
          neckY = 0.45 * k; headY = 0.50 * k;
          rClavY = 0.30 * k; rClavZ = -0.06 * snap;
          rArmX = -1.66 * k; rArmZ = 0.14 * snap; rForeX = k > 0.14 ? -0.06 : -1.55; rWristX = 0.12 * snap;
          lClavY = -0.22 * snap;
          lArmX = -0.56 * snap; lArmZ = 0.32; lForeX = -1.72; lWristX = -0.25 * snap;
          lLegX = -0.52 * snap; lShinX = 0.48 * snap;
          rLegX = 0.50 * snap; rShinX = 0.24 * snap; rFootX = 0.32 * snap; rToeX = -0.38 * snap;
          wind = 0.90 * snap + 0.18;
        } else if (state.comboStep === 2) {
          bodyZ = 0.30 * snap; bodyY = -0.12 * snap;
          hipsY = 0.46 * k; waistY = 0.38 * k; waistX = 0.14 * snap;
          chestY = 0.52 * k; chestX = 0.14 * snap; chestZ = -0.16 * snap;
          neckY = -0.48 * k; headY = -0.56 * k;
          lClavY = -0.34 * k;
          lArmX = -1.52 * k; lArmZ = -0.62 * k; lForeX = -0.48; lWristZ = 0.38 * snap;
          rClavY = 0.26 * snap;
          rArmX = 0.46 * snap; rArmZ = 0.30; rForeX = -1.46;
          rLegX = -0.54 * snap; rShinX = 0.52 * snap;
          lLegX = 0.48 * snap; lShinX = 0.28 * snap; lFootX = 0.26 * snap; lToeX = -0.34 * snap;
          wind = 1.02 * snap + 0.20;
        } else if (state.comboStep === 3) {
          bodyZ = 0.20 * snap; bodyY = 0.04 * snap;
          hipsY = -0.82 * k; waistX = -0.16 * snap; waistZ = 0.28 * snap; waistY = -0.22 * k;
          chestX = -0.20 * snap; chestZ = 0.30 * snap;
          neckY = 0.52 * k; headY = 0.52 * k; headZ = -0.28 * snap;
          rLegX = -1.84 * k; rLegZ = 0.42 * snap;
          rShinX = k > 0.22 ? 0.04 : 1.85;
          rFootX = 0.58 * snap; rToeX = 0.24 * snap;
          lLegX = 0.18 * snap; lShinX = 0.32 * snap;
          lArmX = -0.62 * snap; lArmZ = -0.78 * snap; lForeX = -1.10;
          rArmX = 0.58 * snap; rArmZ = 0.52 * snap; rForeX = -0.92;
          wind = 1.32 * snap + 0.24;
        } else {
          const charge = t < 0.24 ? Math.sin((t / 0.24) * Math.PI * 0.5) : 0;
          bodyZ = 0.40 * snap - 0.12 * charge;
          bodyY = -0.22 * charge - 0.14 * snap;
          waistX = 0.20 * snap + 0.14 * charge;
          chestX = 0.26 * snap + 0.16 * charge;
          neckX = -0.16 * snap; headX = -0.18 * snap;
          lClavY = -0.30 * snap + 0.18 * charge;
          rClavY =  0.30 * snap - 0.18 * charge;
          lArmX = -1.72 * k; lArmZ = 0.20 * snap - 0.38 * charge; lForeX = k > 0.20 ? -0.04 : -1.72;
          rArmX = -1.72 * k; rArmZ = -0.20 * snap + 0.38 * charge; rForeX = k > 0.20 ? -0.04 : -1.72;
          lWristX = -1.12 * snap; rWristX = -1.12 * snap;
          lLegX = -0.62 * (snap + charge * 0.5); lShinX = 0.68 * (snap + charge);
          rLegX = 0.60 * snap - 0.38 * charge; rShinX = 0.38 * (snap + charge); rFootX = 0.32 * snap; rToeX = -0.42 * snap;
          wind = 1.48 * snap + 0.26;
        }
      }
    } else if (state.isBlocking) {
      state.animPhase += dt * 3.0;
      const b = Math.sin(state.animPhase) * 0.015;
      bodyY = -0.14 + b;
      hipsY = -0.34;
      waistX = 0.14; waistY = -0.16;
      chestX = 0.16; chestY = -0.18;
      neckY = 0.34; headY = 0.34; headX = -0.14;

      lClavY = -0.26; rClavY = 0.26;
      lArmX = -1.18; lArmZ = 0.58; lForeX = -1.52; lWristX = -0.22;
      rArmX = -1.26; rArmZ = -0.58; rForeX = -1.48; rWristX = -0.22;

      lLegX = -0.42; lLegZ = -0.10; lShinX = 0.68; lFootX = -0.18;
      rLegX =  0.38; rLegZ =  0.10; rShinX = 0.58; rFootX =  0.12;
      wind = modeOn ? 0.45 : 0.18;
      lambda = 19;
    } else if (state.isCharging) {
      state.animPhase += dt * 16.0;
      const vib = Math.sin(state.animPhase) * 0.012;
      bodyY = -0.12 + Math.sin(state.animPhase * 0.25) * 0.02;
      bodyX = vib;
      waistX = 0.08; chestX = 0.06;
      chestScaleY = 1.03 + Math.sin(state.animPhase * 0.3) * 0.02;
      headX = 0.08;

      lClavY = -0.28; rClavY = 0.28;
      lArmX = -0.92; lArmZ = 0.52; lForeX = -1.36; lWristZ = 0.42;
      rArmX = -0.92; rArmZ = -0.52; rForeX = -1.36; rWristZ = -0.42;

      lLegX = -0.28; lLegZ = -0.18; lShinX = 0.52; lFootX = -0.16;
      rLegX = -0.28; rLegZ =  0.18; rShinX = 0.52; rFootX = -0.16;
      wind = 1.68;
      lambda = 16;
    } else if (!state.onGround && !state.onWall) {
      const vy = state.velY || 0;
      const upK = Math.max(0, Math.min(1, vy / 9.5));
      const downK = Math.max(0, Math.min(1, (-vy - 1.2) / 9.5));

      waistX = 0.12 * upK + 0.08 * downK + 0.05;
      chestX = 0.14 * upK + 0.06 * downK + 0.06;
      neckX = -0.10 * upK + 0.12 * downK;
      headX = -0.10 * upK + 0.14 * downK;

      lLegX = -0.82 * upK - 0.26 * downK - 0.18;
      lShinX = 1.25 * upK + 0.42 * downK + 0.36;
      lFootX = 0.34 * upK - 0.12 * downK;

      rLegX = 0.42 * upK + 0.14 * downK + 0.10;
      rShinX = 0.52 * upK + 0.55 * downK + 0.28;
      rFootX = 0.38 * upK - 0.08 * downK;

      lClavZ = 0.10 * upK + 0.22 * downK;
      rClavZ = -0.10 * upK - 0.22 * downK;
      lArmX = -0.95 * upK - 0.58 * downK - 0.25;
      lArmZ = -0.28 - 0.42 * downK;
      lForeX = -0.72 * upK - 0.45 * downK - 0.22;
      lWristX = -0.20;

      rArmX = 0.35 * upK - 0.58 * downK - 0.18;
      rArmZ = 0.28 + 0.42 * downK;
      rForeX = -0.62 * upK - 0.45 * downK - 0.22;
      rWristX = -0.20;

      wind = 1.08 + downK * 0.55;
      lambda = 12;
    } else if (state.mode === 'run') {
      const mr = Math.max(0.35, state.smoothMoveW);
      state.animPhase += dt * (12.4 + 3.0 * mr);
      const s = Math.sin(state.animPhase);
      const c = Math.cos(state.animPhase);
      const bounce = Math.abs(c);
      const armWave = Math.sin(state.animPhase * 2 - 0.65);
      const armSideL = Math.sin(state.animPhase - 0.45);
      const armSideR = Math.sin(state.animPhase + Math.PI - 0.45);

      bodyRotZ = -state.smoothTurn * 0.22 * mr;
      bodyY = (bounce * 0.115 - 0.085) * mr;

      hipsX = 0.08 * mr; hipsY = -s * 0.14 * mr; hipsZ = -s * 0.07 * mr;

      waistX = (0.20 + state.smoothAccel * 0.32 + bounce * 0.04) * mr;
      waistY = s * 0.09 * mr;
      chestX = (0.28 + state.smoothAccel * 0.34 - bounce * 0.03) * mr;
      chestY = s * 0.13 * mr;
      chestZ = -state.smoothTurn * 0.11 * mr;

      neckX = -(waistX + chestX) * 0.48;
      headX = -(waistX + chestX) * 0.36;
      neckY = state.smoothTurn * 0.14;
      headY = -s * 0.06 * mr + state.smoothTurn * 0.20;

      lLegX = s * 1.04 * mr;
      lShinX = Math.max(0.08, (-c * 1.12 + 0.48) * mr);
      lFootX = (c * 0.28 + Math.max(0, s) * 0.28) * mr;
      lToeX = -Math.max(0, s) * 0.52 * mr;

      rLegX = -s * 1.04 * mr;
      rShinX = Math.max(0.08, (c * 1.12 + 0.48) * mr);
      rFootX = (-c * 0.28 + Math.max(0, -s) * 0.28) * mr;
      rToeX = -Math.max(0, -s) * 0.52 * mr;

      lClavY = (0.14 + armSideL * 0.05) * mr;
      rClavY = (-0.14 - armSideR * 0.05) * mr;

      lArmX = (1.06 + armSideL * 0.18 + armWave * 0.07) * mr;
      lArmZ = (-0.24 - Math.max(0, armWave) * 0.08) * mr;
      lForeX = (-0.38 - armWave * 0.22 - armSideL * 0.10) * mr;
      lWristX = (0.18 - armWave * 0.18) * mr;

      rArmX = (1.06 + armSideR * 0.18 + armWave * 0.07) * mr;
      rArmZ = (0.24 + Math.max(0, armWave) * 0.08) * mr;
      rForeX = (-0.38 - armWave * 0.22 - armSideR * 0.10) * mr;
      rWristX = (0.18 - armWave * 0.18) * mr;

      wind = (1.24 + Math.sin(state.animPhase * 1.6) * 0.20) * mr;
      lambda = 16;
    } else if (state.mode === 'walk') {
      const mr = Math.max(0.28, state.smoothMoveW);
      state.animPhase += dt * (6.0 + 1.5 * mr);
      const s = Math.sin(state.animPhase);
      const c = Math.cos(state.animPhase);
      const armLag = Math.sin(state.animPhase - 0.35);

      bodyRotZ = -state.smoothTurn * 0.08 * mr;
      bodyX = s * 0.028 * mr;
      bodyY = (Math.abs(c) * 0.044 - 0.02) * mr;

      hipsY = -s * 0.09 * mr; hipsZ = -s * 0.05 * mr;
      waistX = (0.03 + state.smoothAccel * 0.20) * mr;
      waistY = s * 0.05 * mr;
      chestX = (0.04 + state.smoothAccel * 0.20) * mr;
      chestY = -s * 0.11 * mr;
      neckY = state.smoothTurn * 0.12;
      headY = s * 0.05 * mr + state.smoothTurn * 0.15;

      lLegX = s * 0.54 * mr;
      lShinX = Math.max(0.04, (-c * 0.54 + 0.17) * mr);
      lFootX = (c * 0.18 + Math.max(0, s) * 0.18) * mr;
      lToeX = -Math.max(0, s) * 0.38 * mr;

      rLegX = -s * 0.54 * mr;
      rShinX = Math.max(0.04, (c * 0.54 + 0.17) * mr);
      rFootX = (-c * 0.18 + Math.max(0, -s) * 0.18) * mr;
      rToeX = -Math.max(0, -s) * 0.38 * mr;

      lClavY = s * 0.08 * mr; rClavY = s * 0.08 * mr;
      lArmX = -s * 0.46 * mr; lArmZ = -0.08;
      lForeX = (-0.22 - Math.max(0, armLag) * 0.26) * mr;
      lWristX = -armLag * 0.14 * mr;

      rArmX = s * 0.46 * mr; rArmZ = 0.08;
      rForeX = (-0.22 - Math.max(0, -armLag) * 0.26) * mr;
      rWristX = armLag * 0.14 * mr;

      wind = (modeOn ? 0.50 : 0.24) + Math.sin(state.animPhase) * 0.07;
      lambda = 13;
    } else {
      state.animPhase += dt * 2.05;
      const b = Math.sin(state.animPhase);
      const slow = Math.sin(state.animPhase * 0.42);

      bodyX = slow * 0.016; bodyY = b * 0.016;
      hipsZ = -slow * 0.024; waistZ = slow * 0.018;
      waistX = 0.025 + state.smoothAccel * 0.20;
      chestX = 0.02 - b * 0.022 + state.smoothAccel * 0.18;
      chestY = 0.09; chestScaleY = 1 + b * 0.018;

      neckX = b * 0.012; headY = -0.09 + slow * 0.07; headX = b * 0.016;

      lClavZ = b * 0.04; rClavZ = -b * 0.04;
      lArmX = -0.08; lArmZ = -0.09 - b * 0.02; lForeX = -0.34 + b * 0.04; lWristX = -0.08;
      rArmX =  0.05; rArmZ =  0.09 + b * 0.02; rForeX = -0.28 + b * 0.04; rWristX = -0.06;

      lLegX = -0.06; lLegZ = -0.03; lShinX = 0.10; lFootX = -0.04;
      rLegX =  0.06; rLegZ =  0.03; rShinX = 0.08; rFootX = -0.02;
      wind = (modeOn ? 0.46 : 0.12) + b * 0.05;
      lambda = 9.5;
    }

    if (!customFlipPivot) {
      p.flipPivot.rotation.x = damp(p.flipPivot.rotation.x, 0, 16);
      p.flipPivot.rotation.z = damp(p.flipPivot.rotation.z, 0, 16);
    }

    const land = state.landSquash || 0;
    if (land > 0.01) {
      bodyY -= land * 0.19;
      waistX += land * 0.16; chestX += land * 0.16; neckX -= land * 0.14;
      lClavZ -= land * 0.12; rClavZ += land * 0.12;
      lArmZ -= land * 0.16; rArmZ += land * 0.16;
      lForeX -= land * 0.24; rForeX -= land * 0.24;
      lLegX -= land * 0.38; lShinX += land * 0.78; lFootX -= land * 0.26; lToeX += land * 0.24;
      rLegX -= land * 0.38; rShinX += land * 0.78; rFootX -= land * 0.26; rToeX += land * 0.24;
    }

    p.body.position.x = damp(p.body.position.x, bodyX, lambda);
    p.body.position.y = damp(p.body.position.y, -0.92 + bodyY, lambda);
    p.body.position.z = damp(p.body.position.z, bodyZ, lambda);
    p.body.rotation.z = damp(p.body.rotation.z, bodyRotZ, 11);
    p.body.rotation.y = directBodyRotY ? bodyRotY : damp(p.body.rotation.y, bodyRotY, lambda);

    p.hips.rotation.x = damp(p.hips.rotation.x, hipsX, lambda);
    p.hips.rotation.y = damp(p.hips.rotation.y, hipsY, lambda);
    p.hips.rotation.z = damp(p.hips.rotation.z, hipsZ, lambda);

    p.waist.rotation.x = damp(p.waist.rotation.x, waistX, lambda);
    p.waist.rotation.y = damp(p.waist.rotation.y, waistY, lambda);
    p.waist.rotation.z = damp(p.waist.rotation.z, waistZ, lambda);

    p.chest.rotation.x = damp(p.chest.rotation.x, chestX, lambda);
    p.chest.rotation.y = damp(p.chest.rotation.y, chestY, lambda);
    p.chest.rotation.z = damp(p.chest.rotation.z, chestZ, lambda);
    p.chest.scale.y = damp(p.chest.scale.y, chestScaleY, 8);

    p.neck.rotation.x = damp(p.neck.rotation.x, neckX, 12);
    p.neck.rotation.y = damp(p.neck.rotation.y, neckY, 12);
    p.head.rotation.x = damp(p.head.rotation.x, headX, 11);
    p.head.rotation.y = damp(p.head.rotation.y, headY, 12);
    p.head.rotation.z = damp(p.head.rotation.z, headZ, 11);

    p.leftArm.clavicle.rotation.y = damp(p.leftArm.clavicle.rotation.y, lClavY, lambda);
    p.leftArm.clavicle.rotation.z = damp(p.leftArm.clavicle.rotation.z, lClavZ, lambda);
    p.leftArm.upper.rotation.x = damp(p.leftArm.upper.rotation.x, lArmX, lambda);
    p.leftArm.upper.rotation.z = damp(p.leftArm.upper.rotation.z, lArmZ, lambda);
    p.leftArm.lower.rotation.x = damp(p.leftArm.lower.rotation.x, lForeX, lambda);
    p.leftArm.wrist.rotation.x = damp(p.leftArm.wrist.rotation.x, lWristX, lambda);
    p.leftArm.wrist.rotation.z = damp(p.leftArm.wrist.rotation.z, lWristZ, lambda);

    p.rightArm.clavicle.rotation.y = damp(p.rightArm.clavicle.rotation.y, rClavY, lambda);
    p.rightArm.clavicle.rotation.z = damp(p.rightArm.clavicle.rotation.z, rClavZ, lambda);
    p.rightArm.upper.rotation.x = damp(p.rightArm.upper.rotation.x, rArmX, lambda);
    p.rightArm.upper.rotation.z = damp(p.rightArm.upper.rotation.z, rArmZ, lambda);
    p.rightArm.lower.rotation.x = damp(p.rightArm.lower.rotation.x, rForeX, lambda);
    p.rightArm.wrist.rotation.x = damp(p.rightArm.wrist.rotation.x, rWristX, lambda);
    p.rightArm.wrist.rotation.z = damp(p.rightArm.wrist.rotation.z, rWristZ, lambda);

    p.leftLeg.upper.rotation.x = damp(p.leftLeg.upper.rotation.x, lLegX, lambda);
    p.leftLeg.upper.rotation.z = damp(p.leftLeg.upper.rotation.z, lLegZ, lambda);
    p.leftLeg.lower.rotation.x = damp(p.leftLeg.lower.rotation.x, lShinX, lambda);
    p.leftLeg.foot.rotation.x = damp(p.leftLeg.foot.rotation.x, lFootX, lambda);
    p.leftLeg.toe.rotation.x = damp(p.leftLeg.toe.rotation.x, lToeX, lambda);

    p.rightLeg.upper.rotation.x = damp(p.rightLeg.upper.rotation.x, rLegX, lambda);
    p.rightLeg.upper.rotation.z = damp(p.rightLeg.upper.rotation.z, rLegZ, lambda);
    p.rightLeg.lower.rotation.x = damp(p.rightLeg.lower.rotation.x, rShinX, lambda);
    p.rightLeg.foot.rotation.x = damp(p.rightLeg.foot.rotation.x, rFootX, lambda);
    p.rightLeg.toe.rotation.x = damp(p.rightLeg.toe.rotation.z, rToeX, lambda);

    const waveTime = (state.animPhase || 0) * 1.35;
    for (let i = 0; i < p.clothTails.length; i++) {
      const ct = p.clothTails[i];
      const flutter = Math.sin(waveTime + ct.phaseOff) * (0.07 + wind * 0.13);
      const swayZ = -state.smoothTurn * 0.34 * (ct.swayMul || 0.7);
      ct.upper.rotation.x = damp(ct.upper.rotation.x, ct.base + wind * ct.mult + flutter, 10);
      ct.upper.rotation.z = damp(ct.upper.rotation.z, swayZ, 8);
      if (ct.lower) {
        const lag = Math.sin(waveTime + ct.phaseOff - 1.0) * (0.10 + wind * 0.18);
        ct.lower.rotation.x = damp(ct.lower.rotation.x, wind * 0.22 + lag, 9);
        ct.lower.rotation.z = damp(ct.lower.rotation.z, swayZ * 0.75, 7);
      }
    }
  }

  window.CHAR = {
    OPTIONS,
    DEFAULT_APPEARANCE,
    createShinobi,
    disposeShinobi,
    animateShinobi
  };
})();
