((ns) => {
  let windowMaskCanvas = null;
  let rabbitCanvas = null;
  let cockpitBgCanvas = null;

  function createOffscreenCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  }

  function getWindowMaskCanvas(W, viewH) {
    if (windowMaskCanvas) return windowMaskCanvas;
    windowMaskCanvas = createOffscreenCanvas(W, viewH);
    const octx = windowMaskCanvas.getContext('2d');

    // 窓ガラス四隅の汚れグラデーション（静的要素のため初回のみ生成）
    const cornerR = 230;
    const corners = [
      [14, 10],
      [W - 14, 10],
      [14, viewH],
      [W - 14, viewH],
    ];
    for (let i = 0; i < corners.length; i++) {
      const [cx, cy] = corners[i];
      const grad = octx.createRadialGradient(cx, cy, 10, cx, cy, cornerR);
      grad.addColorStop(0, 'rgba(8, 12, 10, 0.56)');
      grad.addColorStop(0.45, 'rgba(12, 18, 15, 0.24)');
      grad.addColorStop(1, 'rgba(12, 18, 15, 0)');
      octx.fillStyle = grad;
      octx.fillRect(0, 0, W, viewH);
    }

    octx.strokeStyle = '#151f1b';
    octx.lineWidth = 22;
    octx.strokeRect(0, 0, W, viewH + 10);

    octx.fillStyle = '#192621';
    octx.fillRect(0, 0, 18, viewH);
    octx.fillRect(W - 18, 0, 18, viewH);
    return windowMaskCanvas;
  }

  function getCockpitBgCanvas(W, H, py, ph, bleed) {
    if (cockpitBgCanvas) return cockpitBgCanvas;
    cockpitBgCanvas = createOffscreenCanvas(W + bleed * 2, ph + bleed * 2);
    const bctx = cockpitBgCanvas.getContext('2d');
    bctx.translate(bleed, bleed);

    const bgGrad = bctx.createLinearGradient(0, -bleed, 0, ph + bleed);
    bgGrad.addColorStop(0, '#557d6b');
    bgGrad.addColorStop(0.14, '#3e6151');
    bgGrad.addColorStop(1, '#253c32');
    bctx.fillStyle = bgGrad;
    bctx.fillRect(-bleed, -bleed, W + bleed * 2, ph + bleed * 2);

    bctx.fillStyle = '#7fa694';
    bctx.fillRect(-bleed, 0, W + bleed * 2, 6);
    bctx.fillStyle = '#192922';
    bctx.fillRect(-bleed, 6, W + bleed * 2, 3);

    bctx.fillStyle = '#8cb09f';
    for (let x = 28; x < W; x += 62) {
      bctx.beginPath();
      bctx.arc(x, 18, 3, 0, Math.PI * 2);
      bctx.fill();
    }
    return cockpitBgCanvas;
  }

  function getCabBrightRatio(game) {
    const { GAME_STATES } = ns;
    const { state, env, train, fx } = game;
    let homeBright = 0;
    if (state !== GAME_STATES.TITLE && state !== GAME_STATES.DEPARTING) {
      const distBeforeHome = env.homeStart - train.pos;
      const distPastHome = train.pos - env.homeEnd;
      if (distPastHome > 0) {
        const t = Math.max(0, Math.min(1, 1 - distPastHome / 35));
        homeBright = t * t * (3 - 2 * t);
      } else {
        const t = Math.max(0, Math.min(1, (55 - distBeforeHome) / 65));
        homeBright = t * t * (3 - 2 * t);
      }
    }
    const flashBoost = (fx.lampFlash || 0) * 0.30;
    return Math.min(1, homeBright + flashBoost);
  }

  /**
   * 運転台窓枠と、画面右上にぶら下がるウサギのぬいぐるみ（衝動・Gの可視化）
   */
  ns.drawCabWindowAndRabbit = function drawCabWindowAndRabbit(ctx, game) {
    const { CANVAS_WIDTH, VIEW_HEIGHT } = ns;
    const W = CANVAS_WIDTH;

    ctx.drawImage(getWindowMaskCanvas(W, VIEW_HEIGHT), 0, 0);

    const anchorX = W - 92;
    const anchorY = 46;
    const brightRatio = getCabBrightRatio(game);
    const rabbitBrightness = 0.24 + brightRatio * 0.76;

    // ctx.filter を使わず小さなオフスクリーンCanvas＋source-atopで明度調整（軽量化）
    const rw = 180;
    const rh = 175;
    if (!rabbitCanvas) {
      rabbitCanvas = createOffscreenCanvas(rw, rh);
    }
    const rCtx = rabbitCanvas.getContext('2d');
    rCtx.setTransform(1, 0, 0, 1, 0, 0);
    rCtx.clearRect(0, 0, rw, rh);
    rCtx.save();
    rCtx.translate(90, 35);
    drawRabbitOnContext(rCtx, game);
    rCtx.restore();

    if (rabbitBrightness < 0.995) {
      rCtx.globalCompositeOperation = 'source-atop';
      rCtx.fillStyle = `rgba(0, 0, 0, ${(1 - rabbitBrightness).toFixed(3)})`;
      rCtx.fillRect(0, 0, rw, rh);
      rCtx.globalCompositeOperation = 'source-over';
    }

    ctx.drawImage(rabbitCanvas, anchorX - 90, anchorY - 35);
  };

  function drawRabbitOnContext(ctx, game) {
    const { fx } = game;

    // 固定金具・フックバー（車体側面に沿って斜め奥へ向かうバー）
    ctx.strokeStyle = '#52605a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-38, 10);
    ctx.lineTo(-38, -2);
    ctx.moveTo(38, -11);
    ctx.lineTo(38, -21);
    ctx.stroke();

    ctx.lineCap = 'round';
    ctx.strokeStyle = '#6c7c75';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(-44, 11);
    ctx.lineTo(44, -12);
    ctx.stroke();

    ctx.strokeStyle = '#8fa199';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-43, 9.5);
    ctx.lineTo(43, -13.5);
    ctx.stroke();
    ctx.lineCap = 'butt';

    ctx.fillStyle = '#a3b3ac';
    ctx.beginPath();
    ctx.arc(0, -0.5, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#4f5d57';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // 振り子回転
    ctx.rotate(fx.strapAngle);

    // 吊り下げ用の紐
    ctx.strokeStyle = '#d9ccb2';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(0, 2);
    ctx.lineTo(0, 38);
    ctx.stroke();

    const headY = 56;
    const bodyY = 86;
    const earLag = Math.max(-0.28, Math.min(0.28, -fx.strapVel * 0.045));

    // 斜め横向き（左斜め前向き）の長い耳（奥側・手前側）
    const drawEar = (offsetX, offsetY, baseAngle, scale = 1) => {
      ctx.save();
      ctx.translate(offsetX, headY - 11 + offsetY);
      ctx.rotate(baseAngle + earLag);
      ctx.fillStyle = '#f3ede2';
      ctx.strokeStyle = '#7e766b';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(0, -14 * scale, 5.4 * scale, 16.5 * scale, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#e8a8ad';
      ctx.beginPath();
      ctx.ellipse(-0.6, -13 * scale, 2.5 * scale, 10.5 * scale, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };
    // 奥の耳（左寄り）
    drawEar(-3, 0, -0.18, 0.92);

    // 後ろ側の丸いしっぽ（斜め横向きなので見える）
    ctx.fillStyle = '#fbf8f2';
    ctx.strokeStyle = '#7e766b';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(13.5, bodyY + 8, 5.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 奥側の手足
    ctx.fillStyle = '#e5dccb';
    ctx.strokeStyle = '#7e766b';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(-12.5, bodyY - 5, 6.2, 4.2, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(-9.5, bodyY + 16.5, 5.8, 4.5, 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 胴体（やや斜め向き）
    ctx.fillStyle = '#f3ede2';
    ctx.strokeStyle = '#7e766b';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(0.5, bodyY, 13.8, 18.2, -0.05, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // お腹のふわふわパッチ（左斜め前寄り）
    ctx.fillStyle = '#fbf8f2';
    ctx.beginPath();
    ctx.ellipse(-4.5, bodyY + 2, 7.2, 11.2, -0.08, 0, Math.PI * 2);
    ctx.fill();

    // 手前側の手足
    ctx.fillStyle = '#ebe3d5';
    ctx.strokeStyle = '#7e766b';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(5.5, bodyY - 2, 6.5, 4.5, 0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(3.5, bodyY + 17.5, 6.2, 4.8, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 頭（斜め横向きシルエット）
    ctx.fillStyle = '#f5f0e6';
    ctx.strokeStyle = '#7e766b';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(-1, headY, 17.2, 14.6, -0.06, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 手前の耳（右寄り）
    drawEar(6.5, 1, 0.24, 1.0);

    // 首元の赤いリボン（斜め前寄り）
    ctx.fillStyle = '#c94c4c';
    ctx.beginPath();
    ctx.moveTo(-4, headY + 13.5);
    ctx.lineTo(-12, headY + 10);
    ctx.lineTo(-11, headY + 17.5);
    ctx.closePath();
    ctx.moveTo(-4, headY + 13.5);
    ctx.lineTo(4, headY + 10.5);
    ctx.lineTo(4, headY + 18);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#a33636';
    ctx.beginPath();
    ctx.arc(-4, headY + 14, 3.0, 0, Math.PI * 2);
    ctx.fill();

    // ほっぺ（手前側）
    ctx.fillStyle = 'rgba(235, 145, 155, 0.48)';
    ctx.beginPath();
    ctx.arc(2.5, headY + 3.5, 3.4, 0, Math.PI * 2);
    ctx.fill();

    // ボタン目（左斜め向き：奥側は小さく端寄り、手前側は大きく中央寄り）
    ctx.fillStyle = '#231f1e';
    ctx.beginPath();
    ctx.ellipse(-12.5, headY - 1.5, 1.7, 2.2, 0, 0, Math.PI * 2);
    ctx.arc(-1.5, headY - 1.2, 2.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-13.0, headY - 2.3, 0.65, 0, Math.PI * 2);
    ctx.arc(-2.3, headY - 2.0, 0.85, 0, Math.PI * 2);
    ctx.fill();

    // 鼻と口（左斜め前）
    ctx.fillStyle = '#d8838a';
    ctx.beginPath();
    ctx.ellipse(-9.5, headY + 2, 2.2, 1.5, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#6b5e58';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-9.5, headY + 3.5);
    ctx.lineTo(-9.5, headY + 6.2);
    ctx.moveTo(-12.2, headY + 5.6);
    ctx.quadraticCurveTo(-9.2, headY + 8.0, -6.5, headY + 5.6);
    ctx.stroke();
  }

  /**
   * 下部運転台パネル全体の描画
   */
  ns.drawOldCockpitPanel = function drawOldCockpitPanel(ctx, game) {
    const { CANVAS_WIDTH, CANVAS_HEIGHT, VIEW_HEIGHT } = ns;
    const W = CANVAS_WIDTH;
    const H = CANVAS_HEIGHT;
    const py = VIEW_HEIGHT;
    const ph = H - VIEW_HEIGHT;
    const { train } = game;
    const brightRatio = getCabBrightRatio(game);

    const bleed = 14;
    ctx.drawImage(getCockpitBgCanvas(W, H, py, ph, bleed), -bleed, py - bleed);

    const kmh = (train.speed || 0) * 3.6;
    drawTepraLabel(ctx, 160, py + 36, '速度計', -0.015);
    drawAnalogGauge(ctx, 160, py + 134, 71, kmh, 0, 100, '#181c1a');

    drawTepraLabel(ctx, 640, py + 36, '圧力計', 0.012);
    drawAnalogGauge(ctx, 640, py + 134, 71, train.brakePressure || 0, 0, 100, '#d62828');

    // 戸閉ランプのハウジング・「戸閉」文字・消灯状態はパネルと一緒に暗くし、振動させる
    drawStatusLampBase(ctx, 400, py + 48, '戸閉', !train.doorOpen);

    // 駅ホームに近づくにつれて運転台を緩やかに明るくする
    const darkAlpha = 0.78 * (1 - brightRatio);
    if (darkAlpha > 0.01) {
      ctx.fillStyle = `rgba(4, 8, 6, ${darkAlpha.toFixed(3)})`;
      ctx.fillRect(-bleed, py - bleed, W + bleed * 2, ph + bleed * 2);
    }

    // 速度計・圧力計の計器内を豆電球バックライト風にぼんやりと明るく光らせる
    const backlightStrength = 0.34 * (1 - brightRatio * 0.55);
    drawGaugeBacklight(ctx, 160, py + 134, 71, backlightStrength);
    drawGaugeBacklight(ctx, 640, py + 134, 71, backlightStrength);

    // 戸閉ランプ点灯時のオレンジ発光のみ暗転オーバーレイ後に描画
    if (!train.doorOpen) {
      drawStatusLampGlow(ctx, 400, py + 48, '#ff9f1c');
    }
  };

  ns.drawAnnouncementSubtitle = function drawAnnouncementSubtitle(ctx, game, cx, topY) {
    const { GAME_STATES } = ns;
    const { state, announcement, env } = game;
    if (
      state === GAME_STATES.TITLE ||
      state === GAME_STATES.DEPARTING ||
      state === GAME_STATES.RESULT
    ) {
      return;
    }
    if (!announcement || !announcement.started) return;

    const { subtitleDelay, firstDuration, secondDuration } = ns.ANNOUNCEMENT_CONFIG;
    const t = announcement.elapsed - (subtitleDelay || 0);
    if (t < 0) return;

    let lines = null;

    if (t < firstDuration) {
      lines = [
        `まもなく ${env.stationName} です。`,
        `出口は${env.exitSide}側です。`,
      ];
    } else if (t < firstDuration + secondDuration) {
      if (env.load.code === 1) {
        lines = ['ドアから手を離して', 'お待ちください。'];
      } else if (env.load.code === 2) {
        lines = ['前の方に続いて、', '順序よくお降りください。'];
      } else {
        return;
      }
    } else {
      return;
    }

    const boxW = 312;
    const boxH = 66;
    const boxX = cx - boxW / 2;

    ctx.save();
    ctx.fillStyle = 'rgba(10, 18, 15, 0.92)';
    ctx.fillRect(boxX, topY, boxW, boxH);
    ctx.strokeStyle = 'rgba(137, 173, 156, 0.78)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(boxX + 0.5, topY + 0.5, boxW - 1, boxH - 1);

    ctx.fillStyle = '#f4f7f5';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 15px "Meiryo", "Hiragino Kaku Gothic ProN", sans-serif';
    ctx.fillText(lines[0], cx, topY + 22);
    ctx.fillText(lines[1], cx, topY + 46);
    ctx.restore();
    ctx.textBaseline = 'alphabetic';
  };

  function drawTepraLabel(ctx, cx, cy, text, tilt = 0) {
    const lw = 76;
    const lh = 22;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(tilt);

    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.fillRect(-lw / 2 + 1.5, -lh / 2 + 2, lw, lh);

    const grad = ctx.createLinearGradient(0, -lh / 2, 0, lh / 2);
    grad.addColorStop(0, '#fae04b');
    grad.addColorStop(0.5, '#f2cc26');
    grad.addColorStop(1, '#dfb518');
    ctx.fillStyle = grad;
    ctx.fillRect(-lw / 2, -lh / 2, lw, lh);

    ctx.strokeStyle = '#b59212';
    ctx.lineWidth = 1;
    ctx.strokeRect(-lw / 2 + 0.5, -lh / 2 + 0.5, lw - 1, lh - 1);

    ctx.fillStyle = '#141414';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 13px "Meiryo", "Hiragino Kaku Gothic ProN", sans-serif';
    ctx.fillText(text, 0, 1);

    ctx.restore();
    ctx.textBaseline = 'alphabetic';
  }

  function drawGaugeBacklight(ctx, cx, cy, r, strength) {
    if (strength <= 0.01) return;
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();

    const glow = ctx.createRadialGradient(cx, cy - r * 0.1, r * 0.08, cx, cy, r * 0.98);
    glow.addColorStop(0, `rgba(255, 232, 165, ${(strength * 1.15).toFixed(3)})`);
    glow.addColorStop(0.55, `rgba(255, 212, 120, ${(strength * 0.75).toFixed(3)})`);
    glow.addColorStop(1, `rgba(220, 175, 85, ${(strength * 0.22).toFixed(3)})`);
    ctx.fillStyle = glow;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
    ctx.restore();
  }

  function drawStatusLampBase(ctx, cx, cy, label, active) {
    const boxW = 54;
    const boxH = 48;
    const x0 = cx - boxW / 2;
    const y0 = cy - boxH / 2;

    // 金属ハウジング背景
    const housingGrad = ctx.createLinearGradient(x0, y0, x0, y0 + boxH);
    housingGrad.addColorStop(0, '#2a3a33');
    housingGrad.addColorStop(1, '#141e19');
    ctx.fillStyle = housingGrad;
    ctx.fillRect(x0, y0, boxW, boxH);
    ctx.strokeStyle = '#7b9b8b';
    ctx.lineWidth = 2;
    ctx.strokeRect(x0, y0, boxW, boxH);

    // 四隅の固定ビス
    ctx.fillStyle = '#92aba0';
    [
      [x0 + 5, y0 + 5],
      [x0 + boxW - 5, y0 + 5],
      [x0 + 5, y0 + boxH - 5],
      [x0 + boxW - 5, y0 + boxH - 5],
    ].forEach(([sx, sy]) => {
      ctx.beginPath();
      ctx.arc(sx, sy, 1.8, 0, Math.PI * 2);
      ctx.fill();
    });

    // ランプベゼル（金属リング）
    const bezelGrad = ctx.createLinearGradient(cx - 16, cy - 16, cx + 16, cy + 16);
    bezelGrad.addColorStop(0, '#aebbb4');
    bezelGrad.addColorStop(0.5, '#596861');
    bezelGrad.addColorStop(1, '#98a69f');
    ctx.fillStyle = bezelGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, 16.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#111815';
    ctx.beginPath();
    ctx.arc(cx, cy, 14, 0, Math.PI * 2);
    ctx.fill();

    if (!active) {
      const lensR = 12.8;
      const offGrad = ctx.createRadialGradient(cx - 2, cy - 2, 1, cx, cy, lensR);
      offGrad.addColorStop(0, '#5a4324');
      offGrad.addColorStop(0.65, '#352817');
      offGrad.addColorStop(1, '#1b150d');
      ctx.fillStyle = offGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, lensR, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, lensR, 0, Math.PI * 2);
      ctx.clip();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.20)';
      ctx.beginPath();
      ctx.ellipse(cx - 3.8, cy - 4.8, 5.2, 2.6, -0.55, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(cx, cy, lensR - 1.2, Math.PI * 0.9, Math.PI * 1.55);
      ctx.stroke();
      ctx.restore();
    }

    // 銘板風ラベル（パネルと一緒に暗転）
    ctx.fillStyle = '#d8e6df';
    ctx.textAlign = 'center';
    ctx.font = 'bold 12px monospace';
    ctx.fillText(label, cx, cy + 40);
  }

  function drawStatusLampGlow(ctx, cx, cy, onColor) {
    // 外部拡散グロー
    const outerGlow = ctx.createRadialGradient(cx, cy, 4, cx, cy, 36);
    outerGlow.addColorStop(0, 'rgba(255, 175, 45, 0.72)');
    outerGlow.addColorStop(0.5, 'rgba(255, 145, 20, 0.28)');
    outerGlow.addColorStop(1, 'rgba(255, 140, 10, 0)');
    ctx.fillStyle = outerGlow;
    ctx.beginPath();
    ctx.arc(cx, cy, 36, 0, Math.PI * 2);
    ctx.fill();

    // ランプガラスレンズ本体（点灯中）
    const lensR = 12.8;
    const litGrad = ctx.createRadialGradient(cx - 2, cy - 2, 1.5, cx, cy, lensR);
    litGrad.addColorStop(0, '#fff7d6');
    litGrad.addColorStop(0.38, '#ffbe3b');
    litGrad.addColorStop(0.82, onColor || '#ff9f1c');
    litGrad.addColorStop(1, '#c95f08');
    ctx.fillStyle = litGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, lensR, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, lensR, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = 'rgba(255, 255, 245, 0.55)';
    ctx.beginPath();
    ctx.ellipse(cx - 3.8, cy - 4.8, 5.2, 2.6, -0.55, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 245, 210, 0.5)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(cx, cy, lensR - 1.2, Math.PI * 0.9, Math.PI * 1.55);
    ctx.stroke();
    ctx.restore();
  }

  function drawAnalogGauge(ctx, cx, cy, r, val, min, max, needleColor = '#181c1a') {
    ctx.fillStyle = '#5a6268';
    ctx.beginPath();
    ctx.arc(cx, cy, r + 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c8d1d8';
    ctx.lineWidth = 3.5;
    ctx.stroke();

    ctx.fillStyle = '#efe2a8';
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();

    const startAngle = Math.PI * 0.75;
    const endAngle = Math.PI * 2.25;

    // 0の位置にのみ目印の目盛り線を描画
    ctx.strokeStyle = '#1f2924';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(
      cx + Math.cos(startAngle) * (r - 12),
      cy + Math.sin(startAngle) * (r - 12)
    );
    ctx.lineTo(
      cx + Math.cos(startAngle) * (r - 3),
      cy + Math.sin(startAngle) * (r - 3)
    );
    ctx.stroke();

    const clamped = Math.max(min, Math.min(max, val));
    const needleAng = startAngle + (endAngle - startAngle) * ((clamped - min) / (max - min));
    ctx.strokeStyle = needleColor;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(cx - Math.cos(needleAng) * 12, cy - Math.sin(needleAng) * 12);
    ctx.lineTo(cx + Math.cos(needleAng) * (r - 11), cy + Math.sin(needleAng) * (r - 11));
    ctx.stroke();

    ctx.fillStyle = '#181c1a';
    ctx.beginPath();
    ctx.arc(cx, cy, 6.5, 0, Math.PI * 2);
    ctx.fill();

    // 円形ガラスの反射・光沢オーバーレイ
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();

    // 斜めに入るガラスの光沢帯
    const shineGrad = ctx.createLinearGradient(cx - r, cy - r, cx + r * 0.6, cy + r * 0.6);
    shineGrad.addColorStop(0, 'rgba(255, 255, 255, 0.34)');
    shineGrad.addColorStop(0.45, 'rgba(255, 255, 255, 0.14)');
    shineGrad.addColorStop(0.55, 'rgba(255, 255, 255, 0.02)');
    shineGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = shineGrad;
    ctx.beginPath();
    ctx.ellipse(cx - r * 0.18, cy - r * 0.25, r * 0.95, r * 0.58, -0.42, 0, Math.PI * 2);
    ctx.fill();

    // ガラス外周の内側シャドウ・縁の光沢
    const rimGrad = ctx.createRadialGradient(cx, cy, r * 0.72, cx, cy, r);
    rimGrad.addColorStop(0, 'rgba(0, 0, 0, 0)');
    rimGrad.addColorStop(1, 'rgba(18, 26, 22, 0.20)');
    ctx.fillStyle = rimGrad;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.38)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, r - 2, Math.PI * 0.95, Math.PI * 1.55);
    ctx.stroke();

    ctx.restore();
  }
})(window.SubwayGame = window.SubwayGame || {});
