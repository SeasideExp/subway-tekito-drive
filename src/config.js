((ns) => {
  /**
   * ゲーム全体の定数およびバランス調整用パラメータ
   */
  ns.CANVAS_WIDTH = 800;
  ns.CANVAS_HEIGHT = 600;
  ns.VIEW_HEIGHT = 365;
  ns.GAME_VERSION = 'Ver.0.85';
  ns.LAST_UPDATED = '2026-12-01';

  ns.GAME_STATES = {
    TITLE: 'TITLE',
    DEPARTING: 'DEPARTING',
    APPROACHING: 'APPROACHING',
    BRAKING_1: 'BRAKING_1',
    BRAKING_2: 'BRAKING_2',
    STOPPING: 'STOPPING',
    RESULT: 'RESULT',
  };

  /** BGMトラック定義（GameBgmEngine + GAME_BGM_TRACKS を使用） */
  ns.BGM_TRACKS = {
    title: { trackId: 'imp_midnight_rabbit' },   // トップ画面用BGM
    result: { trackId: 'imp_midnight_rabbit' },  // 運転終了後（完走リザルト）用BGM
    driving: { trackId: null },                  // 将来用：運転区間BGM（未設定時は無音）
  };

  /** 左上ブレーキハンドル表示の段定義（上から順） */
  ns.NOTCH_LABELS = ['力行', '切', '制動弱', '制動中', '制動強', '非常'];

  ns.NOTCH_INDEX = {
    POWER: 0,
    COAST: 1,
    BRAKE_WEAK: 2,
    BRAKE_MID: 3,
    BRAKE_STRONG: 4,
    EMERGENCY: 5,
  };

  /** 乗車荷重のバリエーション */
  ns.LOAD_TYPES = [
    { name: '空車', code: 0, weight: 0.88 },
    { name: '通常', code: 1, weight: 1.00 },
    { name: '満員', code: 2, weight: 1.15 },
  ];

  /** 勾配のバリエーション */
  ns.SLOPE_TYPES = [
    { name: '上り勾配', code: 1, accel: -0.20 },
    { name: '平坦', code: 0, accel: 0.00 },
    { name: '下り勾配', code: -1, accel: 0.20 },
  ];

  /** 視界・照明条件のバリエーション（現在は標準のみ使用） */
  ns.VISIBILITY_TYPES = [
    { name: '標準', fogAlpha: 0.12, tint: '#0d1311' },
    // 将来別ゲーム等で霧の濃さ・暗灯を使う場合の参考設定
    // { name: '地下濃霧', fogAlpha: 0.34, tint: '#161f1d' },
    // { name: '旧型暗灯', fogAlpha: 0.22, tint: '#0a0e0c' },
  ];

  /** 運転コース（駅数）定義 */
  ns.COURSES = [
    { id: 'practice', label: '練習', stations: 3, desc: '3駅運転します' },
    { id: 'short', label: '小運転', stations: 6, desc: '6駅運転します' },
    { id: 'long', label: '大運転', stations: 12, desc: '12駅運転します' },
  ];

  /** スコア計算設定（停止目標精度は不問・EXCELLENTとアシストOFFを大きく優遇） */
  ns.SCORE_CONFIG = {
    rankingStorageKey: 'metro_tomeredake_rankings_v1',
    baseByResult: {
      '真・極上停車': 2000,
      '極上停車': 1000,
      '快適停車': 600,
      'やや揺れ停車': 300,
      'カックン停車': 100,
      '手前停車': 0,
      'オーバーラン': 0,
    },
    excellentBonusEach: 500,
    timingMaxEach: 250,
    rabbitStabilityMax: 150,
    streakBonusStep: 100,
    assistOffMultiplier: 2.0,
  };

  /** タイトル画面のコース選択ボタン座標 */
  ns.TITLE_COURSE_BUTTONS = [
    { index: 0, x: 136, y: 132, w: 164, h: 46 },
    { index: 1, x: 318, y: 132, w: 164, h: 46 },
    { index: 2, x: 500, y: 132, w: 164, h: 46 },
  ];

  /** タイトル画面の発車・アシスト・遊び方・スコア・このゲームについてボタン座標 */
  ns.TITLE_START_BUTTON = { x: 136, y: 204, w: 528, h: 42 };
  ns.TITLE_ASSIST_BUTTON = { x: 136, y: 256, w: 168, h: 36 };
  ns.TITLE_HELP_BUTTON = { x: 316, y: 256, w: 168, h: 36 };
  ns.TITLE_SCORE_BUTTON = { x: 496, y: 256, w: 168, h: 36 };
  ns.TITLE_ABOUT_BUTTON = { x: 20, y: 332, w: 152, h: 26 };
  ns.TITLE_TRIAL_BUTTON = { x: 92, y: 298, w: 96, h: 24 };
  ns.TITLE_HELP_CLOSE_BUTTON = { x: 310, y: 274, w: 180, h: 34 };
  ns.MODAL_CLOSE_BUTTON = { x: 310, y: 304, w: 180, h: 32 };

  /** 試運転設定の進入速度プリセット（3段階） */
  ns.TRIAL_SPEED_PRESETS = [
    { label: '低速', kmh: 44 },
    { label: '中速', kmh: 53 },
    { label: '高速', kmh: 62 },
  ];

  /** 試運転設定の練習駅数プリセット（1〜3駅） */
  ns.TRIAL_STATION_PRESETS = [
    { label: '1駅', count: 1 },
    { label: '2駅', count: 2 },
    { label: '3駅', count: 3 },
  ];

  /** 試運転設定の駅形状プリセット */
  ns.TRIAL_CURVE_PRESETS = [
    { label: '直線', isCurve: false },
    { label: '曲線', isCurve: true },
  ];

  /** 曲線駅パラメータ */
  ns.CURVE_CONFIG = {
    chance: 0.30,
    minRadius: 380,
    maxRadius: 540,
    trialRadius: 420,
    sharpMinRadius: 210,
    sharpMaxRadius: 280,
    sharpTrialRadius: 230,
    transitionLen: 55,
    maxCantM: 0.065,
    sharpMaxCantM: 0.085,
    gaugeM: 1.435,
    stepM: 4.0,
    totalLenM: 480,
  };

  /** 試運転モーダルのボタン座標 */
  ns.TRIAL_LOAD_BUTTONS = [
    { index: 0, x: 224, y: 62, w: 154, h: 28 },
    { index: 1, x: 392, y: 62, w: 154, h: 28 },
    { index: 2, x: 560, y: 62, w: 154, h: 28 },
  ];
  ns.TRIAL_SLOPE_BUTTONS = [
    { index: 0, x: 224, y: 98, w: 154, h: 28 },
    { index: 1, x: 392, y: 98, w: 154, h: 28 },
    { index: 2, x: 560, y: 98, w: 154, h: 28 },
  ];
  ns.TRIAL_SPEED_BUTTONS = [
    { index: 0, x: 224, y: 134, w: 154, h: 28 },
    { index: 1, x: 392, y: 134, w: 154, h: 28 },
    { index: 2, x: 560, y: 134, w: 154, h: 28 },
  ];
  ns.TRIAL_STATION_BUTTONS = [
    { index: 0, x: 224, y: 170, w: 154, h: 28 },
    { index: 1, x: 392, y: 170, w: 154, h: 28 },
    { index: 2, x: 560, y: 170, w: 154, h: 28 },
  ];
  ns.TRIAL_CURVE_BUTTONS = [
    { index: 0, x: 224, y: 206, w: 238, h: 28 },
    { index: 1, x: 476, y: 206, w: 238, h: 28 },
  ];
  ns.TRIAL_START_BUTTON = { x: 170, y: 294, w: 210, h: 34 };
  ns.TRIAL_CLOSE_BUTTON = { x: 420, y: 294, w: 210, h: 34 };
  ns.SCORE_BOARD_TABS = [
    { index: 0, x: 120, y: 62, w: 170, h: 26 },
    { index: 1, x: 315, y: 62, w: 170, h: 26 },
    { index: 2, x: 510, y: 62, w: 170, h: 26 },
  ];
  ns.SCORE_DETAIL_RANKING_BUTTON = { x: 170, y: 304, w: 210, h: 32 };
  ns.SCORE_DETAIL_CLOSE_BUTTON = { x: 420, y: 304, w: 210, h: 32 };

  /** リザルト画面のボタン座標 */
  ns.RESULT_DETAIL_BUTTON = { x: 157, y: 278, w: 144, h: 30 };
  ns.RESULT_FINAL_DETAIL_BUTTON = { x: 157, y: 238, w: 144, h: 30 };
  ns.RESULT_COPY_BUTTON = { x: 328, y: 238, w: 144, h: 30 };
  ns.RESULT_X_BUTTON = { x: 499, y: 238, w: 144, h: 30 };
  ns.RESULT_QUIT_BUTTON = { x: 499, y: 278, w: 144, h: 30 };

  /** 駅のベース色・柱テーマ */
  ns.STATION_THEMES = [
    {
      id: 'classic',
      ceiling: [95, 105, 98],
      homeWall: [165, 168, 145],
      homeWallDirty: [148, 146, 122],
      oppWall: [72, 82, 76],
      deck: [142, 144, 134],
      deckDirty: [116, 116, 105],
      edgeSide: [65, 68, 62],
      pillarType: 'square',
      pillarColor: [56, 92, 76],
      pillarHighlight: [78, 118, 98],
    },
    {
      id: 'darkGray',
      ceiling: [52, 56, 60],
      homeWall: [94, 98, 104],
      homeWallDirty: [72, 75, 80],
      oppWall: [42, 46, 50],
      deck: [86, 90, 95],
      deckDirty: [66, 68, 72],
      edgeSide: [40, 43, 46],
      pillarType: 'square',
      pillarColor: [60, 64, 70],
      pillarHighlight: [82, 86, 94],
    },
    {
      id: 'pinkPillar',
      ceiling: [90, 90, 96],
      homeWall: [154, 150, 156],
      homeWallDirty: [128, 124, 130],
      oppWall: [68, 68, 74],
      deck: [136, 134, 138],
      deckDirty: [110, 108, 112],
      edgeSide: [60, 60, 64],
      pillarType: 'round',
      pillarColor: [224, 126, 160],
      pillarHighlight: [248, 184, 206],
    },
  ];

  /** 候補駅マスターデータ（18枠：当初は12駅のみ定義し、残りは将来用にnull） */
  ns.STATION_POOL = [
    { id: 'st_01', name: '御苑', voiceKey: 'st_01' },
    { id: 'st_02', name: '厩田', voiceKey: 'st_02' },
    { id: 'st_03', name: '堀見', voiceKey: 'st_03' },
    { id: 'st_04', name: '六重野', voiceKey: 'st_04' },
    { id: 'st_05', name: '成門', voiceKey: 'st_05' },
    { id: 'st_06', name: '砥石川', voiceKey: 'st_06' },
    { id: 'st_07', name: '札辻', voiceKey: 'st_07' },
    { id: 'st_08', name: '手町', voiceKey: 'st_08' },
    { id: 'st_09', name: '洲橋', voiceKey: 'st_09' },
    { id: 'st_10', name: '芯坂上', voiceKey: 'st_10' },
    { id: 'st_11', name: '永愛', voiceKey: 'st_11' },
    { id: 'st_12', name: '双呉町', voiceKey: 'st_12' },
    // 将来追加予定の駅枠（st_13 〜 st_18）
    null,
    null,
    null,
    null,
    null,
    null,
  ];

  /** 終着駅として必ず最後に配置する駅ID（永愛） */
  ns.TERMINAL_STATION_ID = 'st_11';

  /** 車内放送音声パーツ定義（Phase 1: Web Speech API / Phase 2: Base64音声） */
  ns.VOICE_PARTS = {
    // 共通フレーズ
    mamonaku: { base64: null, speechText: 'まもなく、' },
    desu: { base64: null, speechText: 'です。' },

    // 出口案内パーツ
    door_left: { base64: null, speechText: 'お出口は、左側です。' },
    door_right: { base64: null, speechText: 'お出口は、右側です。' },

    // 混雑度推測パーツ
    crowd_low: null,
    crowd_mid: { base64: null, speechText: 'ドアから手を離してお待ちください。' },
    crowd_high: { base64: null, speechText: '前の方に続いて、順序よくお降りください。' },

    // 個別駅名パーツ（Web Speech API用の読み仮名をspeechTextに設定）
    st_01: { base64: null, speechText: 'ぎょえん' },
    st_02: { base64: null, speechText: 'うまやだ' },
    st_03: { base64: null, speechText: 'ほりみ' },
    st_04: { base64: null, speechText: 'むえの' },
    st_05: { base64: null, speechText: 'なりもん' },
    st_06: { base64: null, speechText: 'といしかわ' },
    st_07: { base64: null, speechText: 'ふだつじ' },
    st_08: { base64: null, speechText: 'てまち' },
    st_09: { base64: null, speechText: 'すばし' },
    st_10: { base64: null, speechText: 'しんさかうえ' },
    st_11: { base64: null, speechText: 'えーあい' },
    st_12: { base64: null, speechText: 'ふたごまち' },
    st_dummy: { base64: null, speechText: 'ダミー' },
  };

  /** アナウンス字幕の設定 */
  ns.ANNOUNCEMENT_CONFIG = {
    startDistanceBeforeHome: 205,
    subtitleDelay: 1.0,
    firstDuration: 5.0,
    secondDuration: 4.0,
  };

  /** 駅・軌道パラメータ */
  ns.STATION_CONFIG = {
    initSpeedMinKmh: 40,
    initSpeedRangeKmh: 26,
    homeStartMin: 195,
    homeStartRange: 65,
    homeLength: 102,
    yellowSignalMaxKmh: 46,
    decelSignalMaxKmh: 55,
    baseDecelFactor: 1.58,
    pointDistanceBeforeHome: 82,
    jointInterval: 22,
  };

  /** 3拍子ブレーキのノッチ・判定しきい値 */
  ns.BRAKE_CONFIG = {
    step1: {
      targetPressure: 85,
      decelMultiplier: 1.0,
    },
    step2: {
      targetPressure: 50,
      decelMultiplier: 0.85,
      /** 初速に対する現在速度比の判定範囲（EXCELLENTはPERFECT中央35%） */
      excellentRatioMin: 0.4585,
      excellentRatioMax: 0.5215,
      perfectRatioMin: 0.40,
      perfectRatioMax: 0.58,
      goodRatioMin: 0.28,
      goodRatioMax: 0.70,
    },
    step3: {
      targetPressure: 18,
      decelMultiplier: 0.62,
      /** km/h での最終緩め判定範囲（EXCELLENTはPERFECT中央35%） */
      excellentKmhMin: 5.6,
      excellentKmhMax: 8.4,
      perfectKmhMin: 3.0,
      perfectKmhMax: 11.0,
      goodKmhMin: 0.8,
      goodKmhMax: 17.5,
    },
  };
})(window.SubwayGame = window.SubwayGame || {});
