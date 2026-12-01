((ns) => {
  function triggerFlash(game, text, color) {
    game.fx.flashText = text;
    game.fx.flashColor = color;
    game.fx.flashTimer = 1.1;
  }
  ns.triggerFlash = triggerFlash;

  function prepareDepartureState(game, route, targetStations, isTrialRun) {
    const { GAME_STATES } = ns;
    const { train, fx } = game;
    if (game.doorTimerId) {
      clearTimeout(game.doorTimerId);
      game.doorTimerId = null;
    }
    game.isTrialRun = Boolean(isTrialRun);
    game.showTrialModal = false;
    game.targetStations = targetStations;
    game.route = route;
    game.runLog = [];
    game.score = 0;
    game.lastStationScore = null;
    game.isNewRecord = false;
    game.stationCount = 0;
    game.streak = 0;
    game.resultLockTimer = 0;
    game.copyFeedbackUntil = 0;
    game.env.isCurve = false;
    game.env.isSharpCurve = false;
    game.env.track = null;
    train.pos = 0;
    train.speed = 0;
    train.brakePressure = 0;
    train.targetPressure = 0;
    train.decel = 0;
    train.notchIndex = ns.NOTCH_INDEX.COAST;
    train.lastJointPos = 0;
    train.passedPoint = false;
    train.doorOpen = false;
    fx.strapAngle = 0;
    fx.strapVel = 0;
    fx.shakeMag = 0;
    fx.shakeX = 0;
    fx.shakeY = 0;
    fx.pitchY = 0;
    fx.pitchVel = 0;
    fx.flashText = '';
    fx.flashTimer = 0;
    fx.lampFlash = 0;
    game.departTimer = 2.5;
    game.state = GAME_STATES.DEPARTING;
  }

  /**
   * プレイヤーの主操作（Space / クリック）を現在の状態に応じて処理する
   */
  ns.handleAction = function handleAction(game, audio, announcementPlayer) {
    audio.init();
    if (announcementPlayer) {
      announcementPlayer.unlock();
    }

    const { GAME_STATES, BRAKE_CONFIG } = ns;
    const { state, train, env, fx, judgments } = game;

    if (state === GAME_STATES.TITLE) {
      if (announcementPlayer) announcementPlayer.stop();
      const course = ns.COURSES[game.selectedCourseIndex] || ns.COURSES[0];
      const route = ns.createRandomRoute(ns.STATION_POOL, course.stations);
      prepareDepartureState(game, route, course.stations, false);
      audio.playDepartureSignal();
      return;
    }

    if (state === GAME_STATES.DEPARTING) {
      return;
    }

    if (state === GAME_STATES.RESULT) {
      if (game.resultLockTimer > 0) {
        return;
      }
      if (announcementPlayer) announcementPlayer.stop();
      if (game.stationCount >= game.targetStations) {
        ns.resetToTitle(game);
      } else {
        ns.initStation(game);
      }
      return;
    }

    if (state === GAME_STATES.APPROACHING) {
      train.brakeStartSpeed = Math.max(0.1, train.speed);
      train.notchIndex = ns.NOTCH_INDEX.BRAKE_STRONG;
      train.targetPressure = BRAKE_CONFIG.step1.targetPressure;
      train.decel = env.baseDecel * BRAKE_CONFIG.step1.decelMultiplier;
      fx.pitchVel += 42;
      fx.strapVel += 2.2;
      fx.shakeMag = Math.max(fx.shakeMag, 3.5);
      audio.playBrakeApply();
      triggerFlash(game, '制動投入', '#f28482');
      game.state = GAME_STATES.BRAKING_1;
      return;
    }

    if (state === GAME_STATES.BRAKING_1) {
      const refSpeed = Math.max(0.1, train.brakeStartSpeed || train.initSpeed);
      const ratio = train.speed / refSpeed;
      const { step2 } = BRAKE_CONFIG;
      judgments.secondRatio = ratio;

      if (ratio >= step2.excellentRatioMin && ratio <= step2.excellentRatioMax) {
        judgments.second = 'EXCELLENT';
        fx.strapVel -= 1.1;
        triggerFlash(game, '一次緩め・神業！', '#80ffdb');
      } else if (ratio >= step2.perfectRatioMin && ratio <= step2.perfectRatioMax) {
        judgments.second = 'PERFECT';
        fx.strapVel -= 1.0;
        triggerFlash(game, '一次緩め・極上', '#b5e48c');
      } else if (ratio >= step2.goodRatioMin && ratio <= step2.goodRatioMax) {
        judgments.second = 'GOOD';
        fx.shakeMag = Math.max(fx.shakeMag, 3.0);
        triggerFlash(game, '一次緩め・良好', '#ffd166');
      } else {
        judgments.second = 'MISS';
        fx.shakeMag = Math.max(fx.shakeMag, 9.0);
        fx.strapVel += 4.2;
        fx.pitchVel += 70;
        triggerFlash(game, '一次緩め・衝撃！', '#ff595e');
      }

      audio.playAirRelease(judgments.second, false);
      train.notchIndex = ns.NOTCH_INDEX.BRAKE_MID;
      train.targetPressure = step2.targetPressure;
      train.decel = env.baseDecel * step2.decelMultiplier;
      game.state = GAME_STATES.BRAKING_2;
      return;
    }

    if (state === GAME_STATES.BRAKING_2) {
      const kmh = train.speed * 3.6;
      const { step3 } = BRAKE_CONFIG;
      judgments.thirdKmh = kmh;

      if (kmh >= step3.excellentKmhMin && kmh <= step3.excellentKmhMax) {
        judgments.third = 'EXCELLENT';
        fx.strapVel *= 0.1;
        triggerFlash(game, '最終緩め・神業！', '#80ffdb');
      } else if (kmh >= step3.perfectKmhMin && kmh <= step3.perfectKmhMax) {
        judgments.third = 'PERFECT';
        fx.strapVel *= 0.2;
        triggerFlash(game, '最終緩め・極上', '#80ed99');
      } else if (kmh >= step3.goodKmhMin && kmh <= step3.goodKmhMax) {
        judgments.third = 'GOOD';
        fx.shakeMag = Math.max(fx.shakeMag, 2.5);
        triggerFlash(game, '最終緩め・良好', '#ffd166');
      } else {
        judgments.third = 'MISS';
        fx.shakeMag = Math.max(fx.shakeMag, 10.0);
        fx.strapVel += 4.8;
        triggerFlash(game, 'タイミング外れ！', '#ff595e');
      }

      audio.playAirRelease(judgments.third, true);
      train.notchIndex = ns.NOTCH_INDEX.BRAKE_WEAK;
      train.targetPressure = step3.targetPressure;
      train.decel = env.baseDecel * step3.decelMultiplier;
      game.state = GAME_STATES.STOPPING;
    }
  };

  /**
   * 試運転モード（1〜3駅練習・スコア反映なし）を開始する
   */
  ns.startTrialRun = function startTrialRun(game, audio, announcementPlayer) {
    audio.init();
    if (announcementPlayer) {
      announcementPlayer.unlock();
      announcementPlayer.stop();
    }

    const stationPreset =
      ns.TRIAL_STATION_PRESETS[(game.trialConfig && game.trialConfig.stationIndex) || 0] ||
      ns.TRIAL_STATION_PRESETS[0];
    const route = ns.createRandomRoute(ns.STATION_POOL, stationPreset.count, null);
    prepareDepartureState(game, route, stationPreset.count, true);
    audio.playDepartureSignal();
  };

  function formatConditionShort(env) {
    const loadMap = { 0: '空', 1: '普', 2: '満' };
    const slopeMap = { 1: '上', 0: '平', '-1': '下' };
    const l = loadMap[env.load.code] || '普';
    const s = slopeMap[env.slope.code] || '平';
    return `${l}/${s}`;
  }

  function applyStationScore(game, s2, s3, isHomeStop) {
    if (game.isTrialRun) {
      game.lastStationScore = {
        total: 0,
        base: 0,
        excellentBonus: 0,
        timingScore: 0,
        rabbitScore: 0,
        streakBonus: 0,
        multiplier: 1,
      };
      const lastLog = game.runLog[game.runLog.length - 1];
      if (lastLog) {
        lastLog.score = 0;
        lastLog.assistOff = !game.assistEnabled;
      }
      return;
    }
    const cfg = ns.SCORE_CONFIG;
    let total = 0;
    if (!isHomeStop) {
      game.lastStationScore = {
        total: 0,
        base: 0,
        excellentBonus: 0,
        timingScore: 0,
        rabbitScore: 0,
        streakBonus: 0,
        multiplier: game.assistEnabled ? 1 : cfg.assistOffMultiplier,
      };
    } else {
      const base = cfg.baseByResult[game.resultText] || 0;
      const hasMiss = s2 === 'MISS' || s3 === 'MISS';
      const excellentCount = (s2 === 'EXCELLENT' ? 1 : 0) + (s3 === 'EXCELLENT' ? 1 : 0);
      // 片方 MISS を含む停車（カックン／やや揺れ）で上位ランク（快適停車）を逆転しないよう制御
      const excellentBonus = hasMiss ? 0 : excellentCount * cfg.excellentBonusEach;

      // 操作タイミングの理想中心値からの誤差に基づく連続スコア（1点刻み）
      let timing2 = 0;
      if (s2 !== 'MISS' && typeof game.judgments.secondRatio === 'number') {
        const center2 = (ns.BRAKE_CONFIG.step2.perfectRatioMin + ns.BRAKE_CONFIG.step2.perfectRatioMax) * 0.5;
        const diff2 = Math.abs(game.judgments.secondRatio - center2);
        timing2 = Math.round(Math.max(0, 1 - diff2 / 0.21) * cfg.timingMaxEach);
      }
      let timing3 = 0;
      if (s3 !== 'MISS' && typeof game.judgments.thirdKmh === 'number') {
        const center3 = (ns.BRAKE_CONFIG.step3.perfectKmhMin + ns.BRAKE_CONFIG.step3.perfectKmhMax) * 0.5;
        const diff3 = Math.abs(game.judgments.thirdKmh - center3);
        timing3 = Math.round(Math.max(0, 1 - diff3 / 10.5) * cfg.timingMaxEach);
      }
      const timingScore = timing2 + timing3;

      // ウサギの揺れ幅・衝動の小ささに基づく連続スコア（勾配の静的傾きを除いた偏差＋角速度で公平に評価）
      // 緩め操作を一度も行わずに停車した場合は安定スコアを付与しない
      let rabbitScore = 0;
      if (game.judgments.second !== null || game.judgments.third !== null) {
        const stopSlopeTilt = -game.env.slope.code * 0.14;
        const stopSwingMetric =
          Math.abs(game.fx.strapAngle - stopSlopeTilt) + Math.abs(game.fx.strapVel) * 0.08;
        const maxStrap = Math.max(game.stationMaxStrap || 0, stopSwingMetric);
        rabbitScore = Math.round(
          Math.max(0, 1 - Math.min(1.4, maxStrap) / 1.4) * cfg.rabbitStabilityMax
        );
      }

      const streakBonus = game.streak * cfg.streakBonusStep;
      const multiplier = game.assistEnabled ? 1 : cfg.assistOffMultiplier;
      total = Math.round(
        (base + excellentBonus + timingScore + rabbitScore + streakBonus) * multiplier
      );

      game.score += total;
      game.lastStationScore = {
        total,
        base,
        excellentBonus,
        timingScore,
        rabbitScore,
        streakBonus,
        multiplier,
      };
    }

    const lastLog = game.runLog[game.runLog.length - 1];
    if (lastLog) {
      lastLog.score = total;
      lastLog.assistOff = !game.assistEnabled;
      if (game.lastStationScore) {
        lastLog.base = game.lastStationScore.base + game.lastStationScore.excellentBonus;
        lastLog.timingScore = game.lastStationScore.timingScore;
        lastLog.rabbitScore = game.lastStationScore.rabbitScore;
        lastLog.streakBonus = game.lastStationScore.streakBonus;
        lastLog.multiplier = game.lastStationScore.multiplier;
      }
    }

    if (game.stationCount >= game.targetStations) {
      const course = ns.COURSES[game.selectedCourseIndex] || ns.COURSES[0];
      const saved = ns.saveCourseRanking(course.id, game.score, !game.assistEnabled);
      game.rankings = saved.rankings;
      game.isNewRecord = saved.isNewRecord;
    }
  }

  /**
   * 停車またはオーバーラン時のリザルト判定
   */
  ns.finishStation = function finishStation(game, audio, overrun, announcementPlayer) {
    const { GAME_STATES } = ns;
    const { train, env, fx, judgments } = game;

    if (announcementPlayer) {
      announcementPlayer.stop();
    }

    game.state = GAME_STATES.RESULT;
    game.resultLockTimer = 0.5;
    train.speed = 0;
    train.decel = 0;
    train.targetPressure = overrun ? 100 : 38;

    if (overrun) {
      game.streak = 0;
      train.notchIndex = ns.NOTCH_INDEX.EMERGENCY;
      fx.shakeMag = 18;
      fx.strapVel += 9.0;
      fx.pitchVel += 120;
      audio.playOverrunAlarm();
      audio.playThud(1.1);
      game.resultText = 'オーバーラン';
      game.resultSub = 'ホームを通過し非常制動が作動しました';
      game.runLog.push({
        stationName: env.stationName,
        shortGrade: 'OVR',
        conditionShort: formatConditionShort(env),
        signalAspect: env.signalAspect,
      });
      applyStationScore(game, null, null, false);
      return;
    }

    const s2 = judgments.second || 'MISS';
    const s3 = judgments.third || 'MISS';

    if (s3 === 'MISS') {
      fx.shakeMag = 16;
      fx.strapVel -= 8.5;
      fx.pitchVel -= 135;
      audio.playThud(1.0);
    } else if (s3 === 'GOOD') {
      fx.shakeMag = 4.5;
      fx.strapVel -= 2.2;
      fx.pitchVel -= 35;
      audio.playThud(0.32);
    } else if (s3 === 'EXCELLENT') {
      fx.shakeMag = 0.2;
      fx.strapVel *= 0.08;
    } else {
      fx.shakeMag = 0.5;
      fx.strapVel *= 0.15;
    }

    if (train.pos < env.homeStart) {
      game.streak = 0;
      game.resultText = '手前停車';
      game.resultSub = 'ホームに届きませんでした（制動が早すぎます）';
      game.runLog.push({
        stationName: env.stationName,
        shortGrade: '手前',
        conditionShort: formatConditionShort(env),
        signalAspect: env.signalAspect,
      });
      audio.playResultJingle(game.resultText);
      applyStationScore(game, s2, s3, false);
      return;
    }

    game.streak++;
    game.doorTimerId = setTimeout(() => {
      game.doorTimerId = null;
      if (game.state === GAME_STATES.RESULT) {
        train.doorOpen = true;
        audio.playDoorOpen();
      }
    }, 450);

    const is2PerfectOrBetter = s2 === 'EXCELLENT' || s2 === 'PERFECT';
    const is3PerfectOrBetter = s3 === 'EXCELLENT' || s3 === 'PERFECT';
    const conditionShort = formatConditionShort(env);
    const signalAspect = env.signalAspect;

    if (s2 === 'EXCELLENT' && s3 === 'EXCELLENT') {
      game.resultText = '真・極上停車';
      game.resultSub = 'あなたが神運転士ですか';
      game.runLog.push({ stationName: env.stationName, shortGrade: '真極上', conditionShort, signalAspect });
    } else if (is2PerfectOrBetter && is3PerfectOrBetter) {
      game.resultText = '極上停車';
      game.resultSub = 'ウサギも揺れない、職人の3拍子ブレーキです。';
      game.runLog.push({ stationName: env.stationName, shortGrade: '極上', conditionShort, signalAspect });
    } else if (s2 !== 'MISS' && s3 !== 'MISS') {
      game.resultText = '快適停車';
      game.resultSub = '停まった事にも気づきませんでした';
      game.runLog.push({ stationName: env.stationName, shortGrade: '快適', conditionShort, signalAspect });
    } else if (s3 === 'MISS') {
      game.resultText = 'カックン停車';
      game.resultSub = '運転士さん、しっかりして！';
      game.runLog.push({ stationName: env.stationName, shortGrade: 'ｶｯｸﾝ', conditionShort, signalAspect });
    } else {
      game.resultText = 'やや揺れ停車';
      game.resultSub = 'おおっと！';
      game.runLog.push({ stationName: env.stationName, shortGrade: '揺れ', conditionShort, signalAspect });
    }

    audio.playResultJingle(game.resultText);
    applyStationScore(game, s2, s3, true);
  };

  /**
   * 全駅の走行結果（runLog）から既存の評価システム・コメントを流用して総合評価を算出する
   */
  ns.computeOverallEvaluation = function computeOverallEvaluation(game) {
    const gradeWeights = {
      真極上: 6,
      極上: 5,
      快適: 4,
      揺れ: 3,
      ｶｯｸﾝ: 2,
      手前: 1,
      OVR: 0,
    };
    const evaluations = [
      { title: 'オーバーラン', comment: 'ホームを通過し非常制動が作動しました' },
      { title: '手前停車', comment: 'ホームに届きませんでした（制動が早すぎます）' },
      { title: 'カックン停車', comment: '運転士さん、しっかりして！' },
      { title: 'やや揺れ停車', comment: 'おおっと！' },
      { title: '快適停車', comment: '停まった事にも気づきませんでした' },
      { title: '極上停車', comment: 'ウサギも揺れない、職人の3拍子ブレーキです。' },
      { title: '真・極上停車', comment: 'あなたが神運転士ですか' },
    ];

    const log = game.runLog || [];
    if (log.length === 0) {
      return {
        title: game.resultText || '快適停車',
        comment: game.resultSub || '停まった事にも気づきませんでした',
      };
    }

    let sum = 0;
    let hasOverrun = false;
    let hasShortStop = false;
    let allTrueExcellent = true;
    for (let i = 0; i < log.length; i++) {
      const grade = log[i].shortGrade;
      const w = gradeWeights[grade];
      sum += typeof w === 'number' ? w : 4;
      if (grade === 'OVR') hasOverrun = true;
      if (grade === '手前') hasShortStop = true;
      if (grade !== '真極上') allTrueExcellent = false;
    }

    let idx = Math.max(0, Math.min(evaluations.length - 1, Math.round(sum / log.length)));
    // 全駅「真極上」でない場合は最高ランク（真・極上停車）に繰り上がらないようにする
    if (!allTrueExcellent && idx >= 6) {
      idx = 5;
    }
    // オーバーラン・手前停車がある場合は上位ランクを制限し、逆にOVR未発生なら「オーバーラン」に落とさない
    if (hasOverrun) {
      idx = Math.min(idx, 3);
    } else {
      if (hasShortStop) {
        idx = Math.min(idx, 4);
      }
      if (idx === 0) {
        idx = 1;
      }
    }
    return evaluations[idx];
  };

  /**
   * 1フレーム分の物理・音・状態更新
   */
  ns.updateGame = function updateGame(game, audio, dt, announcementPlayer) {
    const { GAME_STATES, STATION_CONFIG } = ns;
    const { state, train, env, fx } = game;

    if (state === GAME_STATES.DEPARTING) {
      game.departTimer = Math.max(0, game.departTimer - dt);
      audio.updateContinuous(0, 0, false, false, false);
      if (game.departTimer <= 0) {
        ns.initStation(game);
      }
      return;
    }

    const isBraking =
      state === GAME_STATES.BRAKING_1 ||
      state === GAME_STATES.BRAKING_2 ||
      state === GAME_STATES.STOPPING;
    const isRunning =
      state !== GAME_STATES.TITLE &&
      state !== GAME_STATES.DEPARTING &&
      state !== GAME_STATES.RESULT;

    const activeDecel = isBraking ? train.decel : 0;
    // ウサギは左斜め前向き（+角が前方）のため、上り勾配(+1)では後方(-)・下り勾配(-1)では前方(+)へ傾く
    const slopeTilt =
      state !== GAME_STATES.TITLE && state !== GAME_STATES.DEPARTING
        ? -env.slope.code * 0.14
        : 0;
    const targetStrapAngle = slopeTilt + activeDecel * 0.24;
    const strapAccel = (targetStrapAngle - fx.strapAngle) * 22.0 - fx.strapVel * 3.2;
    fx.strapVel += strapAccel * dt;
    fx.strapAngle += fx.strapVel * dt;
    fx.strapAngle = Math.max(-0.95, Math.min(0.95, fx.strapAngle));

    // 緩め操作以降（2打目・3打目区間）の静的釣合いからの揺れ偏差・角速度を記録
    if (state === GAME_STATES.BRAKING_2 || state === GAME_STATES.STOPPING) {
      const strapMetric =
        Math.abs(fx.strapAngle - targetStrapAngle) + Math.abs(fx.strapVel) * 0.08;
      game.stationMaxStrap = Math.max(game.stationMaxStrap || 0, strapMetric);
    }

    const targetPitch = activeDecel * 4.5;
    const pitchAccel = (targetPitch - fx.pitchY) * 28.0 - fx.pitchVel * 5.0;
    fx.pitchVel += pitchAccel * dt;
    fx.pitchY += fx.pitchVel * dt;

    fx.shakeMag *= Math.pow(0.06, dt);
    const runVib = isRunning ? (train.speed / 18) * 1.15 : 0;
    const totalShake = fx.shakeMag + runVib;
    fx.shakeX = (Math.random() * 2 - 1) * totalShake;
    fx.shakeY = (Math.random() * 2 - 1) * totalShake;

    if (fx.flashTimer > 0) {
      fx.flashTimer = Math.max(0, fx.flashTimer - dt);
    }

    // 蛍光灯を通り過ぎる一瞬だけ車内を少し明るくするフラッシュ減衰
    fx.lampFlash *= Math.pow(0.0015, dt);

    train.brakePressure += (train.targetPressure - train.brakePressure) * Math.min(1, dt * 8);

    const kmh = train.speed * 3.6;
    const inHome = train.pos >= env.homeStart && train.pos <= env.homeEnd;

    audio.updateContinuous(kmh, train.brakePressure, isBraking, inHome, isRunning);

    if (state === GAME_STATES.RESULT && game.resultLockTimer > 0) {
      game.resultLockTimer = Math.max(0, game.resultLockTimer - dt);
    }

    if (!isRunning) return;

    if (
      !game.announcement.started &&
      train.pos >= env.homeStart - ns.ANNOUNCEMENT_CONFIG.startDistanceBeforeHome
    ) {
      game.announcement.started = true;
      game.announcement.elapsed = 0;
      game.announcement.waitingForAudio = Boolean(announcementPlayer && !announcementPlayer.muted);
      if (announcementPlayer) {
        const doorKey = env.platformSide === 'right' ? 'door_right' : 'door_left';
        const partKeys = [
          'mamonaku',
          env.stationVoiceKey || 'st_dummy',
          'desu',
          { pause: 0.5 },
          doorKey,
        ];
        if (env.load.code === 1) {
          partKeys.push({ pause: 1.0 }, 'crowd_mid');
        } else if (env.load.code === 2) {
          partKeys.push({ pause: 1.0 }, 'crowd_high');
        }
        const currentAnnouncement = game.announcement;
        announcementPlayer
          .playSequence(partKeys, {
            onAudioStart: () => {
              currentAnnouncement.waitingForAudio = false;
            },
          })
          .catch(() => {})
          .finally(() => {
            currentAnnouncement.waitingForAudio = false;
          });
      }
    } else if (game.announcement.started) {
      const audioElapsed =
        announcementPlayer && typeof announcementPlayer.getElapsedSec === 'function'
          ? announcementPlayer.getElapsedSec()
          : null;
      if (typeof audioElapsed === 'number') {
        game.announcement.elapsed = audioElapsed;
      } else if (!game.announcement.waitingForAudio) {
        game.announcement.elapsed += dt;
      }
    }

    if (state === GAME_STATES.APPROACHING) {
      train.speed = Math.max(8, train.speed + env.slope.accel * 0.25 * dt);
    } else {
      train.speed -= train.decel * dt;
      if (train.speed <= 0) {
        train.speed = 0;
        ns.finishStation(game, audio, false, announcementPlayer);
        return;
      }
    }

    const prevPos = train.pos;
    train.pos += train.speed * dt;

    // 蛍光灯通過判定（前後フレーム位置で判定し、tunnelRenderer の配置規則と完全同期）
    if (train.pos < env.homeStart) {
      const prevLampIdx = Math.floor(prevPos / 7);
      const curLampIdx = Math.floor(train.pos / 7);
      if (curLampIdx > prevLampIdx) {
        const lampWorldZ = curLampIdx * 7;
        const lampDistBeforeHome = env.homeStart - lampWorldZ;
        if (curLampIdx % 2 === 0 || (lampDistBeforeHome > 0 && lampDistBeforeHome < 68)) {
          fx.lampFlash = 1.0;
        }
      }
    }

    if (!train.passedPoint && train.pos >= env.homeStart - STATION_CONFIG.pointDistanceBeforeHome) {
      train.passedPoint = true;
      audio.playJoint(kmh, true);
      fx.shakeMag = Math.max(fx.shakeMag, 3.2);
    } else if (train.pos - train.lastJointPos >= STATION_CONFIG.jointInterval) {
      train.lastJointPos = train.pos;
      audio.playJoint(kmh, false);
    }

    if (train.pos > env.homeEnd) {
      ns.finishStation(game, audio, true, announcementPlayer);
    }
  };

  /**
   * アシスト機能用：現在ブレーキ（次の一打）を打つべき最適タイミングか判定する
   */
  ns.isAssistTimingNow = function isAssistTimingNow(game) {
    if (!game.assistEnabled) return false;

    const { GAME_STATES, BRAKE_CONFIG } = ns;
    const { state, train, env } = game;

    if (state === GAME_STATES.APPROACHING) {
      const v = train.speed;
      const a1 = env.baseDecel * BRAKE_CONFIG.step1.decelMultiplier;
      const a2 = env.baseDecel * BRAKE_CONFIG.step2.decelMultiplier;
      const a3 = env.baseDecel * BRAKE_CONFIG.step3.decelMultiplier;

      const v1 = v * ((BRAKE_CONFIG.step2.perfectRatioMin + BRAKE_CONFIG.step2.perfectRatioMax) * 0.5);
      const v2 = ((BRAKE_CONFIG.step3.perfectKmhMin + BRAKE_CONFIG.step3.perfectKmhMax) * 0.5) / 3.6;

      const d1 = Math.max(0, v * v - v1 * v1) / (2 * a1);
      const d2 = Math.max(0, v1 * v1 - v2 * v2) / (2 * a2);
      const d3 = Math.max(0, v2 * v2) / (2 * a3);
      const idealStopDist = d1 + d2 + d3;

      const targetStopPos = env.homeStart + (env.homeEnd - env.homeStart) * 0.72;
      const remainingDist = targetStopPos - train.pos;

      return train.pos < env.homeEnd && remainingDist <= idealStopDist;
    }

    if (state === GAME_STATES.BRAKING_1) {
      const refSpeed = Math.max(0.1, train.brakeStartSpeed || train.initSpeed);
      const ratio = train.speed / refSpeed;
      return (
        ratio >= BRAKE_CONFIG.step2.perfectRatioMin &&
        ratio <= BRAKE_CONFIG.step2.perfectRatioMax
      );
    }

    if (state === GAME_STATES.BRAKING_2) {
      const kmh = train.speed * 3.6;
      return (
        kmh >= BRAKE_CONFIG.step3.perfectKmhMin &&
        kmh <= BRAKE_CONFIG.step3.perfectKmhMax
      );
    }

    return false;
  };
})(window.SubwayGame = window.SubwayGame || {});
