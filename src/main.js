((ns) => {
  function showFatalError(msg, line = '') {
    const box = document.getElementById('error-box');
    if (!box) return;
    box.style.display = 'block';
    box.textContent = `エラーが発生しました:\n${msg}${line ? ` (line: ${line})` : ''}`;
  }

  window.addEventListener('error', (e) => {
    showFatalError(e.message, e.lineno);
  });

  window.addEventListener('unhandledrejection', (e) => {
    showFatalError(e.reason?.message || String(e.reason));
  });

  window.addEventListener('DOMContentLoaded', () => {
    const {
      CANVAS_WIDTH,
      CANVAS_HEIGHT,
      VIEW_HEIGHT,
      OldSubwayAudio,
      BgmPlayer,
      BGM_TRACKS,
      AnnouncementPlayer,
      VOICE_PARTS,
      createGameState,
      handleAction,
      updateGame,
      drawTunnelView,
      drawCabWindowAndRabbit,
      drawViewOverlays,
      drawOldCockpitPanel,
      drawAnnouncementSubtitle,
    } = ns;

    const canvas = document.getElementById('game');
    const ctx = canvas.getContext('2d');
    const muteBtn = document.getElementById('mute-btn');

    const audio = new OldSubwayAudio();
    const getSharedAudioContext = () => {
      audio.init();
      return audio.ctx;
    };
    const bgmPlayer = new BgmPlayer(BGM_TRACKS, getSharedAudioContext);
    const announcementPlayer = new AnnouncementPlayer(VOICE_PARTS, getSharedAudioContext);
    const game = createGameState();

    let lastBgmDesiredKey = null;
    let scoreBoardReturnToDetail = false;
    function getDesiredBgmKey() {
      if (game.state === ns.GAME_STATES.TITLE) {
        return 'title';
      }
      if (
        game.state === ns.GAME_STATES.RESULT &&
        game.stationCount >= game.targetStations
      ) {
        return 'result';
      }
      if (game.state === ns.GAME_STATES.DEPARTING) {
        return null;
      }
      return 'driving';
    }

    function syncBgmByState(force = false) {
      const desiredKey = getDesiredBgmKey();
      if (!force && desiredKey === lastBgmDesiredKey) {
        return;
      }
      lastBgmDesiredKey = desiredKey;
      if (desiredKey === null) {
        bgmPlayer.stop();
      } else {
        bgmPlayer.play(desiredKey);
      }
    }

    function unlockAudioOnGesture() {
      audio.init();
      const wasUnlocked = bgmPlayer.unlocked;
      bgmPlayer.unlock();
      if (!wasUnlocked) {
        syncBgmByState(true);
      }
    }

    function toggleMuteUI() {
      audio.init();
      const wasUnlocked = bgmPlayer.unlocked;
      bgmPlayer.unlock();
      announcementPlayer.unlock();
      const muted = audio.toggleMute();
      bgmPlayer.setMuted(muted);
      announcementPlayer.setMuted(muted);
      if (!wasUnlocked) {
        syncBgmByState(true);
      }
      muteBtn.textContent = muted ? '音: OFF [M]' : '音: ON [M]';
      if (
        game.state !== ns.GAME_STATES.TITLE &&
        game.state !== ns.GAME_STATES.DEPARTING
      ) {
        game.fx.flashText = muted ? '音声: OFF' : '音声: ON';
        game.fx.flashColor = muted ? '#ff9f1c' : '#80ed99';
        game.fx.flashTimer = 1.0;
      }
    }

    muteBtn.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
    });
    muteBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleMuteUI();
      muteBtn.blur();
    });

    window.addEventListener('keydown', (e) => {
      if (e.code === 'KeyM' && !e.repeat) {
        e.preventDefault();
        toggleMuteUI();
        return;
      }
      if (game.state === ns.GAME_STATES.TITLE && !e.repeat) {
        if (game.showTrialModal) {
          if (e.code === 'Escape') {
            e.preventDefault();
            game.showTrialModal = false;
            unlockAudioOnGesture();
            audio.playHandleClunk();
          } else {
            unlockAudioOnGesture();
          }
          return;
        }
        if (game.showScoreBoard || game.showAbout || game.showHelp) {
          if (e.code === 'Space' || e.code === 'Escape') {
            e.preventDefault();
            game.showScoreBoard = false;
            game.showAbout = false;
            game.showHelp = false;
            unlockAudioOnGesture();
            audio.playHandleClunk();
          } else if (game.showScoreBoard && e.code === 'ArrowLeft') {
            e.preventDefault();
            game.scoreBoardCourseIndex =
              (game.scoreBoardCourseIndex + ns.COURSES.length - 1) % ns.COURSES.length;
            unlockAudioOnGesture();
            audio.playHandleClunk();
          } else if (game.showScoreBoard && e.code === 'ArrowRight') {
            e.preventDefault();
            game.scoreBoardCourseIndex =
              (game.scoreBoardCourseIndex + 1) % ns.COURSES.length;
            unlockAudioOnGesture();
            audio.playHandleClunk();
          } else {
            unlockAudioOnGesture();
          }
          return;
        }
        if (e.code === 'ArrowLeft') {
          e.preventDefault();
          game.selectedCourseIndex =
            (game.selectedCourseIndex + ns.COURSES.length - 1) % ns.COURSES.length;
          unlockAudioOnGesture();
          audio.playHandleClunk();
          return;
        }
        if (e.code === 'ArrowRight') {
          e.preventDefault();
          game.selectedCourseIndex = (game.selectedCourseIndex + 1) % ns.COURSES.length;
          unlockAudioOnGesture();
          audio.playHandleClunk();
          return;
        }
        if (e.code === 'Digit1') {
          e.preventDefault();
          game.selectedCourseIndex = 0;
          unlockAudioOnGesture();
          audio.playHandleClunk();
          return;
        }
        if (e.code === 'Digit2') {
          e.preventDefault();
          game.selectedCourseIndex = 1;
          unlockAudioOnGesture();
          audio.playHandleClunk();
          return;
        }
        if (e.code === 'Digit3') {
          e.preventDefault();
          game.selectedCourseIndex = 2;
          unlockAudioOnGesture();
          audio.playHandleClunk();
          return;
        }
        if (e.code === 'KeyA') {
          e.preventDefault();
          game.assistEnabled = !game.assistEnabled;
          unlockAudioOnGesture();
          audio.playHandleClunk();
          return;
        }
      }
      if (game.state === ns.GAME_STATES.RESULT && !e.repeat) {
        if (game.showScoreBoard || game.showScoreDetail) {
          if (e.code === 'Space' || e.code === 'Escape') {
            e.preventDefault();
            if (game.showScoreBoard && scoreBoardReturnToDetail) {
              game.showScoreBoard = false;
              game.showScoreDetail = true;
              scoreBoardReturnToDetail = false;
            } else {
              game.showScoreBoard = false;
              game.showScoreDetail = false;
              scoreBoardReturnToDetail = false;
            }
            unlockAudioOnGesture();
            audio.playHandleClunk();
          } else if (game.showScoreBoard && e.code === 'ArrowLeft') {
            e.preventDefault();
            game.scoreBoardCourseIndex =
              (game.scoreBoardCourseIndex + ns.COURSES.length - 1) % ns.COURSES.length;
            unlockAudioOnGesture();
            audio.playHandleClunk();
          } else if (game.showScoreBoard && e.code === 'ArrowRight') {
            e.preventDefault();
            game.scoreBoardCourseIndex =
              (game.scoreBoardCourseIndex + 1) % ns.COURSES.length;
            unlockAudioOnGesture();
            audio.playHandleClunk();
          } else {
            unlockAudioOnGesture();
          }
          return;
        }
      }
      if (e.code === 'Space' && !e.repeat) {
        e.preventDefault();
        handleAction(game, audio, announcementPlayer);
        unlockAudioOnGesture();
        syncBgmByState();
      }
    });

    function inRect(cx, cy, r) {
      return cx >= r.x && cx <= r.x + r.w && cy >= r.y && cy <= r.y + r.h;
    }

    canvas.addEventListener('contextmenu', (e) => {
      e.preventDefault();
    });

    canvas.addEventListener('pointerdown', (e) => {
      if (!e.isPrimary) {
        return;
      }
      if (e.pointerType === 'mouse' && e.button !== 0) {
        return;
      }
      e.preventDefault();
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) {
        return;
      }
      const cx = ((e.clientX - rect.left) / rect.width) * CANVAS_WIDTH;
      const cy = ((e.clientY - rect.top) / rect.height) * CANVAS_HEIGHT;

      if (game.state === ns.GAME_STATES.TITLE) {
        if (game.showTrialModal) {
          const hitLoad = ns.TRIAL_LOAD_BUTTONS.find((b) => inRect(cx, cy, b));
          if (hitLoad) {
            game.trialConfig.loadIndex = hitLoad.index;
            unlockAudioOnGesture();
            audio.playHandleClunk();
            return;
          }
          const hitSlope = ns.TRIAL_SLOPE_BUTTONS.find((b) => inRect(cx, cy, b));
          if (hitSlope) {
            game.trialConfig.slopeIndex = hitSlope.index;
            unlockAudioOnGesture();
            audio.playHandleClunk();
            return;
          }
          const hitSpeed = ns.TRIAL_SPEED_BUTTONS.find((b) => inRect(cx, cy, b));
          if (hitSpeed) {
            game.trialConfig.speedIndex = hitSpeed.index;
            unlockAudioOnGesture();
            audio.playHandleClunk();
            return;
          }
          const hitStation = ns.TRIAL_STATION_BUTTONS.find((b) => inRect(cx, cy, b));
          if (hitStation) {
            game.trialConfig.stationIndex = hitStation.index;
            unlockAudioOnGesture();
            audio.playHandleClunk();
            return;
          }
          const hitCurve = ns.TRIAL_CURVE_BUTTONS.find((b) => inRect(cx, cy, b));
          if (hitCurve) {
            game.trialConfig.curveIndex = hitCurve.index;
            unlockAudioOnGesture();
            audio.playHandleClunk();
            return;
          }
          if (inRect(cx, cy, ns.TRIAL_START_BUTTON)) {
            ns.startTrialRun(game, audio, announcementPlayer);
            unlockAudioOnGesture();
            syncBgmByState();
            return;
          }
          if (inRect(cx, cy, ns.TRIAL_CLOSE_BUTTON)) {
            game.showTrialModal = false;
            unlockAudioOnGesture();
            audio.playHandleClunk();
            return;
          }
          unlockAudioOnGesture();
          return;
        }
        if (game.showScoreBoard) {
          const hitTab = ns.SCORE_BOARD_TABS.find((tab) => inRect(cx, cy, tab));
          if (hitTab) {
            game.scoreBoardCourseIndex = hitTab.index;
            unlockAudioOnGesture();
            audio.playHandleClunk();
            return;
          }
          if (inRect(cx, cy, ns.MODAL_CLOSE_BUTTON)) {
            game.showScoreBoard = false;
            unlockAudioOnGesture();
            audio.playHandleClunk();
            return;
          }
          unlockAudioOnGesture();
          return;
        }

        if (game.showAbout) {
          if (inRect(cx, cy, ns.MODAL_CLOSE_BUTTON)) {
            game.showAbout = false;
            unlockAudioOnGesture();
            audio.playHandleClunk();
            return;
          }
          unlockAudioOnGesture();
          return;
        }

        if (game.showHelp) {
          if (inRect(cx, cy, ns.TITLE_HELP_CLOSE_BUTTON)) {
            game.showHelp = false;
            unlockAudioOnGesture();
            audio.playHandleClunk();
            return;
          }
          unlockAudioOnGesture();
          return;
        }

        const hit = ns.TITLE_COURSE_BUTTONS.find((b) => inRect(cx, cy, b));
        if (hit) {
          game.selectedCourseIndex = hit.index;
          unlockAudioOnGesture();
          audio.playHandleClunk();
          return;
        }
        if (inRect(cx, cy, ns.TITLE_ASSIST_BUTTON)) {
          game.assistEnabled = !game.assistEnabled;
          unlockAudioOnGesture();
          audio.playHandleClunk();
          return;
        }
        if (inRect(cx, cy, ns.TITLE_HELP_BUTTON)) {
          game.showHelp = true;
          unlockAudioOnGesture();
          audio.playHandleClunk();
          return;
        }
        if (inRect(cx, cy, ns.TITLE_SCORE_BUTTON)) {
          game.scoreBoardCourseIndex = game.selectedCourseIndex;
          game.showScoreBoard = true;
          unlockAudioOnGesture();
          audio.playHandleClunk();
          return;
        }
        if (inRect(cx, cy, ns.TITLE_ABOUT_BUTTON)) {
          game.showAbout = true;
          unlockAudioOnGesture();
          audio.playHandleClunk();
          return;
        }
        if (inRect(cx, cy, ns.TITLE_TRIAL_BUTTON)) {
          game.showTrialModal = true;
          unlockAudioOnGesture();
          audio.playHandleClunk();
          return;
        }
        if (inRect(cx, cy, ns.TITLE_START_BUTTON)) {
          handleAction(game, audio, announcementPlayer);
          unlockAudioOnGesture();
          syncBgmByState();
          return;
        }
        unlockAudioOnGesture();
        return;
      }

      if (game.state === ns.GAME_STATES.RESULT) {
        if (game.showScoreBoard) {
          const hitTab = ns.SCORE_BOARD_TABS.find((tab) => inRect(cx, cy, tab));
          if (hitTab) {
            game.scoreBoardCourseIndex = hitTab.index;
            unlockAudioOnGesture();
            audio.playHandleClunk();
            return;
          }
          if (inRect(cx, cy, ns.MODAL_CLOSE_BUTTON)) {
            game.showScoreBoard = false;
            if (scoreBoardReturnToDetail) {
              game.showScoreDetail = true;
              scoreBoardReturnToDetail = false;
            }
            unlockAudioOnGesture();
            audio.playHandleClunk();
            return;
          }
          unlockAudioOnGesture();
          return;
        }

        if (game.showScoreDetail) {
          if (inRect(cx, cy, ns.SCORE_DETAIL_RANKING_BUTTON)) {
            game.showScoreDetail = false;
            game.scoreBoardCourseIndex = game.selectedCourseIndex;
            game.showScoreBoard = true;
            scoreBoardReturnToDetail = true;
            unlockAudioOnGesture();
            audio.playHandleClunk();
            return;
          }
          if (inRect(cx, cy, ns.SCORE_DETAIL_CLOSE_BUTTON)) {
            game.showScoreDetail = false;
            scoreBoardReturnToDetail = false;
            unlockAudioOnGesture();
            audio.playHandleClunk();
            return;
          }
          unlockAudioOnGesture();
          return;
        }

        if (game.resultLockTimer > 0) {
          return;
        }

        const isFinalStation = game.stationCount >= game.targetStations;
        if (!isFinalStation && inRect(cx, cy, ns.RESULT_QUIT_BUTTON)) {
          scoreBoardReturnToDetail = false;
          unlockAudioOnGesture();
          audio.playHandleClunk();
          announcementPlayer.stop();
          ns.resetToTitle(game);
          syncBgmByState();
          return;
        }

        if (!game.isTrialRun) {
          const detailBtn = isFinalStation
            ? ns.RESULT_FINAL_DETAIL_BUTTON
            : ns.RESULT_DETAIL_BUTTON;
          if (inRect(cx, cy, detailBtn)) {
            game.showScoreDetail = true;
            unlockAudioOnGesture();
            audio.playHandleClunk();
            return;
          }

          if (isFinalStation && inRect(cx, cy, ns.RESULT_COPY_BUTTON)) {
            unlockAudioOnGesture();
            audio.playHandleClunk();
            const shareText = buildShareText(game);
            copyTextToClipboard(shareText).then((copied) => {
              if (copied) {
                game.copyFeedbackUntil = performance.now() + 2000;
                ns.triggerFlash(game, 'SNS用テキストをコピーしました！', '#80ed99');
              } else {
                ns.triggerFlash(game, 'コピーに失敗しました', '#ff9f1c');
              }
            });
            return;
          }

          if (isFinalStation && inRect(cx, cy, ns.RESULT_X_BUTTON)) {
            unlockAudioOnGesture();
            audio.playHandleClunk();
            const shareText = buildShareText(game);
            const intentUrl = 'https://twitter.com/intent/tweet?text=' + encodeURIComponent(shareText);
            window.open(intentUrl, '_blank', 'noopener,noreferrer');
            return;
          }
        }
      }

      handleAction(game, audio, announcementPlayer);
      unlockAudioOnGesture();
      syncBgmByState();
    });

    function draw() {
      const showMuteBtn =
        game.state === ns.GAME_STATES.TITLE &&
        !game.showHelp &&
        !game.showAbout &&
        !game.showScoreBoard &&
        !game.showTrialModal;
      muteBtn.style.display = showMuteBtn ? 'block' : 'none';

      ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, CANVAS_WIDTH, VIEW_HEIGHT);
      ctx.clip();

      drawTunnelView(ctx, game);
      drawCabWindowAndRabbit(ctx, game);
      drawViewOverlays(ctx, game);

      ctx.restore();

      // 振動時でもパネル外周に黒隙間が見えないよう背景を敷いてから描画
      ctx.fillStyle = '#192621';
      ctx.fillRect(0, VIEW_HEIGHT, CANVAS_WIDTH, CANVAS_HEIGHT - VIEW_HEIGHT);
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, VIEW_HEIGHT, CANVAS_WIDTH, CANVAS_HEIGHT - VIEW_HEIGHT);
      ctx.clip();
      ctx.translate(game.fx.shakeX * 0.35, game.fx.shakeY * 0.35);
      drawOldCockpitPanel(ctx, game);
      ctx.restore();

      // 字幕は車体の揺れに影響されないよう独立して描画
      drawAnnouncementSubtitle(ctx, game, 400, VIEW_HEIGHT + 112);
    }

    let lastTime = performance.now();
    function loop(now) {
      const dt = Math.max(0, Math.min(0.05, (now - lastTime) / 1000));
      lastTime = now;
      updateGame(game, audio, dt, announcementPlayer);
      syncBgmByState();
      draw();
      requestAnimationFrame(loop);
    }

    draw();
    requestAnimationFrame(loop);
  });

  function buildShareText(game) {
    const course = ns.COURSES[game.selectedCourseIndex] || ns.COURSES[0];
    const overall = ns.computeOverallEvaluation(game);
    const addPt = game.lastStationScore ? game.lastStationScore.total : 0;
    const evalPt = `最終駅+${addPt.toLocaleString()}pt`;
    const scoreText = `合計${game.score.toLocaleString()}pt`;
    const diffText = `${course.label}・アシスト${game.assistEnabled ? 'ON' : 'OFF'}`;
    return [
      `【総合評価：${overall.title}】${overall.comment}`,
      `${evalPt} ${scoreText} ${diffText}`,
      'https://seasideexp.github.io/subway-tekito-drive/',
      '#メトロトメルダケ',
    ].join('\n');
  }

  function copyTextToClipboard(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard
        .writeText(text)
        .then(() => true)
        .catch(() => fallbackCopyText(text));
    }
    return Promise.resolve(fallbackCopyText(text));
  }

  function fallbackCopyText(text) {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    let ok = false;
    try {
      ok = Boolean(document.execCommand('copy'));
    } catch (_e) {
      ok = false;
    }
    document.body.removeChild(textarea);
    return ok;
  }
})(window.SubwayGame = window.SubwayGame || {});
