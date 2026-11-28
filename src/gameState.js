((ns) => {
  function pickRandom(items) {
    return items[Math.floor(Math.random() * items.length)];
  }

  function shuffleCopy(items) {
    const arr = [...items];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  /**
   * 候補駅プールから途中駅をランダム抽選し、終着駅を必ず最後に配置して路線を生成する
   * terminalId に null を渡した場合は終着駅を固定せず全有効駅からランダム抽選する
   */
  ns.createRandomRoute = function createRandomRoute(pool, count = 12, terminalId = ns.TERMINAL_STATION_ID) {
    const activePool = pool.filter((station) => station && station.name !== null);
    if (activePool.length === 0 || count <= 0) return [];

    if (terminalId === null) {
      const selected = [];
      while (selected.length < count) {
        selected.push(...shuffleCopy(activePool));
      }
      return selected.slice(0, count).map((station, index) => ({
        ...station,
        order: index + 1,
        doorSide: Math.random() < 0.5 ? 'left' : 'right',
        load: pickRandom(ns.LOAD_TYPES),
      }));
    }

    const terminalStation =
      activePool.find((station) => station.id === terminalId) ||
      activePool[activePool.length - 1];

    if (count === 1) {
      return [
        {
          ...terminalStation,
          order: 1,
          doorSide: Math.random() < 0.5 ? 'left' : 'right',
          load: pickRandom(ns.LOAD_TYPES),
        },
      ];
    }

    const middlePool = activePool.filter((station) => station.id !== terminalStation.id);
    const middleNeeded = Math.max(0, count - 1);
    const selectedMiddle = [];
    const refillSource = middlePool.length > 0 ? middlePool : activePool;
    while (selectedMiddle.length < middleNeeded) {
      selectedMiddle.push(...shuffleCopy(refillSource));
    }

    const routeStations = [...selectedMiddle.slice(0, middleNeeded), terminalStation];

    return routeStations.map((station, index) => ({
      ...station,
      order: index + 1,
      doorSide: Math.random() < 0.5 ? 'left' : 'right',
      load: pickRandom(ns.LOAD_TYPES),
    }));
  };

  function getTodayYYYYMMDD() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}${m}${day}`;
  }

  function sanitizeRankingList(items) {
    if (!Array.isArray(items)) return [];
    return items
      .filter(
        (item) =>
          item &&
          typeof item === 'object' &&
          typeof item.score === 'number' &&
          Number.isFinite(item.score) &&
          item.score > 0
      )
      .map((item) => ({
        score: Math.round(item.score),
        date: typeof item.date === 'string' ? item.date : '',
        assistOff: Boolean(item.assistOff),
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 10);
  }

  function loadRankings() {
    const empty = { practice: [], short: [], long: [] };
    try {
      const raw = window.localStorage.getItem(ns.SCORE_CONFIG.rankingStorageKey);
      if (!raw) return empty;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return empty;
      return {
        practice: sanitizeRankingList(parsed.practice),
        short: sanitizeRankingList(parsed.short),
        long: sanitizeRankingList(parsed.long),
      };
    } catch (_) {
      return empty;
    }
  }

  ns.saveCourseRanking = function saveCourseRanking(courseId, score, assistOff) {
    const rankings = loadRankings();
    const list = rankings[courseId] ? [...rankings[courseId]] : [];
    const prevTop = list[0]?.score || 0;
    const isNewRecord = score > 0 && score > prevTop;

    if (score > 0) {
      list.push({
        score,
        date: getTodayYYYYMMDD(),
        assistOff: Boolean(assistOff),
      });
      list.sort((a, b) => b.score - a.score);
      rankings[courseId] = list.slice(0, 10);
      try {
        window.localStorage.setItem(
          ns.SCORE_CONFIG.rankingStorageKey,
          JSON.stringify(rankings)
        );
      } catch (_) {}
    }

    return {
      rankings,
      isNewRecord,
    };
  };

  /**
   * ゲーム全体の状態オブジェクトを生成する
   */
  ns.createGameState = function createGameState() {
    const rankings = loadRankings();
    return {
      state: ns.GAME_STATES.TITLE,
      departTimer: 0,
      showHelp: false,
      showAbout: false,
      showScoreBoard: false,
      showScoreDetail: false,
      scoreBoardCourseIndex: 0,
      assistEnabled: true,
      selectedCourseIndex: 0,
      targetStations: ns.COURSES[0].stations,
      route: [],
      runLog: [],
      score: 0,
      lastStationScore: null,
      rankings,
      isNewRecord: false,
      stationCount: 0,
      streak: 0,
      doorTimerId: null,
      env: {
        stationId: 'st_01',
        stationName: '御苑',
        stationVoiceKey: 'st_01',
        platformSide: 'left',
        exitSide: '左',
        signalAspect: 'green',
        stationTheme: ns.STATION_THEMES[0],
        load: { name: '通常', code: 1, weight: 1.0 },
        slope: { name: '平坦', code: 0, accel: 0.0 },
        visibility: { name: '通常', fogAlpha: 0.0, tint: '#121916' },
        homeStart: 250,
        homeEnd: 335,
        baseDecel: 1.5,
        passengers: [],
      },
      announcement: {
        started: false,
        elapsed: 0,
        waitingForAudio: false,
      },
      train: {
        pos: 0,
        speed: 0,
        initSpeed: 15,
        brakeStartSpeed: 15,
        brakePressure: 0,
        targetPressure: 0,
        decel: 0,
        notchIndex: ns.NOTCH_INDEX.COAST,
        lastJointPos: 0,
        passedPoint: false,
        doorOpen: false,
      },
      fx: {
        strapAngle: 0,
        strapVel: 0,
        shakeMag: 0,
        shakeX: 0,
        shakeY: 0,
        pitchY: 0,
        pitchVel: 0,
        flashText: '',
        flashColor: '#fff',
        flashTimer: 0,
        lampFlash: 0,
      },
      judgments: { second: null, third: null, secondRatio: null, thirdKmh: null },
      stationMaxStrap: 0,
      resultLockTimer: 0,
      copyFeedbackUntil: 0,
      showTrialModal: false,
      isTrialRun: false,
      trialConfig: { loadIndex: 1, slopeIndex: 1, speedIndex: 1, stationIndex: 0 },
      resultText: '',
      resultSub: '',
    };
  };

  /**
   * タイトル画面へ戻る
   */
  ns.resetToTitle = function resetToTitle(game) {
    if (game.doorTimerId) {
      clearTimeout(game.doorTimerId);
      game.doorTimerId = null;
    }
    game.showHelp = false;
    game.departTimer = 0;
    game.resultLockTimer = 0;
    game.copyFeedbackUntil = 0;
    game.showAbout = false;
    game.showScoreBoard = false;
    game.showScoreDetail = false;
    game.showTrialModal = false;
    game.isTrialRun = false;
    game.route = [];
    game.runLog = [];
    game.score = 0;
    game.lastStationScore = null;
    game.isNewRecord = false;
    game.stationCount = 0;
    game.streak = 0;
    game.env.slope = { name: '平坦', code: 0, accel: 0.0 };
    game.env.visibility = { name: '通常', fogAlpha: 0.0, tint: '#121916' };
    game.env.passengers = [];
    game.train.pos = 0;
    game.train.speed = 0;
    game.train.initSpeed = 15;
    game.train.brakeStartSpeed = 15;
    game.train.brakePressure = 0;
    game.train.targetPressure = 0;
    game.train.decel = 0;
    game.train.notchIndex = ns.NOTCH_INDEX.COAST;
    game.train.lastJointPos = 0;
    game.train.passedPoint = false;
    game.train.doorOpen = false;
    game.fx.strapAngle = 0;
    game.fx.strapVel = 0;
    game.fx.shakeMag = 0;
    game.fx.shakeX = 0;
    game.fx.shakeY = 0;
    game.fx.pitchY = 0;
    game.fx.pitchVel = 0;
    game.fx.flashText = '';
    game.fx.flashTimer = 0;
    game.fx.lampFlash = 0;
    game.judgments = { second: null, third: null, secondRatio: null, thirdKmh: null };
    game.stationMaxStrap = 0;
    game.resultText = '';
    game.resultSub = '';
    game.announcement = { started: false, elapsed: 0, waitingForAudio: false };
    game.state = ns.GAME_STATES.TITLE;
  };

  /**
   * 次の駅・路線条件をランダムに生成し、列車を初期位置へ配置する
   */
  ns.initStation = function initStation(game) {
    if (game.doorTimerId) {
      clearTimeout(game.doorTimerId);
      game.doorTimerId = null;
    }

    game.stationCount++;

    const routeStation =
      game.route[game.stationCount - 1] || {
        id: 'st_01',
        name: '御苑',
        voiceKey: 'st_01',
        doorSide: Math.random() < 0.5 ? 'left' : 'right',
        load: pickRandom(ns.LOAD_TYPES),
      };

    const stationId = routeStation.id;
    const stationName = routeStation.name;
    const stationVoiceKey = routeStation.voiceKey || 'st_dummy';
    const platformSide = routeStation.doorSide || 'left';
    const exitSide = platformSide === 'right' ? '右' : '左';
    const stationTheme = pickRandom(ns.STATION_THEMES);
    let load = routeStation.load || pickRandom(ns.LOAD_TYPES);
    let slope = pickRandom(ns.SLOPE_TYPES);
    const visibility = pickRandom(ns.VISIBILITY_TYPES);

    let initSpeedKmh =
      ns.STATION_CONFIG.initSpeedMinKmh + Math.random() * ns.STATION_CONFIG.initSpeedRangeKmh;
    if (game.isTrialRun && game.trialConfig) {
      load = ns.LOAD_TYPES[game.trialConfig.loadIndex] || load;
      slope = ns.SLOPE_TYPES[game.trialConfig.slopeIndex] || slope;
      const preset = ns.TRIAL_SPEED_PRESETS[game.trialConfig.speedIndex];
      if (preset) {
        initSpeedKmh = preset.kmh;
      }
    }
    const initSpeedMs = initSpeedKmh / 3.6;
    let signalAspect = 'green';
    if (initSpeedKmh < ns.STATION_CONFIG.yellowSignalMaxKmh) {
      signalAspect = 'yellow';
    } else if (initSpeedKmh <= ns.STATION_CONFIG.decelSignalMaxKmh) {
      signalAspect = 'decel';
    }

    const homeStart =
      ns.STATION_CONFIG.homeStartMin + Math.random() * ns.STATION_CONFIG.homeStartRange;
    const homeLength = ns.STATION_CONFIG.homeLength;

    const passengerCountByLoad = [4, 14, 68];
    const passengerCount = passengerCountByLoad[load.code] ?? 8;

    game.env = {
      stationId,
      stationName,
      stationVoiceKey,
      platformSide,
      exitSide,
      signalAspect,
      stationTheme,
      load,
      slope,
      visibility,
      homeStart,
      homeEnd: homeStart + homeLength,
      baseDecel: (ns.STATION_CONFIG.baseDecelFactor / load.weight) - slope.accel,
      passengers: Array.from({ length: passengerCount }, () => ({
        // 全体を5分割し、手前1/5と奥1/5には人を配置しない
        z: homeStart + homeLength * 0.2 + Math.random() * (homeLength * 0.6),
        xOffset: 0.12 + Math.random() * 0.55,
        height: 0.88 + Math.random() * 0.22,
      })).sort((a, b) => b.z - a.z),
    };

    game.announcement = {
      started: false,
      elapsed: 0,
      waitingForAudio: false,
    };

    game.train = {
      pos: 0,
      speed: initSpeedMs,
      initSpeed: initSpeedMs,
      brakeStartSpeed: initSpeedMs,
      brakePressure: 0,
      targetPressure: 0,
      decel: 0,
      notchIndex: slope.code === 1 ? ns.NOTCH_INDEX.POWER : ns.NOTCH_INDEX.COAST,
      lastJointPos: 0,
      passedPoint: false,
      doorOpen: false,
    };

    game.fx.strapAngle = 0;
    game.fx.strapVel = 0;
    game.fx.shakeMag = 0;
    game.fx.pitchY = 0;
    game.fx.pitchVel = 0;
    game.fx.flashTimer = 0;
    game.fx.lampFlash = 0;

    game.judgments = { second: null, third: null, secondRatio: null, thirdKmh: null };
    game.stationMaxStrap = 0;
    game.resultLockTimer = 0;
    game.copyFeedbackUntil = 0;
    game.state = ns.GAME_STATES.APPROACHING;
  };
})(window.SubwayGame = window.SubwayGame || {});
