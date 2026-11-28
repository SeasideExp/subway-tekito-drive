((ns) => {
  /**
   * GameBgmEngine 連携ラッパー（トップ画面・運転終了後・将来の運転区間用）
   */
  class BgmPlayer {
    constructor(tracks, getAudioContext = null) {
      this.tracks = tracks || {};
      this.getAudioContext = typeof getAudioContext === 'function' ? getAudioContext : null;
      this.engine = null;
      this.currentKey = null;
      this.currentTrackData = null;
      this._startingTrackData = null;
      this._desiredKey = null;
      this.muted = false;
      this.volume = 0.35;
      this.unlocked = false;
    }

    _ensureEngine() {
      if (this.engine) return this.engine;
      const EngineClass = window.GameBgmEngine && window.GameBgmEngine.GameBgmPlayer;
      if (!EngineClass) return null;
      const sharedCtx = this.getAudioContext ? this.getAudioContext() : null;
      this.engine = new EngineClass({ ctx: sharedCtx, initialVolume: this.volume });
      this.engine.setMuted(this.muted);
      return this.engine;
    }

    _resolveTrackData(trackKey) {
      const cfg = this.tracks[trackKey];
      if (!cfg) return null;
      if (cfg.trackId && window.GAME_BGM_TRACKS && window.GAME_BGM_TRACKS[cfg.trackId]) {
        return window.GAME_BGM_TRACKS[cfg.trackId];
      }
      if (cfg.track) return cfg.track;
      return null;
    }

    unlock() {
      this.unlocked = true;
      this._ensureEngine();
    }

    setMuted(muted) {
      this.muted = Boolean(muted);
      if (this.engine) {
        this.engine.setMuted(this.muted);
      }
    }

    stop() {
      this.currentKey = null;
      this.currentTrackData = null;
      this._startingTrackData = null;
      this._desiredKey = null;
      if (this.engine && (this.engine.isPlaying || this.engine.paused || this.engine.graph)) {
        this.engine.stop();
      }
    }

    play(trackKey) {
      const trackData = this._resolveTrackData(trackKey);
      if (!trackData) {
        this.stop();
        return;
      }

      this._desiredKey = trackKey;
      if (!this.unlocked) return;

      const engine = this._ensureEngine();
      if (!engine) return;

      // 同一トラックが再生中または起動処理中なら頭出しせずに継続する（result -> title 含む）
      if (
        this.currentTrackData === trackData &&
        (engine.isPlaying || this._startingTrackData === trackData)
      ) {
        this.currentKey = trackKey;
        return;
      }

      this.currentKey = trackKey;
      this.currentTrackData = trackData;
      this._startingTrackData = trackData;
      engine.setVolume(this.volume);
      engine.setMuted(this.muted);
      engine
        .play(trackData)
        .then((started) => {
          if (this._startingTrackData === trackData) {
            this._startingTrackData = null;
          }
          if (started) {
            engine.setVolume(this.volume);
            engine.setMuted(this.muted);
          } else if (this.currentTrackData === trackData && !engine.isPlaying) {
            this.currentKey = null;
            this.currentTrackData = null;
          }
        })
        .catch(() => {
          if (this._startingTrackData === trackData) {
            this._startingTrackData = null;
          }
          if (this.currentTrackData === trackData && !engine.isPlaying) {
            this.currentKey = null;
            this.currentTrackData = null;
          }
        });
    }
  }

  ns.BgmPlayer = BgmPlayer;
})(window.SubwayGame = window.SubwayGame || {});
