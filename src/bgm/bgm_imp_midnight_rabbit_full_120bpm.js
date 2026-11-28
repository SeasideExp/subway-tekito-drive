/**
 * Game BGM Track Data: Midnight Rabbit (真夜中のうさぎ)
 * Exported by: J-Fusion & Train BGM Studio Ver.0.15
 * Settings: 120 BPM | Synth: ON | LEAD: MUTE | Loop: full (16 bars)
 *
 * [ブラウザゲームでの使い方]
 *   <script defer src="game-bgm-engine.js"></script>
 *   <script defer src="imp_midnight_rabbit_full_bgm.js"></script>
 *   <script>
 *     // ボタン押下後などのユーザー操作内で再生:
 *     const bgm = new window.GameBgmEngine.GameBgmPlayer({ track: window.GAME_BGM_TRACK });
 *     bgm.play();
 *   </script>
 */
(function (global) {
  'use strict';

  /* BEGIN_GAME_BGM_TRACK_JSON */
  const TRACK_DATA = {
  "format": "unison-bgm-track",
  "formatVersion": 1,
  "exportedBy": "J-Fusion & Train BGM Studio Ver.0.15",
  "exportedAt": "2026-11-27T21:33:40.275Z",
  "id": "imp_midnight_rabbit",
  "num": "IMP",
  "titleEn": "Midnight Rabbit",
  "titleJa": "真夜中のうさぎ",
  "genre": "アーバン・クールジャズ / ローファイ・フュージョン",
  "keyLabel": "D Minor",
  "bpm": 120,
  "swing": 0.12,
  "volume": 0.5,
  "useSynth": true,
  "leadEnabled": false,
  "partsEnabled": {
    "lead": false,
    "bass": true,
    "chord": true,
    "arp": true,
    "drums": true
  },
  "delayEnabled": true,
  "leadVoiceId": "original",
  "leadVoiceLabel": "ORIG Track Original",
  "loopMode": "full",
  "sectionMode": "AB",
  "sections": {
    "A": "A: 深夜の路地裏",
    "B": "B: ネオンと影のステップ"
  },
  "accentColor": "#a78bfa",
  "accentGlow": "rgba(167, 139, 250, 0.45)",
  "delayCfg": {
    "feedback": 0.22,
    "lpf": 1900,
    "wet": 0.16
  },
  "simplePresets": {
    "lead": {
      "wave": "triangle",
      "gain": 0.22,
      "attack": 0.012,
      "release": 0.28
    },
    "bass": {
      "wave": "triangle",
      "gain": 0.28,
      "attack": 0.006,
      "release": 0.14
    },
    "chord": {
      "wave": "sine",
      "gain": 0.08,
      "attack": 0.018,
      "release": 0.24
    },
    "arp": {
      "wave": "sine",
      "gain": 0.08,
      "attack": 0.008,
      "release": 0.16
    }
  },
  "synthPresets": {
    "lead": {
      "voices": 2,
      "wave": "triangle",
      "subOsc": {
        "enabled": true,
        "wave": "sine",
        "gain": 0.35,
        "octave": -1
      },
      "detuneSpread": 4,
      "stereoSpread": 0.3,
      "gain": 0.25,
      "filter": {
        "stages": 2,
        "q": 1.2,
        "keyTrack": 1,
        "baseHz": 220,
        "velSensitivity": 1.3,
        "envAmount": 1650,
        "attack": 0.012,
        "decay": 0.32,
        "sustain": 0.35,
        "release": 0.35
      },
      "amp": {
        "attack": 0.012,
        "decay": 0.35,
        "sustain": 0.55,
        "release": 0.38
      }
    },
    "bass": {
      "voices": 2,
      "wave": "triangle",
      "subOsc": {
        "enabled": true,
        "wave": "sine",
        "gain": 0.65,
        "octave": -1
      },
      "detuneSpread": 3,
      "stereoSpread": 0.12,
      "gain": 0.28,
      "filter": {
        "stages": 2,
        "q": 1.1,
        "keyTrack": 0.8,
        "baseHz": 110,
        "velSensitivity": 1.2,
        "envAmount": 900,
        "attack": 0.005,
        "decay": 0.16,
        "sustain": 0.18,
        "release": 0.14
      },
      "amp": {
        "attack": 0.005,
        "decay": 0.18,
        "sustain": 0.45,
        "release": 0.16
      }
    },
    "chord": {
      "voices": 3,
      "wave": "triangle",
      "subOsc": {
        "enabled": false
      },
      "detuneSpread": 12,
      "stereoSpread": 0.78,
      "gain": 0.09,
      "filter": {
        "stages": 2,
        "q": 1,
        "keyTrack": 0.9,
        "baseHz": 260,
        "velSensitivity": 1.1,
        "envAmount": 1200,
        "attack": 0.02,
        "decay": 0.28,
        "sustain": 0.32,
        "release": 0.32
      },
      "amp": {
        "attack": 0.018,
        "decay": 0.26,
        "sustain": 0.52,
        "release": 0.32
      }
    },
    "arp": {
      "voices": 2,
      "wave": "sine",
      "subOsc": {
        "enabled": true,
        "wave": "triangle",
        "gain": 0.2,
        "octave": 1
      },
      "detuneSpread": 6,
      "stereoSpread": 0.85,
      "gain": 0.085,
      "filter": {
        "stages": 1,
        "q": 1.2,
        "keyTrack": 1.1,
        "baseHz": 420,
        "velSensitivity": 1.15,
        "envAmount": 1600,
        "attack": 0.006,
        "decay": 0.14,
        "sustain": 0.08,
        "release": 0.2
      },
      "amp": {
        "attack": 0.006,
        "decay": 0.14,
        "sustain": 0.12,
        "release": 0.22
      }
    }
  },
  "leadDurRatio": 0.9,
  "chords": [
    {
      "name": "Dm9",
      "root": 38,
      "notes": [
        60,
        64,
        65,
        69
      ]
    },
    {
      "name": "G13",
      "root": 43,
      "notes": [
        59,
        64,
        65,
        69
      ]
    },
    {
      "name": "Dm9",
      "root": 38,
      "notes": [
        60,
        64,
        65,
        69
      ]
    },
    {
      "name": "Am9",
      "root": 45,
      "notes": [
        60,
        64,
        67,
        71
      ]
    },
    {
      "name": "BbMaj9",
      "root": 46,
      "notes": [
        62,
        65,
        69,
        72
      ]
    },
    {
      "name": "A7b13",
      "root": 45,
      "notes": [
        61,
        65,
        67,
        71
      ]
    },
    {
      "name": "Dm9",
      "root": 38,
      "notes": [
        60,
        64,
        65,
        69
      ]
    },
    {
      "name": "EbMaj7#11",
      "root": 39,
      "notes": [
        62,
        67,
        69,
        70
      ]
    },
    {
      "name": "Gm9",
      "root": 43,
      "notes": [
        62,
        65,
        69,
        70
      ]
    },
    {
      "name": "C13",
      "root": 36,
      "notes": [
        58,
        62,
        64,
        69
      ]
    },
    {
      "name": "FMaj9",
      "root": 41,
      "notes": [
        60,
        64,
        67,
        69
      ]
    },
    {
      "name": "BbMaj7",
      "root": 46,
      "notes": [
        62,
        65,
        69,
        70
      ]
    },
    {
      "name": "Em7b5",
      "root": 40,
      "notes": [
        58,
        62,
        64,
        67
      ]
    },
    {
      "name": "A7alt",
      "root": 45,
      "notes": [
        61,
        65,
        67,
        72
      ]
    },
    {
      "name": "Dm9",
      "root": 38,
      "notes": [
        60,
        64,
        65,
        69
      ]
    },
    {
      "name": "A7b13",
      "root": 45,
      "notes": [
        61,
        65,
        67,
        71
      ]
    }
  ],
  "melody": [
    [
      2,
      76,
      3,
      0.88
    ],
    [
      6,
      77,
      2,
      0.82
    ],
    [
      8,
      81,
      4,
      0.92
    ],
    [
      14,
      79,
      2,
      0.8
    ],
    [
      16,
      76,
      4,
      0.9
    ],
    [
      22,
      74,
      2,
      0.82
    ],
    [
      24,
      71,
      6,
      0.86
    ],
    [
      34,
      72,
      2,
      0.84
    ],
    [
      36,
      74,
      2,
      0.86
    ],
    [
      38,
      76,
      4,
      0.9
    ],
    [
      44,
      77,
      4,
      0.84
    ],
    [
      48,
      79,
      4,
      0.9
    ],
    [
      54,
      76,
      2,
      0.8
    ],
    [
      56,
      71,
      6,
      0.86
    ],
    [
      66,
      74,
      2,
      0.86
    ],
    [
      68,
      77,
      2,
      0.88
    ],
    [
      70,
      81,
      4,
      0.94
    ],
    [
      76,
      79,
      4,
      0.85
    ],
    [
      80,
      77,
      3,
      0.9
    ],
    [
      83,
      76,
      3,
      0.86
    ],
    [
      86,
      73,
      4,
      0.88
    ],
    [
      92,
      71,
      4,
      0.82
    ],
    [
      96,
      76,
      6,
      0.92
    ],
    [
      104,
      74,
      2,
      0.82
    ],
    [
      106,
      72,
      4,
      0.85
    ],
    [
      112,
      74,
      4,
      0.88
    ],
    [
      118,
      79,
      2,
      0.84
    ],
    [
      120,
      81,
      6,
      0.9
    ],
    [
      130,
      82,
      2,
      0.88
    ],
    [
      132,
      81,
      2,
      0.84
    ],
    [
      134,
      77,
      4,
      0.9
    ],
    [
      140,
      74,
      4,
      0.84
    ],
    [
      144,
      76,
      3,
      0.9
    ],
    [
      148,
      79,
      2,
      0.86
    ],
    [
      150,
      81,
      4,
      0.92
    ],
    [
      156,
      76,
      4,
      0.82
    ],
    [
      160,
      79,
      4,
      0.92
    ],
    [
      166,
      76,
      2,
      0.84
    ],
    [
      168,
      72,
      6,
      0.88
    ],
    [
      178,
      74,
      2,
      0.84
    ],
    [
      180,
      77,
      2,
      0.86
    ],
    [
      182,
      81,
      4,
      0.92
    ],
    [
      188,
      79,
      4,
      0.84
    ],
    [
      192,
      76,
      4,
      0.9
    ],
    [
      198,
      74,
      2,
      0.82
    ],
    [
      200,
      70,
      6,
      0.88
    ],
    [
      208,
      73,
      3,
      0.88
    ],
    [
      212,
      76,
      2,
      0.84
    ],
    [
      214,
      79,
      4,
      0.92
    ],
    [
      220,
      77,
      4,
      0.86
    ],
    [
      224,
      76,
      6,
      0.92
    ],
    [
      232,
      72,
      2,
      0.8
    ],
    [
      234,
      74,
      4,
      0.84
    ],
    [
      240,
      73,
      4,
      0.86
    ],
    [
      246,
      76,
      2,
      0.82
    ],
    [
      248,
      77,
      4,
      0.88
    ],
    [
      252,
      79,
      4,
      0.82
    ]
  ],
  "backing": {
    "bass": {
      "mode": "pattern",
      "pattern": {
        "0": {
          "offset": 0,
          "vel": 0.92,
          "dur": 2.2
        },
        "3": {
          "offset": 7,
          "vel": 0.78,
          "dur": 1.2
        },
        "6": {
          "offset": 12,
          "vel": 0.84,
          "dur": 1.6
        },
        "10": {
          "offset": 10,
          "vel": 0.8,
          "dur": 1.4
        },
        "14": {
          "offset": 7,
          "vel": 0.76,
          "dur": 1.4
        }
      }
    },
    "chord": {
      "hitsA": [
        {
          "s": 0,
          "dur": 3.5,
          "vel": 0.76
        },
        {
          "s": 6,
          "dur": 2.2,
          "vel": 0.68
        },
        {
          "s": 10,
          "dur": 3,
          "vel": 0.72
        }
      ],
      "hitsB": [
        {
          "s": 0,
          "dur": 3,
          "vel": 0.8
        },
        {
          "s": 5,
          "dur": 2,
          "vel": 0.7
        },
        {
          "s": 8,
          "dur": 2.5,
          "vel": 0.74
        },
        {
          "s": 13,
          "dur": 2.2,
          "vel": 0.72
        }
      ]
    },
    "arp": {
      "mode": "neon",
      "velMain": 0.48,
      "velSub": 0.32,
      "durSteps": 1.4
    },
    "drums": "jazzfunk"
  }
};
  /* END_GAME_BGM_TRACK_JSON */

  global.GAME_BGM_TRACK = TRACK_DATA;
  global.GAME_BGM_TRACKS = global.GAME_BGM_TRACKS || {};
  global.GAME_BGM_TRACKS[TRACK_DATA.id] = TRACK_DATA;
})(window);
