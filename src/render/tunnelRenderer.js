((ns) => {
  /**
   * トンネル・ホーム・レール・信号・乗客・停止位置目標の擬似3D描画
   */
  ns.drawTunnelView = function drawTunnelView(ctx, game) {
    const { CANVAS_WIDTH, VIEW_HEIGHT, GAME_STATES } = ns;
    const { state, env, train, fx } = game;
    const W = CANVAS_WIDTH;

    const isIdleView = state === GAME_STATES.TITLE || state === GAME_STATES.DEPARTING;

    const bgTint = isIdleView ? '#0d1311' : (env.visibility.tint || '#0d1311');
    ctx.fillStyle = bgTint;
    ctx.fillRect(0, 0, W, VIEW_HEIGHT);

    const slopeOffsetY = isIdleView ? 0 : -env.slope.code * 18;
    const swayX =
      isIdleView || state === GAME_STATES.RESULT
        ? 0
        : Math.sin(train.pos * 0.14) * 5;
    const vx = W / 2 + swayX + fx.shakeX;
    const vy = VIEW_HEIGHT * 0.45 + slopeOffsetY + fx.pitchY + fx.shakeY;

    const FOV = 280;
    const TUNNEL_W = 2.6;
    const TUNNEL_H_TOP = 2.3;
    const TUNNEL_H_BOT = 1.65;

    const basePos = isIdleView ? 0 : train.pos;
    const useCurve = Boolean(!isIdleView && env.isCurve && env.track && ns.sampleTrack);
    const camPt = useCurve ? ns.sampleTrack(env.track, basePos) : null;
    const cosCamT = camPt ? Math.cos(camPt.theta) : 1;
    const sinCamT = camPt ? Math.sin(camPt.theta) : 0;
    const cosCamP = camPt ? camPt.cosPhi : 1;
    const sinCamP = camPt ? camPt.sinPhi : 0;

    function proj(x, y, z) {
      if (!useCurve) {
        const s = FOV / Math.max(0.5, z);
        return { x: vx + x * s, y: vy - y * s, s };
      }
      const pt = ns.sampleTrack(env.track, basePos + z);
      const rx = x * pt.cosPhi + y * pt.sinPhi;
      const ry = y * pt.cosPhi - x * pt.sinPhi;
      const wx = pt.x + pt.nx * rx;
      const wy = ry;
      const wz = pt.z + pt.nz * rx;

      const dx = wx - camPt.x;
      const dz = wz - camPt.z;
      const localX0 = dx * cosCamT - dz * sinCamT;
      const localZ = dx * sinCamT + dz * cosCamT;
      const localX = localX0 * cosCamP - wy * sinCamP;
      const localY = wy * cosCamP + localX0 * sinCamP;

      const s = FOV / Math.max(0.5, localZ);
      return { x: vx + localX * s, y: vy - localY * s, s };
    }

    const GRID_STEP = 7;
    const SUB_STEPS = 3;
    const SLEEPER_STEP = GRID_STEP / SUB_STEPS;
    const STEP = useCurve ? (env.isSharpCurve ? 3.5 : 4.5) : GRID_STEP;
    const FAR_Z = 210;
    const startIdx = Math.floor((basePos + FAR_Z) / STEP);
    const endIdx = Math.floor((basePos + 1.2) / STEP);
    const isRightPlatform = env.platformSide === 'right';
    const sideSign = isRightPlatform ? 1 : -1;
    const theme = env.stationTheme || ns.STATION_THEMES[0];
    const homeSpan = Math.max(1, env.homeEnd - env.homeStart);
    const pTopY = -0.55;
    const pWallX = sideSign * 4.4;
    const pEdgeX = sideSign * 1.45;
    const oppWallX = -sideSign * (TUNNEL_W - 0.04);
    const oppBoardZs = [0.25, 0.50, 0.75].map((ratio) => env.homeStart + homeSpan * ratio);
    const exitWorldZ = env.homeStart + homeSpan * 0.52;
    const stopTargetPos = env.homeStart + homeSpan * 0.8;

    function drawHomeEndCap(zCap, depthFade) {
      const topH = 2.8;
      const capTunnelWall = proj(sideSign * TUNNEL_W, topH, zCap);
      const capTunnelBot = proj(sideSign * TUNNEL_W, -TUNNEL_H_BOT, zCap);
      const capHomeWallTop = proj(pWallX, topH, zCap);
      const capHomeWallBot = proj(pWallX, -TUNNEL_H_BOT, zCap);
      ctx.fillStyle = `rgba(${Math.round(theme.oppWall[0] * depthFade)}, ${Math.round(theme.oppWall[1] * depthFade)}, ${Math.round(theme.oppWall[2] * depthFade)}, 0.98)`;
      ctx.beginPath();
      ctx.moveTo(capTunnelWall.x, capTunnelWall.y);
      ctx.lineTo(capHomeWallTop.x, capHomeWallTop.y);
      ctx.lineTo(capHomeWallBot.x, capHomeWallBot.y);
      ctx.lineTo(capTunnelBot.x, capTunnelBot.y);
      ctx.closePath();
      ctx.fill();

      const capDeckWall = proj(pWallX, pTopY, zCap);
      const capDeckEdge = proj(pEdgeX, pTopY, zCap);
      const capDeckBotEdge = proj(pEdgeX, -TUNNEL_H_BOT, zCap);
      const capDeckBotWall = proj(pWallX, -TUNNEL_H_BOT, zCap);
      ctx.fillStyle = `rgba(${Math.round(theme.edgeSide[0] * depthFade)}, ${Math.round(theme.edgeSide[1] * depthFade)}, ${Math.round(theme.edgeSide[2] * depthFade)}, 1)`;
      ctx.beginPath();
      ctx.moveTo(capDeckWall.x, capDeckWall.y);
      ctx.lineTo(capDeckEdge.x, capDeckEdge.y);
      ctx.lineTo(capDeckBotEdge.x, capDeckBotEdge.y);
      ctx.lineTo(capDeckBotWall.x, capDeckBotWall.y);
      ctx.closePath();
      ctx.fill();
    }

    function drawOppositeBoard(boardWorldZ) {
      const centerZ = boardWorldZ - basePos;
      const zF = centerZ + 2.1;
      const zN = Math.max(1.2, centerZ - 2.1);
      if (zF <= 1.5 || zN >= 165) return;

      const fade = Math.max(0.22, Math.min(1, 1 - zN / 165));
      const sFT = proj(oppWallX, 1.25, zF);
      const sNT = proj(oppWallX, 1.25, zN);
      const sNB = proj(oppWallX, 0.48, zN);
      const sFB = proj(oppWallX, 0.48, zF);

      ctx.fillStyle = `rgba(${Math.round(238 * fade)}, ${Math.round(242 * fade)}, ${Math.round(238 * fade)}, 0.96)`;
      ctx.beginPath();
      ctx.moveTo(sFT.x, sFT.y);
      ctx.lineTo(sNT.x, sNT.y);
      ctx.lineTo(sNB.x, sNB.y);
      ctx.lineTo(sFB.x, sFB.y);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = `rgba(${Math.round(52 * fade)}, ${Math.round(64 * fade)}, ${Math.round(58 * fade)}, 0.9)`;
      ctx.lineWidth = Math.max(1, 0.03 * sNT.s);
      ctx.stroke();

      // 駅名標ダミーの帯ライン（薄ピンク）
      const bFT = proj(oppWallX, 0.92, zF);
      const bNT = proj(oppWallX, 0.92, zN);
      const bNB = proj(oppWallX, 0.80, zN);
      const bFB = proj(oppWallX, 0.80, zF);
      ctx.fillStyle = `rgba(${Math.round(236 * fade)}, ${Math.round(166 * fade)}, ${Math.round(192 * fade)}, 0.95)`;
      ctx.beginPath();
      ctx.moveTo(bFT.x, bFT.y);
      ctx.lineTo(bNT.x, bNT.y);
      ctx.lineTo(bNB.x, bNB.y);
      ctx.lineTo(bFB.x, bFB.y);
      ctx.closePath();
      ctx.fill();
    }

    function drawExitPassage() {
      const exitZ = exitWorldZ - basePos;
      const gateFarZ = exitZ + 2.2;
      const gateNearZ = Math.max(1.2, exitZ - 2.2);
      if (gateFarZ <= 1.5 || gateNearZ >= 150) return;

      const exitFade = Math.max(0.2, Math.min(1, 1 - gateNearZ / 150));

      // 1. サイン横の出口通路・階段口（壁側）
      const gWallX = sideSign * 4.38;
      const gTopY = 1.65;
      const gBotY = -0.55;
      const gNT = proj(gWallX, gTopY, gateNearZ);
      const gFT = proj(gWallX, gTopY, gateFarZ);
      const gFB = proj(gWallX, gBotY, gateFarZ);
      const gNB = proj(gWallX, gBotY, gateNearZ);

      ctx.fillStyle = `rgba(18, 24, 21, ${0.95 * exitFade})`;
      ctx.beginPath();
      ctx.moveTo(gNT.x, gNT.y);
      ctx.lineTo(gFT.x, gFT.y);
      ctx.lineTo(gFB.x, gFB.y);
      ctx.lineTo(gNB.x, gNB.y);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = `rgba(${Math.round(95 * exitFade)}, ${Math.round(115 * exitFade)}, ${Math.round(105 * exitFade)}, 0.9)`;
      ctx.lineWidth = Math.max(1.5, 0.08 * gNT.s);
      ctx.stroke();

      // 階段・奥のほのかな明かり
      const stepMidZ = Math.max(1.25, exitZ + 0.5);
      const stepMid = proj(gWallX, 0.35, stepMidZ);
      ctx.fillStyle = `rgba(255, 225, 140, ${0.22 * exitFade})`;
      ctx.beginPath();
      ctx.arc(stepMid.x, stepMid.y, Math.max(2, 0.45 * stepMid.s), 0, Math.PI * 2);
      ctx.fill();

      for (let s = 1; s <= 4; s++) {
        const sy = gBotY + s * 0.22;
        const stepNear = Math.min(gateFarZ - 0.1, gateNearZ + s * 0.35);
        const stepFar = Math.max(stepNear + 0.05, gateFarZ - 0.2);
        const sn = proj(gWallX, sy, stepNear);
        const sf = proj(gWallX, sy, stepFar);
        ctx.strokeStyle = `rgba(${Math.round(70 * exitFade)}, ${Math.round(78 * exitFade)}, ${Math.round(72 * exitFade)}, 0.85)`;
        ctx.lineWidth = Math.max(1, 0.04 * sn.s);
        ctx.beginPath();
        ctx.moveTo(sn.x, sn.y);
        ctx.lineTo(sf.x, sf.y);
        ctx.stroke();
      }
    }

    function drawExitSign() {
      const exitZ = exitWorldZ - basePos;
      if (exitZ <= 1.5 || exitZ >= 150) return;

      const exitFade = Math.max(0.2, Math.min(1, 1 - exitZ / 150));

      // 2. 上部の黄色い吊り下げサイン（左右ホームどちらでも吊りワイヤーが交差しないよう計算）
      const signCenterX = sideSign * 2.75;
      const signCenter = proj(signCenterX, 1.95, exitZ);
      const ceilL = proj(signCenterX - 0.5, 2.8, exitZ);
      const ceilR = proj(signCenterX + 0.5, 2.8, exitZ);
      const sw = Math.max(16, 1.48 * signCenter.s);
      const sh = Math.max(6, 0.44 * signCenter.s);

      ctx.strokeStyle = `rgba(90, 105, 98, ${exitFade})`;
      ctx.lineWidth = Math.max(1, 0.04 * signCenter.s);
      ctx.beginPath();
      ctx.moveTo(ceilL.x, ceilL.y);
      ctx.lineTo(signCenter.x - sw * 0.32, signCenter.y - sh / 2);
      ctx.moveTo(ceilR.x, ceilR.y);
      ctx.lineTo(signCenter.x + sw * 0.32, signCenter.y - sh / 2);
      ctx.stroke();

      ctx.fillStyle = `rgba(244, 204, 38, ${Math.min(0.98, exitFade * 1.1)})`;
      ctx.fillRect(signCenter.x - sw / 2, signCenter.y - sh / 2, sw, sh);
      ctx.strokeStyle = `rgba(20, 20, 20, ${exitFade})`;
      ctx.lineWidth = Math.max(1, 0.03 * signCenter.s);
      ctx.strokeRect(signCenter.x - sw / 2, signCenter.y - sh / 2, sw, sh);
    }

    function drawPassenger(ps) {
      const pz = ps.z - basePos;
      if (pz <= 2.0 || pz >= 150) return;
      const base = proj(sideSign * (2.05 + ps.xOffset), -0.55, pz);
      const h = 1.45 * ps.height * base.s;
      const w = 0.36 * base.s;
      const alpha = Math.max(0.15, Math.min(0.72, 1 - pz / 150));
      ctx.fillStyle = `rgba(22, 30, 26, ${alpha})`;
      ctx.fillRect(base.x - w / 2, base.y - h * 0.78, w, h * 0.78);
      ctx.beginPath();
      ctx.arc(base.x, base.y - h * 0.88, w * 0.42, 0, Math.PI * 2);
      ctx.fill();
    }

    function drawStopBoard() {
      const stopBoardZ = stopTargetPos - basePos;
      if (stopBoardZ <= 1.5 || stopBoardZ >= 78) return;
      const stopX = -sideSign * 1.95;
      const sb = proj(stopX, -0.15, stopBoardZ);
      const sbFoot = proj(stopX, -TUNNEL_H_BOT, stopBoardZ);
      const halfDiag = Math.max(5, 0.34 * sb.s);
      ctx.strokeStyle = '#5c6b64';
      ctx.lineWidth = Math.max(1.5, 0.06 * sb.s);
      ctx.beginPath();
      ctx.moveTo(sb.x, sb.y);
      ctx.lineTo(sbFoot.x, sbFoot.y);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(sb.x, sb.y - halfDiag);
      ctx.lineTo(sb.x + halfDiag, sb.y);
      ctx.lineTo(sb.x, sb.y + halfDiag);
      ctx.lineTo(sb.x - halfDiag, sb.y);
      ctx.closePath();
      ctx.fillStyle = '#1d75d8';
      ctx.fill();
      ctx.strokeStyle = '#e8f1ff';
      ctx.lineWidth = Math.max(1, 0.05 * sb.s);
      ctx.stroke();
    }

    function drawRailSegment(segNear, segFar, segIsHome, drawSleeper, drawBracket) {
      const subZFar = segFar - basePos;
      const subZNear = Math.max(1.2, segNear - basePos);
      if (subZFar <= 1.2 || subZFar <= subZNear + 0.001) return;

      const subFade = Math.max(0.05, Math.min(1, 1 - subZNear / FAR_Z));

      if (drawSleeper && segNear - basePos > 1.2) {
        const slL = proj(-0.95, -TUNNEL_H_BOT + 0.02, subZNear);
        const slR = proj(0.95, -TUNNEL_H_BOT + 0.02, subZNear);
        ctx.strokeStyle = `rgba(${Math.round(52 * subFade)}, ${Math.round(48 * subFade)}, ${Math.round(44 * subFade)}, 0.55)`;
        ctx.lineWidth = Math.max(1, 0.16 * slL.s);
        ctx.beginPath();
        ctx.moveTo(slL.x, slL.y);
        ctx.lineTo(slR.x, slR.y);
        ctx.stroke();
      }

      const railNearL = proj(-0.62, -TUNNEL_H_BOT, subZNear);
      const railFarL = proj(-0.62, -TUNNEL_H_BOT, subZFar);
      const railNearR = proj(0.62, -TUNNEL_H_BOT, subZNear);
      const railFarR = proj(0.62, -TUNNEL_H_BOT, subZFar);
      const headlightNear = Math.pow(Math.max(0, 1 - subZNear / 24), 1.8);
      const homeRailFactor = segIsHome ? Math.max(0.28, subFade * 0.92) : 0;
      const darkBase = 0.06 * subFade;
      const railAlpha = Math.min(0.95, Math.max(darkBase, headlightNear * 0.95, homeRailFactor));
      const rCol = segIsHome ? 170 : Math.round(125 + headlightNear * 105);
      const gCol = segIsHome ? 195 : Math.round(145 + headlightNear * 100);
      const bCol = segIsHome ? 182 : Math.round(135 + headlightNear * 95);
      ctx.strokeStyle = `rgba(${rCol}, ${gCol}, ${bCol}, ${railAlpha.toFixed(3)})`;
      ctx.lineWidth = Math.max(1.2, Math.min(3.8, 0.08 * railNearL.s));
      ctx.beginPath();
      ctx.moveTo(railFarL.x, railFarL.y);
      ctx.lineTo(railNearL.x, railNearL.y);
      ctx.moveTo(railFarR.x, railFarR.y);
      ctx.lineTo(railNearR.x, railNearR.y);
      ctx.stroke();

      // サードレール（集電用第三軌条：ホームと反対側の線路隅に設置）
      const thirdX = -sideSign * 1.38;
      const thirdY = -TUNNEL_H_BOT + 0.16;
      const thirdNear = proj(thirdX, thirdY, subZNear);
      const thirdFar = proj(thirdX, thirdY, subZFar);

      if (drawBracket && segNear - basePos > 1.2) {
        const bracketBase = proj(-sideSign * 0.95, -TUNNEL_H_BOT + 0.02, subZNear);
        ctx.strokeStyle = `rgba(${Math.round(74 * subFade)}, ${Math.round(62 * subFade)}, ${Math.round(52 * subFade)}, 0.80)`;
        ctx.lineWidth = Math.max(1.2, 0.06 * thirdNear.s);
        ctx.beginPath();
        ctx.moveTo(bracketBase.x, bracketBase.y);
        ctx.lineTo(thirdNear.x, thirdNear.y);
        ctx.stroke();
      }

      // 防護カバー（茶褐色）＋集電面（金属光沢）
      const coverAlpha = Math.min(0.92, Math.max(0.10 * subFade, headlightNear * 0.85, homeRailFactor * 0.9));
      ctx.strokeStyle = `rgba(${Math.round(118 * subFade + headlightNear * 45)}, ${Math.round(78 * subFade + headlightNear * 30)}, ${Math.round(44 * subFade + headlightNear * 18)}, ${coverAlpha.toFixed(3)})`;
      ctx.lineWidth = Math.max(2.0, Math.min(5.5, 0.12 * thirdNear.s));
      ctx.beginPath();
      ctx.moveTo(thirdFar.x, thirdFar.y);
      ctx.lineTo(thirdNear.x, thirdNear.y);
      ctx.stroke();

      const thirdTopNear = proj(thirdX, thirdY + 0.03, subZNear);
      const thirdTopFar = proj(thirdX, thirdY + 0.03, subZFar);
      ctx.strokeStyle = `rgba(${rCol}, ${gCol}, ${bCol}, ${(railAlpha * 0.85).toFixed(3)})`;
      ctx.lineWidth = Math.max(1.0, Math.min(2.6, 0.05 * thirdNear.s));
      ctx.beginPath();
      ctx.moveTo(thirdTopFar.x, thirdTopFar.y);
      ctx.lineTo(thirdTopNear.x, thirdTopNear.y);
      ctx.stroke();
    }

    const drawnOppBoards = new Set();
    let drawnExitPassage = false;

    function drawSlice(sNear, sFar, isHome) {
      const zFar = sFar - basePos;
      const zNear = Math.max(1.2, sNear - basePos);
      if (zFar <= 1.2 || zFar <= zNear + 0.001) return;

      const depthFade = Math.max(0.05, Math.min(1, 1 - zNear / FAR_Z));
      const leftW = isHome && !isRightPlatform ? 4.4 : TUNNEL_W;
      const rightW = isHome && isRightPlatform ? 4.4 : TUNNEL_W;
      const topH = isHome ? 2.8 : TUNNEL_H_TOP;

      const fTL = proj(-leftW, topH, zFar);
      const fTR = proj(rightW, topH, zFar);
      const fBR = proj(rightW, -TUNNEL_H_BOT, zFar);
      const fBL = proj(-leftW, -TUNNEL_H_BOT, zFar);

      const nTL = proj(-leftW, topH, zNear);
      const nTR = proj(rightW, topH, zNear);
      const nBR = proj(rightW, -TUNNEL_H_BOT, zNear);
      const nBL = proj(-leftW, -TUNNEL_H_BOT, zNear);

      const firstGridIdx = Math.ceil((sNear - 0.0001) / GRID_STEP);
      const lastGridIdx = Math.floor((sFar - 0.0001) / GRID_STEP);

      if (isHome) {
        const sMid = (sNear + sFar) * 0.5;
        const homeProgress = (sMid - env.homeStart) / homeSpan;
        const isDirtyZone = homeProgress < 0.2 || homeProgress > 0.8;
        const dirtyFactor = isDirtyZone ? 0.74 : 1.0;

        // 奥側（ホーム終端）の断面・妻壁を塞ぐ
        if (Math.abs(sFar - env.homeEnd) < 0.001 && zFar > 1.2) {
          const farFade = Math.max(0.05, Math.min(1, 1 - zFar / FAR_Z));
          drawHomeEndCap(zFar, farFade * 0.74);
        }

        ctx.fillStyle = `rgba(${Math.round(theme.ceiling[0] * depthFade * dirtyFactor)}, ${Math.round(theme.ceiling[1] * depthFade * dirtyFactor)}, ${Math.round(theme.ceiling[2] * depthFade * dirtyFactor)}, 0.95)`;
        ctx.beginPath();
        ctx.moveTo(fTL.x, fTL.y);
        ctx.lineTo(fTR.x, fTR.y);
        ctx.lineTo(nTR.x, nTR.y);
        ctx.lineTo(nTL.x, nTL.y);
        ctx.closePath();
        ctx.fill();

        const wallGridIdx = Math.floor(sMid / GRID_STEP);
        const wallShade = (wallGridIdx % 2 === 0 ? 1.0 : 0.88) * dirtyFactor;
        const hw = isDirtyZone ? theme.homeWallDirty : theme.homeWall;
        const homeWallColor = `rgba(${Math.round(hw[0] * depthFade * wallShade)}, ${Math.round(hw[1] * depthFade * wallShade)}, ${Math.round(hw[2] * depthFade * wallShade)}, 0.96)`;
        const oppWallColor = `rgba(${Math.round(theme.oppWall[0] * depthFade * dirtyFactor)}, ${Math.round(theme.oppWall[1] * depthFade * dirtyFactor)}, ${Math.round(theme.oppWall[2] * depthFade * dirtyFactor)}, 0.96)`;

        ctx.fillStyle = isRightPlatform ? oppWallColor : homeWallColor;
        ctx.beginPath();
        ctx.moveTo(fTL.x, fTL.y);
        ctx.lineTo(fBL.x, fBL.y);
        ctx.lineTo(nBL.x, nBL.y);
        ctx.lineTo(nTL.x, nTL.y);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = isRightPlatform ? homeWallColor : oppWallColor;
        ctx.beginPath();
        ctx.moveTo(fTR.x, fTR.y);
        ctx.lineTo(fBR.x, fBR.y);
        ctx.lineTo(nBR.x, nBR.y);
        ctx.lineTo(nTR.x, nTR.y);
        ctx.closePath();
        ctx.fill();

        const fP1 = proj(pWallX, pTopY, zFar);
        const fP2 = proj(pEdgeX, pTopY, zFar);
        const nP1 = proj(pWallX, pTopY, zNear);
        const nP2 = proj(pEdgeX, pTopY, zNear);
        const fPB = proj(pEdgeX, -TUNNEL_H_BOT, zFar);
        const nPB = proj(pEdgeX, -TUNNEL_H_BOT, zNear);

        const dc = isDirtyZone ? theme.deckDirty : theme.deck;
        ctx.fillStyle = `rgba(${Math.round(dc[0] * depthFade)}, ${Math.round(dc[1] * depthFade)}, ${Math.round(dc[2] * depthFade)}, 1)`;
        ctx.beginPath();
        ctx.moveTo(fP1.x, fP1.y);
        ctx.lineTo(fP2.x, fP2.y);
        ctx.lineTo(nP2.x, nP2.y);
        ctx.lineTo(nP1.x, nP1.y);
        ctx.closePath();
        ctx.fill();

        // 最も線路側の細線（白線：縁から内側の 0.08〜0.14、全長に描画）
        const fWOuter = proj(pEdgeX + sideSign * 0.08, pTopY, zFar);
        const nWOuter = proj(pEdgeX + sideSign * 0.08, pTopY, zNear);
        const fWInner = proj(pEdgeX + sideSign * 0.14, pTopY, zFar);
        const nWInner = proj(pEdgeX + sideSign * 0.14, pTopY, zNear);
        ctx.fillStyle = `rgba(${Math.round(238 * depthFade * dirtyFactor)}, ${Math.round(242 * depthFade * dirtyFactor)}, ${Math.round(238 * depthFade * dirtyFactor)}, 0.94)`;
        ctx.beginPath();
        ctx.moveTo(fWInner.x, fWInner.y);
        ctx.lineTo(fWOuter.x, fWOuter.y);
        ctx.lineTo(nWOuter.x, nWOuter.y);
        ctx.lineTo(nWInner.x, nWInner.y);
        ctx.closePath();
        ctx.fill();

        // そのさらに内側に太めの黄色い線（0.22〜0.45、汚いエリアには描画しない）
        if (!isDirtyZone) {
          const fYOuter = proj(pEdgeX + sideSign * 0.22, pTopY, zFar);
          const nYOuter = proj(pEdgeX + sideSign * 0.22, pTopY, zNear);
          const fYInner = proj(pEdgeX + sideSign * 0.45, pTopY, zFar);
          const nYInner = proj(pEdgeX + sideSign * 0.45, pTopY, zNear);
          ctx.fillStyle = `rgba(${Math.round(240 * depthFade)}, ${Math.round(198 * depthFade)}, ${Math.round(52 * depthFade)}, 0.96)`;
          ctx.beginPath();
          ctx.moveTo(fYInner.x, fYInner.y);
          ctx.lineTo(fYOuter.x, fYOuter.y);
          ctx.lineTo(nYOuter.x, nYOuter.y);
          ctx.lineTo(nYInner.x, nYInner.y);
          ctx.closePath();
          ctx.fill();
        }

        ctx.fillStyle = `rgba(${Math.round(theme.edgeSide[0] * depthFade * dirtyFactor)}, ${Math.round(theme.edgeSide[1] * depthFade * dirtyFactor)}, ${Math.round(theme.edgeSide[2] * depthFade * dirtyFactor)}, 1)`;
        ctx.beginPath();
        ctx.moveTo(fP2.x, fP2.y);
        ctx.lineTo(fPB.x, fPB.y);
        ctx.lineTo(nPB.x, nPB.y);
        ctx.lineTo(nP2.x, nP2.y);
        ctx.closePath();
        ctx.fill();

        // 汚れた両端エリアでは天井照明も少し暗く（または間引き）する（7mピッチ固定）
        for (let gIdx = lastGridIdx; gIdx >= firstGridIdx; gIdx--) {
          const gZ = gIdx * GRID_STEP;
          const zGrid = gZ - basePos;
          if (zGrid <= 1.2) continue;
          const gFade = Math.max(0.05, Math.min(1, 1 - zGrid / FAR_Z));
          if (!isDirtyZone || gIdx % 2 === 0) {
            const l1 = proj(sideSign * 2.4, topH - 0.05, zGrid);
            const l2 = proj(sideSign * 1.2, topH - 0.05, zGrid);
            ctx.strokeStyle = `rgba(255, 250, 225, ${Math.min(1, gFade * (isDirtyZone ? 0.65 : 1.25))})`;
            ctx.lineWidth = Math.max(1.5, 4.5 * (FOV / zGrid) * 0.035);
            ctx.beginPath();
            ctx.moveTo(l1.x, l1.y);
            ctx.lineTo(l2.x, l2.y);
            ctx.stroke();
          }
        }

        // ホーム内の壁面・構造物・乗客を奥行き（スライス）順に描画して柱貫通・壁面食われ・手前消失を防止
        oppBoardZs.forEach((bz, bIdx) => {
          if (drawnOppBoards.has(bIdx)) return;
          if (bz + 2.1 <= basePos + 1.5) return;
          const anchorZ = Math.max(
            env.homeStart,
            Math.min(bz + 2.1, Math.max(bz - 2.1, basePos + 1.25))
          );
          if (anchorZ >= sNear && anchorZ <= sFar) {
            drawnOppBoards.add(bIdx);
            drawOppositeBoard(bz);
          }
        });

        if (!drawnExitPassage && exitWorldZ + 2.2 > basePos + 1.5) {
          const exitAnchorZ = Math.max(
            env.homeStart,
            Math.min(exitWorldZ + 2.2, Math.max(exitWorldZ - 2.2, basePos + 1.25))
          );
          if (exitAnchorZ >= sNear && exitAnchorZ <= sFar) {
            drawnExitPassage = true;
            drawExitPassage();
          }
        }

        if (exitWorldZ > sNear && exitWorldZ <= sFar) {
          drawExitSign();
        }

        for (let pi = 0; pi < env.passengers.length; pi++) {
          const ps = env.passengers[pi];
          if (ps.z > sNear && ps.z <= sFar) {
            drawPassenger(ps);
          }
        }

        // 柱（7mピッチの偶数位置＝14m間隔で配置し、円柱もカント角に追従）
        for (let gIdx = lastGridIdx; gIdx >= firstGridIdx; gIdx--) {
          if (gIdx % 2 !== 0) continue;
          const gZ = gIdx * GRID_STEP;
          const zGrid = gZ - basePos;
          if (zGrid <= 1.2) continue;
          const gFade = Math.max(0.05, Math.min(1, 1 - zGrid / FAR_Z));
          const colTop = proj(sideSign * 2.9, topH, zGrid);
          const colBot = proj(sideSign * 2.9, pTopY, zGrid);
          const pc = theme.pillarColor;
          if (theme.pillarType === 'round') {
            const pw = Math.max(4, 0.38 * colTop.s);
            const dx = colBot.x - colTop.x;
            const dy = colBot.y - colTop.y;
            const colLen = Math.hypot(dx, dy);
            const colAngle = Math.atan2(dy, dx) - Math.PI / 2;

            ctx.save();
            ctx.translate(colTop.x, colTop.y);
            ctx.rotate(colAngle);

            ctx.fillStyle = `rgba(${Math.round(pc[0] * gFade * dirtyFactor)}, ${Math.round(pc[1] * gFade * dirtyFactor)}, ${Math.round(pc[2] * gFade * dirtyFactor)}, 0.96)`;
            ctx.fillRect(-pw / 2, 0, pw, colLen);

            // 円柱の立体感を出すハイライト帯
            const hl = theme.pillarHighlight;
            ctx.fillStyle = `rgba(${Math.round(hl[0] * gFade * dirtyFactor)}, ${Math.round(hl[1] * gFade * dirtyFactor)}, ${Math.round(hl[2] * gFade * dirtyFactor)}, 0.88)`;
            ctx.fillRect(-pw / 2 + pw * 0.22, 0, pw * 0.28, colLen);

            // 底面の円形ベース感
            ctx.beginPath();
            ctx.ellipse(0, colLen, pw / 2, Math.max(1.5, pw * 0.22), 0, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${Math.round(pc[0] * gFade * 0.78)}, ${Math.round(pc[1] * gFade * 0.78)}, ${Math.round(pc[2] * gFade * 0.78)}, 0.96)`;
            ctx.fill();

            ctx.restore();
          } else {
            ctx.strokeStyle = `rgba(${Math.round(pc[0] * gFade * dirtyFactor)}, ${Math.round(pc[1] * gFade * dirtyFactor)}, ${Math.round(pc[2] * gFade * dirtyFactor)}, 0.95)`;
            ctx.lineWidth = Math.max(2, 0.28 * colTop.s);
            ctx.beginPath();
            ctx.moveTo(colTop.x, colTop.y);
            ctx.lineTo(colBot.x, colBot.y);
            ctx.stroke();
          }
        }

        // 進入側（ホーム始端）の断面・妻壁を塞ぐ
        if (Math.abs(sNear - env.homeStart) < 0.001 && sNear - basePos > 1.2) {
          drawHomeEndCap(zNear, depthFade);
        }
      } else {
        // トンネル区間の内壁・天井・床を不透明ポリゴンで塗りつぶし、カーブ内側から先の景色が透けるのを防ぐ
        ctx.fillStyle = bgTint;
        ctx.beginPath();
        ctx.moveTo(fTL.x, fTL.y);
        ctx.lineTo(fBL.x, fBL.y);
        ctx.lineTo(nBL.x, nBL.y);
        ctx.lineTo(nTL.x, nTL.y);
        ctx.closePath();
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(fTR.x, fTR.y);
        ctx.lineTo(fBR.x, fBR.y);
        ctx.lineTo(nBR.x, nBR.y);
        ctx.lineTo(nTR.x, nTR.y);
        ctx.closePath();
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(fTL.x, fTL.y);
        ctx.lineTo(fTR.x, fTR.y);
        ctx.lineTo(nTR.x, nTR.y);
        ctx.lineTo(nTL.x, nTL.y);
        ctx.closePath();
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(fBL.x, fBL.y);
        ctx.lineTo(fBR.x, fBR.y);
        ctx.lineTo(nBR.x, nBR.y);
        ctx.lineTo(nBL.x, nBL.y);
        ctx.closePath();
        ctx.fill();

        // トンネルリブ・蛍光灯は直線・曲線共通の 7m ワールドピッチで配置（physics.js のフラッシュ判定と完全同期）
        for (let gIdx = lastGridIdx; gIdx >= firstGridIdx; gIdx--) {
          const gZ = gIdx * GRID_STEP;
          const actualZ = gZ - basePos;
          if (actualZ <= 1.2) continue;

          const gFade = Math.max(0.05, Math.min(1, 1 - actualZ / FAR_Z));
          const rTL = proj(-leftW, topH, actualZ);
          const rTR = proj(rightW, topH, actualZ);
          const rBR = proj(rightW, -TUNNEL_H_BOT, actualZ);
          const rBL = proj(-leftW, -TUNNEL_H_BOT, actualZ);

          const shade = gIdx % 2 === 0 ? 0.55 : 0.40;
          ctx.strokeStyle = `rgba(${Math.round(48 * gFade * shade)}, ${Math.round(62 * gFade * shade)}, ${Math.round(56 * gFade * shade)}, 0.65)`;
          ctx.lineWidth = Math.max(1, 0.14 * rTL.s);
          ctx.beginPath();
          ctx.moveTo(rBL.x, rBL.y);
          ctx.lineTo(rTL.x, rTL.y);
          ctx.lineTo(rTR.x, rTR.y);
          ctx.lineTo(rBR.x, rBR.y);
          ctx.stroke();

          const distBeforeHome = env.homeStart - gZ;
          const isApproachZone =
            !isIdleView && distBeforeHome > 0 && distBeforeHome < 68;
          const nearFade = Math.max(0, Math.min(1, (actualZ - 2.2) / 4.2));
          if ((isApproachZone || gIdx % 2 === 0) && nearFade > 0.01) {
            const tubeLen = 1.75;
            const lNearL = proj(-leftW + 0.12, 0.85, actualZ);
            const lFarL = proj(-leftW + 0.12, 0.85, actualZ + tubeLen);
            const lNearR = proj(rightW - 0.12, 0.85, actualZ);
            const lFarR = proj(rightW - 0.12, 0.85, actualZ + tubeLen);
            const tubeWidth = Math.max(2.0, 0.11 * lNearL.s);
            const lampFade = gFade * nearFade;

            // 蛍光灯の淡い外光（ハロー）
            ctx.lineCap = 'round';
            ctx.strokeStyle = isApproachZone
              ? `rgba(255, 175, 70, ${Math.min(0.32, lampFade * 0.35)})`
              : `rgba(195, 235, 215, ${Math.min(0.28, lampFade * 0.32)})`;
            ctx.lineWidth = tubeWidth * 2.5;
            ctx.beginPath();
            ctx.moveTo(lNearL.x, lNearL.y);
            ctx.lineTo(lFarL.x, lFarL.y);
            ctx.moveTo(lNearR.x, lNearR.y);
            ctx.lineTo(lFarR.x, lFarR.y);
            ctx.stroke();

            // 円筒形の蛍光灯本体
            ctx.strokeStyle = isApproachZone
              ? `rgba(255, 215, 130, ${Math.min(0.95, lampFade * 1.2)})`
              : `rgba(232, 250, 240, ${Math.min(0.92, lampFade * 1.15)})`;
            ctx.lineWidth = tubeWidth;
            ctx.beginPath();
            ctx.moveTo(lNearL.x, lNearL.y);
            ctx.lineTo(lFarL.x, lFarL.y);
            ctx.moveTo(lNearR.x, lNearR.y);
            ctx.lineTo(lFarR.x, lFarR.y);
            ctx.stroke();
            ctx.lineCap = 'butt';
          }
        }
      }

      // 枕木・レール・第三軌条をワールド距離（7/3m ピッチ）かつスライス境界に厳密一致させて描画
      const firstSubIdx = Math.floor(sNear / SLEEPER_STEP);
      const lastSubIdx = Math.floor((sFar - 0.0001) / SLEEPER_STEP);
      for (let subIdx = lastSubIdx; subIdx >= firstSubIdx; subIdx--) {
        const subWzNear = subIdx * SLEEPER_STEP;
        const subWzFar = (subIdx + 1) * SLEEPER_STEP;
        const clipNear = Math.max(sNear, subWzNear);
        const clipFar = Math.min(sFar, subWzFar);
        if (clipFar <= clipNear + 0.001) continue;
        const isSubStart = Math.abs(clipNear - subWzNear) < 0.001;
        const isBracketStart = isSubStart && ((subIdx % SUB_STEPS) + SUB_STEPS) % SUB_STEPS === 0;
        drawRailSegment(clipNear, clipFar, isHome, isSubStart, isBracketStart);
      }

      // 停車目標も奥行き順に描画（ホーム反対側の線路端）
      if (isHome && stopTargetPos > sNear && stopTargetPos <= sFar) {
        drawStopBoard();
      }
    }

    for (let idx = startIdx; idx >= endIdx; idx--) {
      const wzFar = (idx + 1) * STEP;
      const wzNear = idx * STEP;
      if (wzFar - basePos <= 1.2) continue;

      if (isIdleView) {
        drawSlice(wzNear, wzFar, false);
        continue;
      }

      // セグメントを env.homeStart / env.homeEnd で厳密に分割し、奥から手前へ描画
      const slices = [];
      if (wzFar > env.homeEnd) {
        slices.push({ near: Math.max(wzNear, env.homeEnd), far: wzFar, isHome: false });
      }
      const homeNear = Math.max(wzNear, env.homeStart);
      const homeFar = Math.min(wzFar, env.homeEnd);
      if (homeFar > homeNear) {
        slices.push({ near: homeNear, far: homeFar, isHome: true });
      }
      if (wzNear < env.homeStart) {
        slices.push({ near: wzNear, far: Math.min(wzFar, env.homeStart), isHome: false });
      }

      for (let si = 0; si < slices.length; si++) {
        const sl = slices[si];
        drawSlice(sl.near, sl.far, sl.isHome);
      }
    }

    if (env.visibility.fogAlpha > 0 && !isIdleView) {
      const fogGrad = ctx.createRadialGradient(vx, vy, 20, vx, vy, 360);
      fogGrad.addColorStop(0, `rgba(28, 38, 34, ${env.visibility.fogAlpha})`);
      fogGrad.addColorStop(1, 'rgba(8, 12, 10, 0.25)');
      ctx.fillStyle = fogGrad;
      ctx.fillRect(0, 0, W, VIEW_HEIGHT);
    }

    // 信号機は暗くする処理・霧の影響から除外してくっきり発光させる
    if (!isIdleView) {
      const sigZ = env.homeStart - 105 - basePos;
      if (sigZ > 1.5 && sigZ < FAR_Z) {
        const p = proj(-sideSign * 2.05, 0.55, sigZ);
        const scale = p.s;
        const boxW = Math.max(5, 0.34 * scale);
        const boxH = Math.max(16, 1.24 * scale);
        ctx.fillStyle = '#18201c';
        ctx.fillRect(p.x - boxW / 2, p.y - boxH / 2, boxW, boxH);
        ctx.strokeStyle = '#3a4a42';
        ctx.lineWidth = Math.max(1, 0.03 * scale);
        ctx.strokeRect(p.x - boxW / 2, p.y - boxH / 2, boxW, boxH);

        // 4灯式信号（上から 0, 1, 2, 3）
        // 減速: 上が黄色、真ん中2つ非点灯、下が青色
        // 注意: 黄色1灯 / 進行: 青色1灯
        const rad = Math.max(1.8, 0.095 * scale);
        const slotColors = [null, null, null, null];
        if (env.signalAspect === 'yellow') {
          slotColors[2] = { hex: '#ffd166', glow: '255, 200, 40' };
        } else if (env.signalAspect === 'decel') {
          slotColors[0] = { hex: '#ffd166', glow: '255, 200, 40' };
          slotColors[3] = { hex: '#38e57d', glow: '56, 229, 125' };
        } else {
          slotColors[3] = { hex: '#38e57d', glow: '56, 229, 125' };
        }

        for (let i = 0; i < 4; i++) {
          const ly = p.y - boxH * 0.33 + i * (boxH * 0.22);
          const lit = slotColors[i];
          if (lit) {
            const g = ctx.createRadialGradient(p.x, ly, 0.5, p.x, ly, rad * 4.2);
            g.addColorStop(0, `rgba(${lit.glow}, 0.95)`);
            g.addColorStop(1, `rgba(${lit.glow}, 0)`);
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(p.x, ly, rad * 4.2, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = lit.hex;
          } else {
            ctx.fillStyle = '#252d29';
          }
          ctx.beginPath();
          ctx.arc(p.x, ly, rad, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    const hlGrad = ctx.createRadialGradient(
      W / 2,
      VIEW_HEIGHT + 12,
      8,
      W / 2,
      VIEW_HEIGHT + 4,
      95
    );
    hlGrad.addColorStop(0, 'rgba(255, 244, 205, 0.14)');
    hlGrad.addColorStop(1, 'rgba(255, 244, 205, 0)');
    ctx.fillStyle = hlGrad;
    ctx.fillRect(W / 2 - 120, VIEW_HEIGHT - 65, 240, 65);
  };
})(window.SubwayGame = window.SubwayGame || {});
