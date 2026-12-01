((ns) => {
  /**
   * パーツ連結型 車内放送再生プレイヤー
   * Phase 1: Web Speech API (base64 === null)
   * Phase 2: Web Audio API (base64 !== null)
   */
  class AnnouncementPlayer {
    constructor(voiceParts, getAudioContext = null) {
      this.parts = voiceParts;
      this.getAudioContext = typeof getAudioContext === 'function' ? getAudioContext : null;
      this.ctx = null;
      this.masterGain = null;
      this.masterVolume = 0.25;
      this.buffers = new Map();
      this.activeSources = [];
      this.pendingTimers = [];
      this.pendingResolvers = [];
      this.currentUtterance = null;
      this.playbackId = 0;
      this.muted = false;
      this.batchStartCtxTime = null;
    }

    unlock() {
      if (!this.ctx && this.getAudioContext) {
        const sharedCtx = this.getAudioContext();
        if (sharedCtx) {
          this.ctx = sharedCtx;
        }
      }
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        this.ctx = new AudioCtx();
      }
      if (!this.masterGain && this.ctx) {
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.muted ? 0 : this.masterVolume;
        this.masterGain.connect(this.ctx.destination);
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    }

    getElapsedSec() {
      if (!this.ctx || this.batchStartCtxTime === null) return null;
      return Math.max(0, this.ctx.currentTime - this.batchStartCtxTime);
    }

    setMuted(muted) {
      this.muted = Boolean(muted);
      if (this.ctx && this.masterGain) {
        this.masterGain.gain.setTargetAtTime(
          this.muted ? 0 : this.masterVolume,
          this.ctx.currentTime,
          0.03
        );
      }
      if (this.muted && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    }

    stop() {
      this.playbackId++;
      this.batchStartCtxTime = null;
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      this.currentUtterance = null;
      this.pendingTimers.forEach((id) => clearTimeout(id));
      this.pendingTimers = [];
      this.activeSources.forEach((src) => {
        try {
          src.onended = null;
          src.stop();
        } catch (_) {}
      });
      this.activeSources = [];
      const resolvers = this.pendingResolvers;
      this.pendingResolvers = [];
      resolvers.forEach((fn) => {
        try {
          fn();
        } catch (_) {}
      });
    }

    async playSequence(partKeys, options = {}) {
      this.stop();
      if (this.muted) {
        if (typeof options.onAudioStart === 'function') options.onAudioStart();
        return;
      }

      const myId = this.playbackId;
      let index = 0;
      let startedNotified = false;
      const notifyStart = () => {
        if (!startedNotified) {
          startedNotified = true;
          if (typeof options.onAudioStart === 'function') options.onAudioStart();
        }
      };

      while (index < partKeys.length) {
        if (myId !== this.playbackId || this.muted) return;

        const entry = partKeys[index];
        if (entry && typeof entry === 'object' && typeof entry.pause === 'number') {
          await this._waitPause(entry.pause, myId);
          index++;
          continue;
        }

        const key = entry;
        const part = this.parts[key];
        if (!part || (!part.base64 && !part.speechText)) {
          index++;
          continue;
        }

        if (part.base64) {
          const batch = [];
          while (index < partKeys.length) {
            const cur = partKeys[index];
            if (cur && typeof cur === 'object' && typeof cur.pause === 'number') {
              batch.push({ pause: cur.pause });
              index++;
              continue;
            }
            const p = this.parts[cur];
            if (p && p.base64) {
              batch.push({ key: cur, part: p });
              index++;
            } else {
              break;
            }
          }
          await this._playBase64Batch(batch, myId, 0.02, notifyStart);
        } else {
          notifyStart();
          await this._playSpeech(part.speechText, myId);
          index++;
        }
      }
      notifyStart();
    }

    _waitPause(sec, myId) {
      return new Promise((resolve) => {
        if (sec <= 0 || myId !== this.playbackId || this.muted) {
          resolve();
          return;
        }
        let settled = false;
        const finish = () => {
          if (settled) return;
          settled = true;
          const rIdx = this.pendingResolvers.indexOf(finish);
          if (rIdx >= 0) this.pendingResolvers.splice(rIdx, 1);
          resolve();
        };
        this.pendingResolvers.push(finish);
        const timerId = setTimeout(() => {
          const tIdx = this.pendingTimers.indexOf(timerId);
          if (tIdx >= 0) this.pendingTimers.splice(tIdx, 1);
          finish();
        }, sec * 1000);
        this.pendingTimers.push(timerId);
      });
    }

    _playSpeech(text, myId) {
      return new Promise((resolve) => {
        if (!('speechSynthesis' in window) || myId !== this.playbackId || this.muted) {
          resolve();
          return;
        }
        try {
          const uttr = new SpeechSynthesisUtterance(text);
          uttr.lang = 'ja-JP';
          uttr.rate = 1.05;
          this.currentUtterance = uttr;
          uttr.onend = () => {
            this.currentUtterance = null;
            resolve();
          };
          uttr.onerror = () => {
            this.currentUtterance = null;
            resolve();
          };
          window.speechSynthesis.speak(uttr);
        } catch (_) {
          this.currentUtterance = null;
          resolve();
        }
      });
    }

    _base64UriToArrayBuffer(base64Uri) {
      const commaIdx = base64Uri.indexOf(',');
      const b64 = commaIdx >= 0 ? base64Uri.slice(commaIdx + 1) : base64Uri;
      const binStr = window.atob(b64);
      const len = binStr.length;
      const bytes = new Uint8Array(len);
      for (let i = 0; i < len; i++) {
        bytes[i] = binStr.charCodeAt(i);
      }
      return bytes.buffer;
    }

    async _getAudioBuffer(key, base64Uri) {
      if (this.buffers.has(key)) return this.buffers.get(key);
      const arrayBuf = this._base64UriToArrayBuffer(base64Uri);
      const audioBuf = await this.ctx.decodeAudioData(arrayBuf);
      this.buffers.set(key, audioBuf);
      return audioBuf;
    }

    async _playBase64Batch(batch, myId, overlapSec = 0.02, onStart = null) {
      this.unlock();
      if (!this.ctx) {
        if (typeof onStart === 'function') onStart();
        return;
      }

      const decoded = [];
      for (const item of batch) {
        if (typeof item.pause === 'number') {
          decoded.push({ pause: item.pause });
        } else {
          try {
            const buf = await this._getAudioBuffer(item.key, item.part.base64);
            decoded.push({ buffer: buf });
          } catch (_) {
            // デコード失敗時は音声パーツをスキップしてゲーム続行を優先する
          }
        }
      }

      if (myId !== this.playbackId || this.muted || decoded.length === 0) return;

      const audioItems = decoded.filter((d) => d.buffer);
      if (audioItems.length === 0) {
        if (typeof onStart === 'function') onStart();
        return;
      }

      if (this.ctx.state === 'suspended') {
        try {
          await this.ctx.resume();
        } catch (_) {}
        if (myId !== this.playbackId || this.muted) return;
      }

      return new Promise((resolve) => {
        let settled = false;
        const finish = () => {
          if (settled) return;
          settled = true;
          const rIdx = this.pendingResolvers.indexOf(finish);
          if (rIdx >= 0) this.pendingResolvers.splice(rIdx, 1);
          resolve();
        };
        this.pendingResolvers.push(finish);

        let scheduleTime = this.ctx.currentTime + 0.03;
        if (this.batchStartCtxTime === null) {
          this.batchStartCtxTime = scheduleTime;
        }
        if (typeof onStart === 'function') onStart();

        let lastAudioIndex = -1;
        decoded.forEach((d, idx) => {
          if (d.buffer) lastAudioIndex = idx;
        });

        decoded.forEach((item, i) => {
          if (typeof item.pause === 'number') {
            scheduleTime += item.pause;
            return;
          }
          const source = this.ctx.createBufferSource();
          source.buffer = item.buffer;
          source.connect(this.masterGain || this.ctx.destination);
          this.activeSources.push(source);

          source.onended = () => {
            const idx = this.activeSources.indexOf(source);
            if (idx >= 0) this.activeSources.splice(idx, 1);
            if (i === lastAudioIndex) {
              finish();
            }
          };

          source.start(scheduleTime);
          scheduleTime += Math.max(0.05, item.buffer.duration - overlapSec);
        });
      });
    }
  }

  ns.AnnouncementPlayer = AnnouncementPlayer;
})(window.SubwayGame = window.SubwayGame || {});
