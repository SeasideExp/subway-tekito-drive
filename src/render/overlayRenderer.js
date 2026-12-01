((ns) => {
  /**
   * タイトル画面・HUD・フラッシュメッセージ・リザルト画面の描画
   */
  ns.drawViewOverlays = function drawViewOverlays(ctx, game) {
    const { CANVAS_WIDTH, VIEW_HEIGHT, GAME_STATES } = ns;
    const W = CANVAS_WIDTH;
    const {
      state,
      showHelp,
      showAbout,
      showScoreBoard,
      showScoreDetail,
      stationCount,
      targetStations,
      selectedCourseIndex,
      streak,
      fx,
      env,
      resultText,
      resultSub,
    } = game;

    if (state === GAME_STATES.TITLE) {
      if (game.showTrialModal) {
        drawTrialModal(ctx, game);
        return;
      }
      if (showScoreBoard) {
        drawScoreBoardModal(ctx, game);
        return;
      }
      if (showAbout) {
        drawAboutModal(ctx);
        return;
      }
      if (showHelp) {
        drawHelpModal(ctx);
        return;
      }

      ctx.fillStyle = 'rgba(10, 18, 14, 0.84)';
      ctx.fillRect(78, 22, W - 156, 310);
      ctx.strokeStyle = '#6a9481';
      ctx.lineWidth = 2;
      ctx.strokeRect(78, 22, W - 156, 310);

      ctx.fillStyle = '#edf5f0';
      ctx.textAlign = 'center';
      ctx.font = 'bold 32px monospace';
      ctx.fillText('メトロ、トメルダケ', W / 2, 62);
      ctx.font = 'bold 14px monospace';
      ctx.fillStyle = '#b4d1c3';
      ctx.fillText('ブレーキを3回だけ操作して、地下鉄を停めよう！', W / 2, 92);
      ctx.fillStyle = '#d8e6df';
      ctx.font = 'bold 12px monospace';
      ctx.fillText('運転コースを選択してください', W / 2, 120);

      ns.TITLE_COURSE_BUTTONS.forEach((btn) => {
        const course = ns.COURSES[btn.index];
        const isSelected = selectedCourseIndex === btn.index;
        ctx.fillStyle = isSelected ? 'rgba(62, 110, 88, 0.95)' : 'rgba(20, 34, 28, 0.92)';
        ctx.fillRect(btn.x, btn.y, btn.w, btn.h);
        ctx.strokeStyle = isSelected ? '#ffd166' : '#6a9481';
        ctx.lineWidth = isSelected ? 2.5 : 1.5;
        ctx.strokeRect(btn.x, btn.y, btn.w, btn.h);

        ctx.fillStyle = isSelected ? '#ffd166' : '#edf5f0';
        ctx.font = 'bold 15px monospace';
        ctx.fillText(course.label, btn.x + btn.w / 2, btn.y + 19);
        ctx.fillStyle = '#c2ded1';
        ctx.font = '11px monospace';
        ctx.fillText(course.desc, btn.x + btn.w / 2, btn.y + 37);
      });

      // 1列大きく使う「発車する」ボタン
      const startBtn = ns.TITLE_START_BUTTON;
      ctx.fillStyle = 'rgba(255, 209, 102, 0.20)';
      ctx.fillRect(startBtn.x, startBtn.y, startBtn.w, startBtn.h);
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 2.2;
      ctx.strokeRect(startBtn.x, startBtn.y, startBtn.w, startBtn.h);

      ctx.fillStyle = '#ffd166';
      ctx.font = 'bold 17px monospace';
      ctx.fillText('発車する [ SPACE ]', startBtn.x + startBtn.w / 2, startBtn.y + 27);

      // 下の段：「アシスト」「遊び方」「スコア」
      const assistBtn = ns.TITLE_ASSIST_BUTTON;
      ctx.fillStyle = game.assistEnabled
        ? 'rgba(82, 183, 136, 0.28)'
        : 'rgba(20, 34, 28, 0.90)';
      ctx.fillRect(assistBtn.x, assistBtn.y, assistBtn.w, assistBtn.h);
      ctx.strokeStyle = game.assistEnabled ? '#80ed99' : '#6a9481';
      ctx.lineWidth = game.assistEnabled ? 2.2 : 1.5;
      ctx.strokeRect(assistBtn.x, assistBtn.y, assistBtn.w, assistBtn.h);

      ctx.fillStyle = game.assistEnabled ? '#80ed99' : '#c2ded1';
      ctx.font = 'bold 14px monospace';
      ctx.fillText(
        game.assistEnabled ? 'アシスト: ON' : 'アシスト: OFF',
        assistBtn.x + assistBtn.w / 2,
        assistBtn.y + 23
      );

      const helpBtn = ns.TITLE_HELP_BUTTON;
      ctx.fillStyle = 'rgba(137, 173, 156, 0.16)';
      ctx.fillRect(helpBtn.x, helpBtn.y, helpBtn.w, helpBtn.h);
      ctx.strokeStyle = '#89ad9c';
      ctx.lineWidth = 1.6;
      ctx.strokeRect(helpBtn.x, helpBtn.y, helpBtn.w, helpBtn.h);

      ctx.fillStyle = '#d8e6df';
      ctx.font = 'bold 14px monospace';
      ctx.fillText('遊び方', helpBtn.x + helpBtn.w / 2, helpBtn.y + 23);

      const scoreBtn = ns.TITLE_SCORE_BUTTON;
      ctx.fillStyle = 'rgba(137, 173, 156, 0.16)';
      ctx.fillRect(scoreBtn.x, scoreBtn.y, scoreBtn.w, scoreBtn.h);
      ctx.strokeStyle = '#89ad9c';
      ctx.lineWidth = 1.6;
      ctx.strokeRect(scoreBtn.x, scoreBtn.y, scoreBtn.w, scoreBtn.h);

      ctx.fillStyle = '#d8e6df';
      ctx.font = 'bold 14px monospace';
      ctx.fillText('スコア', scoreBtn.x + scoreBtn.w / 2, scoreBtn.y + 23);

      ctx.textAlign = 'right';
      ctx.fillStyle = '#9ec2b0';
      ctx.font = 'bold 12px monospace';
      ctx.fillText(ns.GAME_VERSION, 78 + (W - 156) - 14, 42);

      // 左下隅：「このゲームについて」ボタン
      const aboutBtn = ns.TITLE_ABOUT_BUTTON;
      ctx.fillStyle = 'rgba(18, 30, 25, 0.88)';
      ctx.fillRect(aboutBtn.x, aboutBtn.y, aboutBtn.w, aboutBtn.h);
      ctx.strokeStyle = '#6a9481';
      ctx.lineWidth = 1.4;
      ctx.strokeRect(aboutBtn.x, aboutBtn.y, aboutBtn.w, aboutBtn.h);

      ctx.textAlign = 'center';
      ctx.fillStyle = '#c2ded1';
      ctx.font = 'bold 12px monospace';
      ctx.fillText('このゲームについて', aboutBtn.x + aboutBtn.w / 2, aboutBtn.y + 17);

      // 枠内左下：「試運転」小ボタン（控えめな白枠系）
      const trialBtn = ns.TITLE_TRIAL_BUTTON;
      ctx.fillStyle = 'rgba(20, 30, 26, 0.80)';
      ctx.fillRect(trialBtn.x, trialBtn.y, trialBtn.w, trialBtn.h);
      ctx.strokeStyle = 'rgba(216, 230, 223, 0.52)';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(trialBtn.x, trialBtn.y, trialBtn.w, trialBtn.h);

      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(216, 230, 223, 0.82)';
      ctx.font = 'bold 12px monospace';
      ctx.fillText('試運転', trialBtn.x + trialBtn.w / 2, trialBtn.y + 16);

      // 右下：「※音声が出ます」（音ON/OFFボタンの上に配置）
      ctx.textAlign = 'right';
      ctx.fillStyle = '#ffd166';
      ctx.font = 'bold 16px monospace';
      ctx.fillText('※音声が出ます', W - 26, ns.VIEW_HEIGHT - 42);
      return;
    }

    if (state === GAME_STATES.DEPARTING) {
      drawDepartingSplash(ctx, W);
      return;
    }

    // リザルト時のモーダル表示中は背後のHUD（ノッチ・運転ログ）を隠してはみ出しを防ぐ
    if (state === GAME_STATES.RESULT) {
      if (showScoreBoard) {
        drawScoreBoardModal(ctx, game);
        drawFlashMessage(ctx, W, state, fx);
        return;
      }
      if (showScoreDetail) {
        drawScoreDetailModal(ctx, game);
        drawFlashMessage(ctx, W, state, fx);
        return;
      }
    }

    drawNotchIndicator(ctx, game);
    if (state !== GAME_STATES.RESULT) {
      drawRunLog(ctx, game);
    }

    ctx.textAlign = 'left';
    ctx.font = 'bold 13px monospace';
    const hudText = game.isTrialRun
      ? `試運転（第${stationCount}/${targetStations}駅）   SCORE: ---`
      : `第${stationCount}/${targetStations}駅   連続停車: ${streak}   SCORE: ${(game.score || 0).toLocaleString()}`;
    ctx.fillStyle = 'rgba(215, 235, 224, 0.85)';
    ctx.fillText(hudText, 106, 34);

    const hudW = ctx.measureText(hudText).width;
    ctx.fillStyle = game.assistEnabled ? '#80ed99' : '#ff9f1c';
    ctx.fillText(
      game.assistEnabled ? 'アシスト: ON' : 'アシスト: OFF',
      106 + hudW + 18,
      34
    );

    if (ns.isAssistTimingNow && ns.isAssistTimingNow(game)) {
      drawAssistBanner(ctx, W, game);
    }

    if (state === GAME_STATES.RESULT) {
      const isFinalStation = stationCount >= targetStations;
      const isTrial = Boolean(game.isTrialRun);
      ctx.fillStyle = 'rgba(14, 26, 21, 0.90)';
      ctx.fillRect(145, 66, W - 290, 254);
      ctx.strokeStyle = '#7aa893';
      ctx.lineWidth = 2;
      ctx.strokeRect(145, 66, W - 290, 254);

      const overall = isFinalStation && !isTrial && ns.computeOverallEvaluation
        ? ns.computeOverallEvaluation(game)
        : null;
      const headlineText = isTrial
        ? `試運転：${resultText}`
        : isFinalStation && overall
          ? `総合評価：${overall.title}`
          : resultText;
      const headlineSub = isTrial
        ? resultSub
        : isFinalStation && overall
          ? overall.comment
          : resultSub;

      ctx.textAlign = 'center';
      ctx.fillStyle = '#f4f1de';
      ctx.font = isFinalStation || isTrial ? 'bold 24px monospace' : 'bold 28px monospace';
      ctx.fillText(headlineText, W / 2, 102);

      ctx.fillStyle = '#c2ded1';
      ctx.font = 'italic 14px "Meiryo", "Hiragino Kaku Gothic ProN", sans-serif';
      ctx.fillText(headlineSub, W / 2, 130);

      ctx.fillStyle = '#a8cbb9';
      ctx.font = 'bold 15px monospace';
      ctx.fillText(`区間条件：${env.load.name} ／ ${env.slope.name}`, W / 2, 156);

      const stScore = game.lastStationScore;
      const addPt = stScore ? stScore.total : 0;
      const multTag =
        stScore && addPt > 0 && stScore.multiplier > 1
          ? ` [アシストOFF ×${stScore.multiplier}]`
          : '';

      if (isTrial) {
        ctx.fillStyle = '#80ffdb';
        ctx.font = 'bold 14px monospace';
        ctx.fillText(
          isFinalStation
            ? `試運転完了（全${targetStations}駅・${env.stationName}）`
            : `試運転 第${stationCount}/${targetStations}駅（${env.stationName}）`,
          W / 2,
          192
        );

        ctx.fillStyle = '#9bb8aa';
        ctx.font = '12px monospace';
        ctx.fillText('※試運転の成績はスコア・ランキングに反映されません', W / 2, 216);

        ctx.fillStyle = '#ffd166';
        ctx.font = 'bold 15px monospace';
        ctx.fillText(
          isFinalStation
            ? '[ SPACEキー または クリックでタイトルへ ]'
            : '[ SPACEキー または クリックで次の駅へ ]',
          W / 2,
          isFinalStation ? 272 : 250
        );

        if (!isFinalStation) {
          const quitBtn = ns.RESULT_QUIT_BUTTON;
          ctx.fillStyle = 'rgba(130, 42, 42, 0.88)';
          ctx.fillRect(quitBtn.x, quitBtn.y, quitBtn.w, quitBtn.h);
          ctx.strokeStyle = '#e67e7e';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(quitBtn.x, quitBtn.y, quitBtn.w, quitBtn.h);

          ctx.textAlign = 'center';
          ctx.fillStyle = '#ffdede';
          ctx.font = 'bold 13px monospace';
          ctx.fillText('運転をやめる', quitBtn.x + quitBtn.w / 2, quitBtn.y + 20);
        }
      } else if (isFinalStation) {
        ctx.fillStyle = '#80ffdb';
        ctx.font = 'bold 13px monospace';
        ctx.fillText(`最終駅（${resultText}）: +${addPt.toLocaleString()} pt${multTag}`, W / 2, 180);

        if (stScore && addPt > 0) {
          ctx.fillStyle = '#9bb8aa';
          ctx.font = '11px monospace';
          ctx.fillText(
            `基礎:${stScore.base + stScore.excellentBonus} / 精度:+${stScore.timingScore} / ウサギ:+${stScore.rabbitScore} / 連続:+${stScore.streakBonus}`,
            W / 2,
            196
          );
        }

        // トータルスコア部分を他と区別できるよう地色を分けた帯で強調
        const totalBoxX = 175;
        const totalBoxY = 203;
        const totalBoxW = W - 350;
        const totalBoxH = 26;
        ctx.fillStyle = game.isNewRecord
          ? 'rgba(18, 62, 54, 0.92)'
          : 'rgba(58, 44, 16, 0.90)';
        ctx.fillRect(totalBoxX, totalBoxY, totalBoxW, totalBoxH);
        ctx.strokeStyle = game.isNewRecord
          ? 'rgba(128, 255, 219, 0.78)'
          : 'rgba(255, 209, 102, 0.68)';
        ctx.lineWidth = 1.2;
        ctx.strokeRect(totalBoxX, totalBoxY, totalBoxW, totalBoxH);

        ctx.fillStyle = game.isNewRecord ? '#80ffdb' : '#ffd166';
        ctx.font = 'bold 16px monospace';
        const recordTag = game.isNewRecord ? ' ★NEW RECORD!' : '';
        ctx.fillText(`TOTAL SCORE: ${game.score.toLocaleString()} pt${recordTag}`, W / 2, 222);

        const detailBtn = ns.RESULT_FINAL_DETAIL_BUTTON;
        ctx.fillStyle = 'rgba(42, 84, 68, 0.88)';
        ctx.fillRect(detailBtn.x, detailBtn.y, detailBtn.w, detailBtn.h);
        ctx.strokeStyle = '#89ad9c';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(detailBtn.x, detailBtn.y, detailBtn.w, detailBtn.h);

        ctx.textAlign = 'center';
        ctx.fillStyle = '#edf5f0';
        ctx.font = 'bold 13px monospace';
        ctx.fillText('スコア詳細', detailBtn.x + detailBtn.w / 2, detailBtn.y + 20);

        const copyBtn = ns.RESULT_COPY_BUTTON;
        const copiedRecently = game.copyFeedbackUntil && performance.now() < game.copyFeedbackUntil;
        ctx.fillStyle = copiedRecently ? 'rgba(62, 128, 96, 0.92)' : 'rgba(46, 86, 108, 0.88)';
        ctx.fillRect(copyBtn.x, copyBtn.y, copyBtn.w, copyBtn.h);
        ctx.strokeStyle = copiedRecently ? '#80ed99' : '#7ec8e3';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(copyBtn.x, copyBtn.y, copyBtn.w, copyBtn.h);
        ctx.fillStyle = copiedRecently ? '#80ffdb' : '#e6f6fc';
        ctx.fillText(copiedRecently ? 'コピー済み！' : 'SNSコピー', copyBtn.x + copyBtn.w / 2, copyBtn.y + 20);

        const xBtn = ns.RESULT_X_BUTTON;
        ctx.fillStyle = 'rgba(20, 26, 32, 0.92)';
        ctx.fillRect(xBtn.x, xBtn.y, xBtn.w, xBtn.h);
        ctx.strokeStyle = '#d8e6df';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(xBtn.x, xBtn.y, xBtn.w, xBtn.h);
        ctx.fillStyle = '#ffffff';
        ctx.fillText('Xでポスト', xBtn.x + xBtn.w / 2, xBtn.y + 20);

        ctx.textAlign = 'center';
        ctx.fillStyle = '#80ed99';
        ctx.font = 'bold 12px monospace';
        ctx.fillText(`全${targetStations}駅 運転完了（${env.stationName}）`, W / 2, 287);

        ctx.fillStyle = '#ffd166';
        ctx.font = 'bold 14px monospace';
        ctx.fillText('[ SPACEキー または クリックでタイトルへ ]', W / 2, 309);
      } else {
        ctx.fillStyle = '#80ffdb';
        ctx.font = 'bold 14px monospace';
        ctx.fillText(
          `+${addPt.toLocaleString()} pt${multTag}   （累計: ${game.score.toLocaleString()} pt）`,
          W / 2,
          192
        );

        if (stScore && addPt > 0) {
          ctx.fillStyle = '#9bb8aa';
          ctx.font = '11px monospace';
          ctx.fillText(
            `基礎:${stScore.base + stScore.excellentBonus} / 精度:+${stScore.timingScore} / ウサギ:+${stScore.rabbitScore} / 連続:+${stScore.streakBonus}`,
            W / 2,
            212
          );
        }

        ctx.textAlign = 'center';
        ctx.fillStyle = '#ffd166';
        ctx.font = 'bold 15px monospace';
        ctx.fillText('[ SPACEキー または クリックで次の駅へ ]', W / 2, 248);

        const detailBtn = ns.RESULT_DETAIL_BUTTON;
        ctx.fillStyle = 'rgba(42, 84, 68, 0.88)';
        ctx.fillRect(detailBtn.x, detailBtn.y, detailBtn.w, detailBtn.h);
        ctx.strokeStyle = '#89ad9c';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(detailBtn.x, detailBtn.y, detailBtn.w, detailBtn.h);

        ctx.textAlign = 'center';
        ctx.fillStyle = '#edf5f0';
        ctx.font = 'bold 13px monospace';
        ctx.fillText('スコア詳細', detailBtn.x + detailBtn.w / 2, detailBtn.y + 20);

        const quitBtn = ns.RESULT_QUIT_BUTTON;
        ctx.fillStyle = 'rgba(130, 42, 42, 0.88)';
        ctx.fillRect(quitBtn.x, quitBtn.y, quitBtn.w, quitBtn.h);
        ctx.strokeStyle = '#e67e7e';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(quitBtn.x, quitBtn.y, quitBtn.w, quitBtn.h);

        ctx.textAlign = 'center';
        ctx.fillStyle = '#ffdede';
        ctx.font = 'bold 13px monospace';
        ctx.fillText('運転をやめる', quitBtn.x + quitBtn.w / 2, quitBtn.y + 20);
      }
    }

    drawFlashMessage(ctx, W, state, fx);
  };

  function drawFlashMessage(ctx, W, state, fx) {
    if (!fx || fx.flashTimer <= 0 || !fx.flashText) return;
    ctx.save();
    ctx.globalAlpha = Math.min(1, fx.flashTimer * 1.4);
    ctx.textAlign = 'center';
    ctx.font = 'bold 20px monospace';
    const flashY = state === ns.GAME_STATES.RESULT ? 58 : 68;
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(8, 14, 11, 0.85)';
    ctx.strokeText(fx.flashText, W / 2, flashY);
    ctx.fillStyle = fx.flashColor;
    ctx.fillText(fx.flashText, W / 2, flashY);
    ctx.restore();
  }

  function drawNotchIndicator(ctx, game) {
    const labels = ns.NOTCH_LABELS;
    const activeIdx = game.train.notchIndex;
    const activeColors = [
      '#52b788', // 力行
      '#a3d9b1', // 切
      '#ffd166', // 制動弱
      '#f4a261', // 制動中
      '#f25c54', // 制動強
      '#e63946', // 非常
    ];

    const x = 24;
    const y = 22;
    const btnW = 66;
    const btnH = 20;
    const gap = 3;

    ctx.save();
    ctx.fillStyle = 'rgba(12, 20, 17, 0.82)';
    ctx.strokeStyle = '#4e6f60';
    ctx.lineWidth = 1.5;
    const panelH = labels.length * (btnH + gap) - gap + 10;
    ctx.fillRect(x - 5, y - 5, btnW + 10, panelH);
    ctx.strokeRect(x - 5, y - 5, btnW + 10, panelH);

    labels.forEach((label, idx) => {
      const by = y + idx * (btnH + gap);
      const isActive = idx === activeIdx;

      ctx.fillStyle = isActive ? activeColors[idx] : '#182620';
      ctx.fillRect(x, by, btnW, btnH);

      ctx.strokeStyle = isActive ? '#f4f1de' : '#3a5448';
      ctx.lineWidth = isActive ? 1.5 : 1;
      ctx.strokeRect(x + 0.5, by + 0.5, btnW - 1, btnH - 1);

      ctx.fillStyle = isActive ? '#0d1411' : '#7b998b';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = isActive ? 'bold 12px monospace' : '11px monospace';
      ctx.fillText(label, x + btnW / 2, by + btnH / 2 + 0.5);
    });

    ctx.restore();
    ctx.textBaseline = 'alphabetic';
  }

  function drawMiniSignal(ctx, sigX, midY, signalAspect) {
    const sigW = 26;
    const sigH = 10;
    const sigY = midY - sigH / 2;
    ctx.fillStyle = '#18201c';
    ctx.fillRect(sigX, sigY, sigW, sigH);
    ctx.strokeStyle = '#3a4a42';
    ctx.lineWidth = 1;
    ctx.strokeRect(sigX + 0.5, sigY + 0.5, sigW - 1, sigH - 1);

    const slotColors = [null, null, null, null];
    if (signalAspect === 'yellow') {
      slotColors[2] = '#ffd166';
    } else if (signalAspect === 'decel') {
      slotColors[0] = '#ffd166';
      slotColors[3] = '#38e57d';
    } else {
      slotColors[3] = '#38e57d';
    }

    for (let s = 0; s < 4; s++) {
      const lx = sigX + 4.5 + s * 5.7;
      ctx.fillStyle = slotColors[s] || '#252d29';
      ctx.beginPath();
      ctx.arc(lx, midY, 2.0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawRunLog(ctx, game) {
    const log = game.runLog;
    if (!log || log.length === 0) return;

    const x = 19;
    const startY = 170;
    const rowH = 14.5;
    const panelW = 186;
    const panelH = log.length * rowH + 8;

    ctx.save();
    ctx.fillStyle = 'rgba(10, 18, 15, 0.78)';
    ctx.fillRect(x, startY, panelW, panelH);
    ctx.strokeStyle = 'rgba(78, 111, 96, 0.75)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 0.5, startY + 0.5, panelW - 1, panelH - 1);

    log.forEach((entry, i) => {
      const ry = startY + 4 + i * rowH;
      const midY = ry + rowH / 2;
      const grade = entry.shortGrade;

      // 駅名（左側）
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.font = '11px "Meiryo", "Hiragino Kaku Gothic ProN", sans-serif';
      ctx.fillStyle = '#d4e6dc';
      ctx.fillText(entry.stationName, x + 6, midY);

      // 評価（中央）
      const badgeW = 48;
      const badgeH = 12.5;
      const badgeX = x + 66;
      const badgeY = midY - badgeH / 2;

      if (grade === '真極上') {
        // 真極上：金色グラデーション＋シアンゴールドの二重輝きで最上級に目立たせる
        const g = ctx.createLinearGradient(badgeX, badgeY, badgeX + badgeW, badgeY + badgeH);
        g.addColorStop(0, '#ffe066');
        g.addColorStop(0.5, '#fff3b0');
        g.addColorStop(1, '#80ffdb');
        ctx.fillStyle = g;
        ctx.fillRect(badgeX, badgeY, badgeW, badgeH);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.2;
        ctx.strokeRect(badgeX + 0.5, badgeY + 0.5, badgeW - 1, badgeH - 1);

        ctx.textAlign = 'center';
        ctx.font = 'bold 10.5px "Meiryo", "Hiragino Kaku Gothic ProN", sans-serif';
        ctx.fillStyle = '#241400';
        ctx.fillText('★真極上', badgeX + badgeW / 2, midY + 0.5);
      } else if (grade === '極上') {
        // 極上：エメラルドゴールドのリッチバッジ
        const g = ctx.createLinearGradient(badgeX, badgeY, badgeX + badgeW, badgeY + badgeH);
        g.addColorStop(0, '#2d6a4f');
        g.addColorStop(1, '#52b788');
        ctx.fillStyle = g;
        ctx.fillRect(badgeX, badgeY, badgeW, badgeH);
        ctx.strokeStyle = '#d8f3dc';
        ctx.lineWidth = 1;
        ctx.strokeRect(badgeX + 0.5, badgeY + 0.5, badgeW - 1, badgeH - 1);

        ctx.textAlign = 'center';
        ctx.font = 'bold 10.5px "Meiryo", "Hiragino Kaku Gothic ProN", sans-serif';
        ctx.fillStyle = '#fff3b0';
        ctx.fillText('極上', badgeX + badgeW / 2, midY + 0.5);
      } else {
        const badgeStyles = {
          快適: { bg: '#1b3527', border: '#46735a', text: '#90be6d' },
          揺れ: { bg: '#352e16', border: '#6e5e2c', text: '#ffd166' },
          ｶｯｸﾝ: { bg: '#362316', border: '#6e462c', text: '#f4a261' },
          手前: { bg: '#341a20', border: '#6b3541', text: '#ff758f' },
          OVR: { bg: '#451212', border: '#9c2b2b', text: '#ff4d4d' },
        };
        const st = badgeStyles[grade] || { bg: '#1b2621', border: '#4e6f60', text: '#d4e6dc' };
        ctx.fillStyle = st.bg;
        ctx.fillRect(badgeX, badgeY, badgeW, badgeH);
        ctx.strokeStyle = st.border;
        ctx.lineWidth = 1;
        ctx.strokeRect(badgeX + 0.5, badgeY + 0.5, badgeW - 1, badgeH - 1);

        ctx.textAlign = 'center';
        ctx.font =
          grade === 'OVR'
            ? 'bold 10.5px monospace'
            : '10px "Meiryo", "Hiragino Kaku Gothic ProN", sans-serif';
        ctx.fillStyle = st.text;
        ctx.fillText(grade, badgeX + badgeW / 2, midY + 0.5);
      }

      if (entry.conditionShort) {
        ctx.textAlign = 'left';
        ctx.font = '10px "Meiryo", "Hiragino Kaku Gothic ProN", sans-serif';
        ctx.fillStyle = '#a8cbb9';
        ctx.fillText(entry.conditionShort, badgeX + badgeW + 5, midY + 0.5);
      }

      if (entry.signalAspect) {
        drawMiniSignal(ctx, x + panelW - 32, midY, entry.signalAspect);
      }
    });

    ctx.restore();
    ctx.textBaseline = 'alphabetic';
  }

  function drawHelpModal(ctx) {
    const W = ns.CANVAS_WIDTH;
    ctx.fillStyle = 'rgba(10, 18, 14, 0.94)';
    ctx.fillRect(68, 30, W - 136, 294);
    ctx.strokeStyle = '#7aa893';
    ctx.lineWidth = 2;
    ctx.strokeRect(68, 30, W - 136, 294);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 20px monospace';
    ctx.fillText('遊び方', W / 2, 56);

    // 左カード：操作方法
    const leftBoxX = 84;
    const rightBoxX = 406;
    const colBoxW = 310;
    const colBoxY = 66;
    const colBoxH = 98;

    ctx.fillStyle = 'rgba(20, 34, 28, 0.85)';
    ctx.fillRect(leftBoxX, colBoxY, colBoxW, colBoxH);
    ctx.strokeStyle = '#587868';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(leftBoxX, colBoxY, colBoxW, colBoxH);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#edf5f0';
    ctx.font = 'bold 13px monospace';
    ctx.fillText('■ 操作方法', leftBoxX + 12, 84);
    ctx.fillStyle = '#c2ded1';
    ctx.font = '11px "Meiryo", sans-serif';
    ctx.fillText('・[SPACE] または クリックでブレーキ', leftBoxX + 14, 102);
    ctx.fillText('・1打目[強] → 2打目[中] → 3打目[弱]', leftBoxX + 14, 119);
    ctx.fillText('　の3拍子でホームに停止', leftBoxX + 14, 135);
    ctx.fillText('・ホームの青い菱形目標を目安に停めよう', leftBoxX + 14, 152);

    // 右カード：ブレーキに影響する条件
    ctx.fillStyle = 'rgba(20, 34, 28, 0.85)';
    ctx.fillRect(rightBoxX, colBoxY, colBoxW, colBoxH);
    ctx.strokeStyle = '#587868';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(rightBoxX, colBoxY, colBoxW, colBoxH);

    ctx.fillStyle = '#edf5f0';
    ctx.font = 'bold 13px monospace';
    ctx.fillText('■ ブレーキに影響する条件', rightBoxX + 12, 84);
    ctx.fillStyle = '#c2ded1';
    ctx.font = '11px "Meiryo", sans-serif';
    ctx.fillText('・混雑度（空車／通常／満員）', rightBoxX + 14, 102);
    ctx.fillText('　重いほどブレーキが効きにくくなります', rightBoxX + 14, 118);
    ctx.fillText('・駅の勾配（上り／平坦／下り）', rightBoxX + 14, 136);
    ctx.fillText('　上りは止まりやすく下りは伸びます', rightBoxX + 14, 152);

    // 下段左ボックス：アシストON時の操作ガイド＋極上停車ヒント
    const subBoxY = 172;
    const subBoxH = 94;
    ctx.fillStyle = 'rgba(128, 255, 219, 0.14)';
    ctx.fillRect(leftBoxX, subBoxY, colBoxW, subBoxH);
    ctx.strokeStyle = 'rgba(128, 255, 219, 0.72)';
    ctx.lineWidth = 1.4;
    ctx.strokeRect(leftBoxX, subBoxY, colBoxW, subBoxH);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#80ffdb';
    ctx.font = 'bold 12px monospace';
    ctx.fillText('★ アシストON時はタップでOK！', leftBoxX + 12, 190);
    ctx.fillStyle = '#e0fbf4';
    ctx.font = '11px "Meiryo", sans-serif';
    ctx.fillText('「今ッ！」の表示が出ればタップ', leftBoxX + 14, 208);
    ctx.fillText('（クリック／SPACE）だけで停まれます。', leftBoxX + 14, 223);
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 11px "Meiryo", sans-serif';
    ctx.fillText('ヒント：緩め、今ッ！が表示されている', leftBoxX + 14, 242);
    ctx.fillText('真ん中あたりで緩めると真・極上停車に！', leftBoxX + 14, 257);

    // 下段右ボックス：毎回ランダム生成の説明
    ctx.fillStyle = 'rgba(255, 209, 102, 0.14)';
    ctx.fillRect(rightBoxX, subBoxY, colBoxW, subBoxH);
    ctx.strokeStyle = 'rgba(255, 209, 102, 0.65)';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(rightBoxX, subBoxY, colBoxW, subBoxH);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 12px monospace';
    ctx.fillText('★ 路線は毎回ランダム生成！', rightBoxX + 12, 190);
    ctx.fillStyle = '#fff3cd';
    ctx.font = '11px "Meiryo", sans-serif';
    ctx.fillText('駅名と条件（混雑度・勾配など）の', rightBoxX + 14, 212);
    ctx.fillText('組み合わせも毎回ランダムに決まります。', rightBoxX + 14, 228);
    ctx.fillStyle = '#c2ded1';
    ctx.fillText('毎回違う手応えの停車を楽しめます。', rightBoxX + 14, 248);

    const closeBtn = ns.TITLE_HELP_CLOSE_BUTTON;
    ctx.fillStyle = 'rgba(62, 110, 88, 0.85)';
    ctx.fillRect(closeBtn.x, closeBtn.y, closeBtn.w, closeBtn.h);
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 1.8;
    ctx.strokeRect(closeBtn.x, closeBtn.y, closeBtn.w, closeBtn.h);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 14px monospace';
    ctx.fillText('閉じる [ SPACE ]', closeBtn.x + closeBtn.w / 2, closeBtn.y + 22);
  }

  function drawAssistBanner(ctx, W, game) {
    const boxW = 372;
    const boxH = 74;
    const boxX = (W - boxW) / 2;
    const boxY = ns.VIEW_HEIGHT - 88;

    ctx.save();
    const bgGrad = ctx.createLinearGradient(boxX, boxY, boxX, boxY + boxH);
    bgGrad.addColorStop(0, 'rgba(225, 45, 45, 0.94)');
    bgGrad.addColorStop(1, 'rgba(155, 18, 18, 0.94)');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(boxX, boxY, boxW, boxH);

    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 3;
    ctx.strokeRect(boxX, boxY, boxW, boxH);

    const isFirstStep = game.state === ns.GAME_STATES.APPROACHING;
    const smallText = isFirstStep ? 'ブレーキ ' : '緩め ';
    const largeText = '今ッ！';
    const smallFont = 'bold 20px "Meiryo", "Hiragino Kaku Gothic ProN", sans-serif';
    const largeFont = 'bold 54px "Meiryo", "Hiragino Kaku Gothic ProN", sans-serif';

    ctx.font = smallFont;
    const smallW = ctx.measureText(smallText).width;
    ctx.font = largeFont;
    const largeW = ctx.measureText(largeText).width;

    const totalW = smallW + largeW;
    const startX = W / 2 - totalW / 2;
    const baseLineY = boxY + 56;

    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';

    // 小文字（「ブレーキ」または「緩め」）
    ctx.font = smallFont;
    ctx.fillStyle = '#fff3cd';
    ctx.fillText(smallText, startX, baseLineY - 5);

    // 大文字「今ッ！」
    ctx.font = largeFont;
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#3a0707';
    ctx.strokeText(largeText, startX + smallW, baseLineY);
    ctx.fillStyle = '#ffd166';
    ctx.fillText(largeText, startX + smallW, baseLineY);

    ctx.restore();
  }

  function drawScoreDetailModal(ctx, game) {
    const W = ns.CANVAS_WIDTH;
    ctx.fillStyle = 'rgba(10, 18, 14, 0.95)';
    ctx.fillRect(68, 24, W - 136, 324);
    ctx.strokeStyle = '#7aa893';
    ctx.lineWidth = 2;
    ctx.strokeRect(68, 24, W - 136, 324);

    const course = ns.COURSES[game.selectedCourseIndex] || ns.COURSES[0];
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 18px monospace';
    ctx.fillText('運転振り返り・スコア詳細', W / 2, 52);

    ctx.fillStyle = '#c2ded1';
    ctx.font = 'bold 12px monospace';
    const assistLabel = game.assistEnabled ? 'アシスト: ON' : 'アシスト: OFF (×2.0)';
    ctx.fillText(
      `${course.label}（${game.stationCount}/${game.targetStations}駅） ／ ${assistLabel} ／ 合計: ${game.score.toLocaleString()} pt`,
      W / 2,
      76
    );

    const log = game.runLog || [];
    const sumBase = log.reduce((acc, e) => acc + (e.base || 0), 0);
    const sumTiming = log.reduce((acc, e) => acc + (e.timingScore || 0), 0);
    const sumRabbit = log.reduce((acc, e) => acc + (e.rabbitScore || 0), 0);
    const sumStreak = log.reduce((acc, e) => acc + (e.streakBonus || 0), 0);

    ctx.fillStyle = '#80ffdb';
    ctx.font = 'bold 12px monospace';
    ctx.fillText(
      `内訳累計${game.assistEnabled ? '' : '(倍率前)'}: 基礎 ${sumBase.toLocaleString()} / 精度 +${sumTiming.toLocaleString()} / ウサギ +${sumRabbit.toLocaleString()} / 連続 +${sumStreak.toLocaleString()}`,
      W / 2,
      95
    );

    const twoCols = log.length > 6;
    const rowH = 26;
    const startY = 112;

    log.forEach((entry, i) => {
      const col = twoCols ? Math.floor(i / 6) : 0;
      const row = twoCols ? i % 6 : i;
      const x = twoCols ? (col === 0 ? 82 : 408) : 190;
      const y = startY + row * rowH;
      const boxW = twoCols ? 310 : 420;

      ctx.fillStyle = 'rgba(22, 36, 30, 0.85)';
      ctx.fillRect(x, y, boxW, 22);
      ctx.strokeStyle = 'rgba(90, 125, 108, 0.55)';
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 0.5, y + 0.5, boxW - 1, 21);

      ctx.textAlign = 'left';
      ctx.fillStyle = '#edf5f0';
      ctx.font = '12px "Meiryo", sans-serif';
      ctx.fillText(`${i + 1}. ${entry.stationName}`, x + 8, y + 15);

      const detailGradeColors = {
        真極上: '#80ffdb',
        極上: '#b5e48c',
        快適: '#90be6d',
        揺れ: '#ffd166',
        ｶｯｸﾝ: '#f4a261',
        手前: '#ff758f',
        OVR: '#ff4d4d',
      };
      ctx.textAlign = 'center';
      ctx.fillStyle = detailGradeColors[entry.shortGrade] || '#d4e6dc';
      ctx.font = 'bold 12px "Meiryo", sans-serif';
      ctx.fillText(entry.shortGrade, x + boxW * 0.38, y + 15);

      if (entry.conditionShort) {
        ctx.textAlign = 'center';
        ctx.fillStyle = '#a8cbb9';
        ctx.font = '11px "Meiryo", sans-serif';
        ctx.fillText(entry.conditionShort, x + boxW * 0.52, y + 15);
      }

      if (entry.signalAspect) {
        drawMiniSignal(ctx, x + boxW * 0.60, y + 11, entry.signalAspect);
      }

      ctx.textAlign = 'right';
      ctx.fillStyle = '#d8e6df';
      ctx.font = 'bold 12px monospace';
      ctx.fillText(`+${(entry.score || 0).toLocaleString()} pt`, x + boxW - 8, y + 15);
    });

    // 下部ボタン：「ランキングを見る」「閉じる」
    const rankBtn = ns.SCORE_DETAIL_RANKING_BUTTON;
    ctx.fillStyle = 'rgba(62, 110, 88, 0.85)';
    ctx.fillRect(rankBtn.x, rankBtn.y, rankBtn.w, rankBtn.h);
    ctx.strokeStyle = '#80ed99';
    ctx.lineWidth = 1.6;
    ctx.strokeRect(rankBtn.x, rankBtn.y, rankBtn.w, rankBtn.h);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#80ed99';
    ctx.font = 'bold 14px monospace';
    ctx.fillText('スコア（TOP10）を見る', rankBtn.x + rankBtn.w / 2, rankBtn.y + 21);

    const detailCloseBtn = ns.SCORE_DETAIL_CLOSE_BUTTON;
    ctx.fillStyle = 'rgba(34, 54, 45, 0.9)';
    ctx.fillRect(detailCloseBtn.x, detailCloseBtn.y, detailCloseBtn.w, detailCloseBtn.h);
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 1.6;
    ctx.strokeRect(detailCloseBtn.x, detailCloseBtn.y, detailCloseBtn.w, detailCloseBtn.h);
    ctx.fillStyle = '#ffd166';
    ctx.fillText('閉じる [ SPACE ]', detailCloseBtn.x + detailCloseBtn.w / 2, detailCloseBtn.y + 21);
  }

  function drawScoreBoardModal(ctx, game) {
    const W = ns.CANVAS_WIDTH;
    ctx.fillStyle = 'rgba(10, 18, 14, 0.95)';
    ctx.fillRect(68, 24, W - 136, 324);
    ctx.strokeStyle = '#7aa893';
    ctx.lineWidth = 2;
    ctx.strokeRect(68, 24, W - 136, 324);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 18px monospace';
    ctx.fillText('コース別スコア TOP10', W / 2, 50);

    // コース切り替えタブ
    ns.SCORE_BOARD_TABS.forEach((tab) => {
      const c = ns.COURSES[tab.index];
      const active = game.scoreBoardCourseIndex === tab.index;
      ctx.fillStyle = active ? 'rgba(62, 110, 88, 0.95)' : 'rgba(20, 34, 28, 0.9)';
      ctx.fillRect(tab.x, tab.y, tab.w, tab.h);
      ctx.strokeStyle = active ? '#ffd166' : '#587868';
      ctx.lineWidth = active ? 2 : 1;
      ctx.strokeRect(tab.x, tab.y, tab.w, tab.h);

      ctx.fillStyle = active ? '#ffd166' : '#b4d1c3';
      ctx.font = 'bold 12px monospace';
      ctx.fillText(`${c.label}（${c.stations}駅）`, tab.x + tab.w / 2, tab.y + 17);
    });

    const selectedCourse = ns.COURSES[game.scoreBoardCourseIndex] || ns.COURSES[0];
    const list = (game.rankings && game.rankings[selectedCourse.id]) || [];

    for (let i = 0; i < 10; i++) {
      const ry = 98 + i * 20;
      const item = list[i];

      ctx.fillStyle = i % 2 === 0 ? 'rgba(22, 34, 28, 0.65)' : 'rgba(16, 26, 21, 0.65)';
      ctx.fillRect(112, ry, W - 224, 18);

      ctx.textAlign = 'left';
      ctx.font = 'bold 12px monospace';
      ctx.fillStyle =
        i === 0 ? '#ffd166' : i === 1 ? '#e0e6e3' : i === 2 ? '#e59866' : '#9bb8aa';
      ctx.fillText(`${String(i + 1).padStart(2, ' ')}位`, 124, ry + 13);

      if (item) {
        ctx.textAlign = 'right';
        ctx.fillStyle = i === 0 ? '#fff3b0' : '#edf5f0';
        ctx.font = 'bold 13px monospace';
        ctx.fillText(`${item.score.toLocaleString()} pt`, 340, ry + 13);

        ctx.textAlign = 'center';
        ctx.font = 'bold 11px monospace';
        if (item.assistOff) {
          ctx.fillStyle = '#ff9f1c';
          ctx.fillText('[アシストOFF]', 450, ry + 13);
        } else {
          ctx.fillStyle = '#7f9e8f';
          ctx.fillText('[アシストON]', 450, ry + 13);
        }

        ctx.textAlign = 'right';
        ctx.fillStyle = '#7f9e8f';
        ctx.font = '10px monospace';
        ctx.fillText(item.date || '', W - 126, ry + 13);
      } else {
        ctx.textAlign = 'right';
        ctx.fillStyle = '#4e665a';
        ctx.font = '11px monospace';
        ctx.fillText('---', 340, ry + 13);
      }
    }

    const closeBtn = ns.MODAL_CLOSE_BUTTON;
    ctx.fillStyle = 'rgba(62, 110, 88, 0.85)';
    ctx.fillRect(closeBtn.x, closeBtn.y, closeBtn.w, closeBtn.h);
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 1.8;
    ctx.strokeRect(closeBtn.x, closeBtn.y, closeBtn.w, closeBtn.h);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 14px monospace';
    ctx.fillText('閉じる [ SPACE ]', closeBtn.x + closeBtn.w / 2, closeBtn.y + 21);
  }

  function drawAboutModal(ctx) {
    const W = ns.CANVAS_WIDTH;
    ctx.fillStyle = 'rgba(10, 18, 14, 0.95)';
    ctx.fillRect(58, 24, W - 116, 324);
    ctx.strokeStyle = '#7aa893';
    ctx.lineWidth = 2;
    ctx.strokeRect(58, 24, W - 116, 324);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 18px monospace';
    ctx.fillText('このゲームについて', W / 2, 50);

    // 上段枠：基本情報・権利表記・ライセンス
    ctx.fillStyle = 'rgba(20, 34, 28, 0.85)';
    ctx.fillRect(80, 62, W - 160, 88);
    ctx.strokeStyle = '#587868';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(80, 62, W - 160, 88);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#edf5f0';
    ctx.font = 'bold 12px monospace';
    ctx.fillText(`ゲーム名：メトロ、トメルダケ`, 98, 84);
    ctx.fillText(`バージョン：${ns.GAME_VERSION}　／　最終更新日：${ns.LAST_UPDATED}`, 98, 106);
    ctx.fillStyle = '#c2ded1';
    ctx.fillText(`権利表記：Copyright(C)2026 しーさいど　／　ライセンス：MIT License`, 98, 128);

    // 下段枠：データに関する注記
    ctx.fillStyle = 'rgba(20, 34, 28, 0.85)';
    ctx.fillRect(80, 160, W - 160, 134);
    ctx.strokeStyle = '#587868';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(80, 160, W - 160, 134);

    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 13px monospace';
    ctx.fillText('■ データに関する注記', 96, 180);

    ctx.fillStyle = '#80ffdb';
    ctx.font = 'bold 12px "Meiryo", sans-serif';
    ctx.fillText('・本ゲームをプレイしても、データが外部へ送信されたりAI学習に', 102, 200);
    ctx.fillText('　利用されることはありません（スコア等はブラウザ内にのみ保存）。', 102, 217);

    ctx.fillStyle = '#d4e6dc';
    ctx.font = '12px "Meiryo", sans-serif';
    ctx.fillText('・本プロジェクトのコーディング・BGM生成にはAI（Gemini）を使用しています。', 102, 238);
    ctx.fillText('・本ゲームのボイスはIrodori-TTS v4.1-Smallを使用して生成しています。', 102, 258);
    ctx.fillText('・本ゲームは実在の鉄道会社様とは一切関係ありません（駅名は全て架空）。', 102, 278);

    const closeBtn = ns.MODAL_CLOSE_BUTTON;
    ctx.fillStyle = 'rgba(62, 110, 88, 0.85)';
    ctx.fillRect(closeBtn.x, closeBtn.y, closeBtn.w, closeBtn.h);
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 1.8;
    ctx.strokeRect(closeBtn.x, closeBtn.y, closeBtn.w, closeBtn.h);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 14px monospace';
    ctx.fillText('閉じる [ SPACE ]', closeBtn.x + closeBtn.w / 2, closeBtn.y + 21);
  }

  function drawDepartingSplash(ctx, W) {
    ctx.save();
    ctx.fillStyle = 'rgba(8, 14, 11, 0.90)';
    ctx.fillRect(88, 42, W - 176, 282);
    ctx.strokeStyle = '#6a9481';
    ctx.lineWidth = 2;
    ctx.strokeRect(88, 42, W - 176, 282);

    // 大文字タイトル
    ctx.textAlign = 'center';
    ctx.fillStyle = '#edf5f0';
    ctx.font = 'bold 38px "Meiryo", "Hiragino Kaku Gothic ProN", sans-serif';
    ctx.fillText('メトロ、トメルダケ', W / 2, 108);

    // 小文字サブタイトル
    ctx.fillStyle = '#c2ded1';
    ctx.font = 'bold 15px "Meiryo", "Hiragino Kaku Gothic ProN", sans-serif';
    ctx.fillText('とりあえず駅のホームに停めればいいです', W / 2, 148);

    // その下に鉄道用青信号（縦型3灯式・一番下が青点灯）
    const sx = W / 2;
    const sy = 236;
    const boxW = 42;
    const boxH = 104;

    // 支柱
    ctx.fillStyle = '#384640';
    ctx.fillRect(sx - 5, sy + boxH / 2 - 2, 10, 32);

    // 信号機本体
    ctx.fillStyle = '#18201c';
    ctx.fillRect(sx - boxW / 2, sy - boxH / 2, boxW, boxH);
    ctx.strokeStyle = '#5c7268';
    ctx.lineWidth = 2;
    ctx.strokeRect(sx - boxW / 2, sy - boxH / 2, boxW, boxH);

    // 3灯（上：消灯、中：消灯、下：青色点灯）
    const lightOffsets = [-30, 0, 30];
    lightOffsets.forEach((dy, idx) => {
      const ly = sy + dy;
      if (idx === 2) {
        const g = ctx.createRadialGradient(sx, ly, 2, sx, ly, 34);
        g.addColorStop(0, 'rgba(56, 229, 125, 0.92)');
        g.addColorStop(0.5, 'rgba(56, 229, 125, 0.35)');
        g.addColorStop(1, 'rgba(56, 229, 125, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(sx, ly, 34, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#38e57d';
      } else {
        ctx.fillStyle = '#252d29';
      }
      ctx.beginPath();
      ctx.arc(sx, ly, 11, 0, Math.PI * 2);
      ctx.fill();

      if (idx === 2) {
        ctx.fillStyle = 'rgba(220, 255, 235, 0.72)';
        ctx.beginPath();
        ctx.arc(sx - 3, ly - 3, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    ctx.restore();
  }

  function drawTrialModal(ctx, game) {
    const W = ns.CANVAS_WIDTH;
    ctx.fillStyle = 'rgba(10, 18, 14, 0.95)';
    ctx.fillRect(68, 24, W - 136, 324);
    ctx.strokeStyle = '#80ffdb';
    ctx.lineWidth = 2;
    ctx.strokeRect(68, 24, W - 136, 324);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#80ffdb';
    ctx.font = 'bold 18px monospace';
    ctx.fillText('試運転設定（練習・スコア反映なし）', W / 2, 50);

    const cfg = game.trialConfig || {
      loadIndex: 1,
      slopeIndex: 1,
      speedIndex: 1,
      stationIndex: 0,
      curveIndex: 0,
    };

    const drawOptionRow = (label, buttons, selectedIndex, getLabel) => {
      const firstBtn = buttons[0];
      ctx.textAlign = 'right';
      ctx.fillStyle = '#edf5f0';
      ctx.font = 'bold 14px monospace';
      ctx.fillText(label, firstBtn.x - 16, firstBtn.y + 19);

      buttons.forEach((btn) => {
        const isSelected = selectedIndex === btn.index;
        ctx.fillStyle = isSelected ? 'rgba(62, 110, 88, 0.95)' : 'rgba(20, 34, 28, 0.92)';
        ctx.fillRect(btn.x, btn.y, btn.w, btn.h);
        ctx.strokeStyle = isSelected ? '#ffd166' : '#6a9481';
        ctx.lineWidth = isSelected ? 2.2 : 1.4;
        ctx.strokeRect(btn.x, btn.y, btn.w, btn.h);

        ctx.textAlign = 'center';
        ctx.fillStyle = isSelected ? '#ffd166' : '#edf5f0';
        ctx.font = 'bold 14px monospace';
        ctx.fillText(getLabel(btn.index), btn.x + btn.w / 2, btn.y + 19);
      });
    };

    drawOptionRow('乗車率：', ns.TRIAL_LOAD_BUTTONS, cfg.loadIndex, (idx) => {
      const item = ns.LOAD_TYPES[idx];
      return item ? item.name : '';
    });
    drawOptionRow('勾配：', ns.TRIAL_SLOPE_BUTTONS, cfg.slopeIndex, (idx) => {
      const item = ns.SLOPE_TYPES[idx];
      return item ? item.name : '';
    });
    drawOptionRow('進入速度：', ns.TRIAL_SPEED_BUTTONS, cfg.speedIndex, (idx) => {
      const item = ns.TRIAL_SPEED_PRESETS[idx];
      return item ? item.label : '';
    });
    drawOptionRow('練習駅数：', ns.TRIAL_STATION_BUTTONS, cfg.stationIndex ?? 0, (idx) => {
      const item = ns.TRIAL_STATION_PRESETS[idx];
      return item ? item.label : '';
    });
    drawOptionRow('駅形状：', ns.TRIAL_CURVE_BUTTONS, cfg.curveIndex ?? 0, (idx) => {
      const item = ns.TRIAL_CURVE_PRESETS[idx];
      return item ? item.label : '';
    });

    ctx.textAlign = 'center';
    ctx.fillStyle = '#9bb8aa';
    ctx.font = '12px monospace';
    ctx.fillText(
      `アシスト：${game.assistEnabled ? 'ON' : 'OFF'}（タイトル設定） ／ ※スコア・ランキングには反映されません`,
      W / 2,
      264
    );

    const startBtn = ns.TRIAL_START_BUTTON;
    ctx.fillStyle = 'rgba(255, 209, 102, 0.22)';
    ctx.fillRect(startBtn.x, startBtn.y, startBtn.w, startBtn.h);
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 2;
    ctx.strokeRect(startBtn.x, startBtn.y, startBtn.w, startBtn.h);
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 14px monospace';
    ctx.fillText('試運転を開始', startBtn.x + startBtn.w / 2, startBtn.y + 22);

    const closeBtn = ns.TRIAL_CLOSE_BUTTON;
    ctx.fillStyle = 'rgba(34, 54, 45, 0.9)';
    ctx.fillRect(closeBtn.x, closeBtn.y, closeBtn.w, closeBtn.h);
    ctx.strokeStyle = '#7aa893';
    ctx.lineWidth = 1.6;
    ctx.strokeRect(closeBtn.x, closeBtn.y, closeBtn.w, closeBtn.h);
    ctx.fillStyle = '#d8e6df';
    ctx.fillText('閉じる [ ESC ]', closeBtn.x + closeBtn.w / 2, closeBtn.y + 22);
  }
})(window.SubwayGame = window.SubwayGame || {});
