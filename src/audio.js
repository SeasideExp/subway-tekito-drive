((ns) => {
  /**
   * Web Audio API：旧型地下鉄（平行カルダン駆動・空気ブレーキ）音源
   */
  class OldSubwayAudio {
    constructor() {
      this.ctx = null;
      this.initialized = false;
      this.muted = false;
      this.noiseBuffer = null;
      this.nodes = {};
    }

    init() {
      if (this.initialized) {
        if (this.ctx && this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
        return;
      }
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;

      this.ctx = new AudioCtx();
      this.initialized = true;

      const master = this.ctx.createGain();
      master.gain.value = this.muted ? 0 : 0.78;
      master.connect(this.ctx.destination);
      this.nodes.master = master;

      const sr = this.ctx.sampleRate;
      const buf = this.ctx.createBuffer(1, sr * 2, sr);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buf;

      // 1. 平行カルダン駆動音
      const motorGain = this.ctx.createGain();
      motorGain.gain.value = 0;
      const motorFilter = this.ctx.createBiquadFilter();
      motorFilter.type = 'bandpass';
      motorFilter.frequency.value = 220;
      motorFilter.Q.value = 2.2;

      const oscGear = this.ctx.createOscillator();
      oscGear.type = 'sawtooth';
      oscGear.frequency.value = 60;
      const gainGear = this.ctx.createGain();
      gainGear.gain.value = 0.50;

      const oscHum = this.ctx.createOscillator();
      oscHum.type = 'triangle';
      oscHum.frequency.value = 30;
      const gainHum = this.ctx.createGain();
      gainHum.gain.value = 0.65;

      const oscWhine = this.ctx.createOscillator();
      oscWhine.type = 'sine';
      oscWhine.frequency.value = 110;
      const gainWhine = this.ctx.createGain();
      gainWhine.gain.value = 0.22;

      oscGear.connect(gainGear);
      gainGear.connect(motorFilter);
      oscHum.connect(gainHum);
      gainHum.connect(motorFilter);
      oscWhine.connect(gainWhine);
      gainWhine.connect(motorFilter);
      motorFilter.connect(motorGain);
      motorGain.connect(master);

      oscGear.start();
      oscHum.start();
      oscWhine.start();

      this.nodes.oscGear = oscGear;
      this.nodes.oscHum = oscHum;
      this.nodes.oscWhine = oscWhine;
      this.nodes.motorFilter = motorFilter;
      this.nodes.motorGain = motorGain;

      // 2. トンネル走行轟音
      const rumbleSrc = this.ctx.createBufferSource();
      rumbleSrc.buffer = this.noiseBuffer;
      rumbleSrc.loop = true;
      const rumbleFilter = this.ctx.createBiquadFilter();
      rumbleFilter.type = 'lowpass';
      rumbleFilter.frequency.value = 140;
      rumbleFilter.Q.value = 1.6;
      const rumbleGain = this.ctx.createGain();
      rumbleGain.gain.value = 0;

      rumbleSrc.connect(rumbleFilter);
      rumbleFilter.connect(rumbleGain);
      rumbleGain.connect(master);
      rumbleSrc.start();

      this.nodes.rumbleFilter = rumbleFilter;
      this.nodes.rumbleGain = rumbleGain;

      // 3. 制輪子擦過音＋ブレーキ鳴き
      const shoeSrc = this.ctx.createBufferSource();
      shoeSrc.buffer = this.noiseBuffer;
      shoeSrc.loop = true;
      const shoeFilter = this.ctx.createBiquadFilter();
      shoeFilter.type = 'bandpass';
      shoeFilter.frequency.value = 920;
      shoeFilter.Q.value = 3.0;
      const shoeGain = this.ctx.createGain();
      shoeGain.gain.value = 0;

      shoeSrc.connect(shoeFilter);
      shoeFilter.connect(shoeGain);
      shoeGain.connect(master);
      shoeSrc.start();

      const squealOsc = this.ctx.createOscillator();
      squealOsc.type = 'sine';
      squealOsc.frequency.value = 2150;
      const squealGain = this.ctx.createGain();
      squealGain.gain.value = 0;
      squealOsc.connect(squealGain);
      squealGain.connect(master);
      squealOsc.start();

      this.nodes.shoeFilter = shoeFilter;
      this.nodes.shoeGain = shoeGain;
      this.nodes.squealOsc = squealOsc;
      this.nodes.squealGain = squealGain;
    }

    toggleMute() {
      this.muted = !this.muted;
      if (this.initialized && this.nodes.master) {
        const now = this.ctx.currentTime;
        this.nodes.master.gain.setTargetAtTime(this.muted ? 0 : 0.78, now, 0.03);
      }
      return this.muted;
    }

    updateContinuous(kmh, brakePressure, isBraking, inHome, active) {
      if (!this.initialized) return;
      const now = this.ctx.currentTime;

      if (!active || kmh < 0.25) {
        this.nodes.motorGain.gain.setTargetAtTime(0, now, 0.08);
        this.nodes.rumbleGain.gain.setTargetAtTime(0, now, 0.12);
        this.nodes.shoeGain.gain.setTargetAtTime(0, now, 0.06);
        this.nodes.squealGain.gain.setTargetAtTime(0, now, 0.04);
        return;
      }

      const gearFreq = 32 + kmh * 6.3;
      const humFreq = 18 + kmh * 3.15;
      const whineFreq = 64 + kmh * 11.4;
      const filterFreq = 110 + kmh * 7.8;

      this.nodes.oscGear.frequency.setTargetAtTime(gearFreq, now, 0.04);
      this.nodes.oscHum.frequency.setTargetAtTime(humFreq, now, 0.04);
      this.nodes.oscWhine.frequency.setTargetAtTime(whineFreq, now, 0.04);
      this.nodes.motorFilter.frequency.setTargetAtTime(filterFreq, now, 0.05);

      const speedRatio = Math.min(1, kmh / 60);
      const motorVol = (0.04 + speedRatio * 0.16) * (isBraking ? 1.25 : 0.92);
      this.nodes.motorGain.gain.setTargetAtTime(motorVol, now, 0.06);

      const targetRumbleFreq = inHome ? (240 + kmh * 3.2) : (105 + kmh * 2.1);
      const rumbleVol = (0.02 + Math.pow(speedRatio, 1.3) * 0.24) * (inHome ? 0.85 : 1.0);
      this.nodes.rumbleFilter.frequency.setTargetAtTime(targetRumbleFreq, now, 0.12);
      this.nodes.rumbleGain.gain.setTargetAtTime(rumbleVol, now, 0.08);

      const pressureNorm = Math.max(0, Math.min(1, brakePressure / 100));
      const shoeVol = isBraking ? (pressureNorm * Math.min(1, kmh / 18) * 0.09) : 0;
      this.nodes.shoeFilter.frequency.setTargetAtTime(650 + kmh * 12, now, 0.06);
      this.nodes.shoeGain.gain.setTargetAtTime(shoeVol, now, 0.05);

      let squealVol = 0;
      if (isBraking && kmh > 1.2 && kmh < 13.5 && brakePressure > 32) {
        const band = 1 - Math.abs(kmh - 7.0) / 6.5;
        squealVol = Math.max(0, band) * pressureNorm * 0.032;
        this.nodes.squealOsc.frequency.setTargetAtTime(2050 + kmh * 18, now, 0.05);
      }
      this.nodes.squealGain.gain.setTargetAtTime(squealVol, now, 0.05);
    }

    playJoint(kmh, isPoint = false) {
      if (!this.initialized || kmh < 2) return;
      const now = this.ctx.currentTime;
      const axleGap = Math.max(0.06, Math.min(0.24, 2.2 / Math.max(2, kmh / 3.6)));
      const hits = isPoint
        ? [0, axleGap * 0.7, axleGap * 1.6, axleGap * 2.3]
        : [0, axleGap];

      hits.forEach((offset, idx) => {
        const t = now + offset;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(isPoint ? 125 : 92, t);
        osc.frequency.exponentialRampToValueAtTime(36, t + 0.075);
        const amp = (isPoint ? 0.22 : 0.14) * Math.min(1, kmh / 35) * (idx % 2 === 0 ? 1 : 0.82);
        g.gain.setValueAtTime(amp, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.085);
        osc.connect(g);
        g.connect(this.nodes.master);
        osc.start(t);
        osc.stop(t + 0.09);

        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const flt = this.ctx.createBiquadFilter();
        flt.type = 'bandpass';
        flt.frequency.value = isPoint ? 1350 : 620;
        flt.Q.value = isPoint ? 2.5 : 1.8;
        const ng = this.ctx.createGain();
        ng.gain.setValueAtTime(amp * 0.85, t);
        ng.gain.exponentialRampToValueAtTime(0.001, t + 0.055);
        src.connect(flt);
        flt.connect(ng);
        ng.connect(this.nodes.master);
        src.start(t, Math.random(), 0.06);
      });
    }

    playBrakeApply() {
      if (!this.initialized) return;
      const now = this.ctx.currentTime;

      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(240, now);
      osc.frequency.exponentialRampToValueAtTime(75, now + 0.045);
      g.gain.setValueAtTime(0.12, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
      osc.connect(g);
      g.connect(this.nodes.master);
      osc.start(now);
      osc.stop(now + 0.055);

      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const flt = this.ctx.createBiquadFilter();
      flt.type = 'bandpass';
      flt.frequency.setValueAtTime(1600, now);
      flt.frequency.exponentialRampToValueAtTime(950, now + 0.22);
      flt.Q.value = 1.6;
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.24, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      src.connect(flt);
      flt.connect(ng);
      ng.connect(this.nodes.master);
      src.start(now, Math.random() * 0.5, 0.26);
    }

    playAirRelease(quality, isFinal = false) {
      if (!this.initialized) return;
      const now = this.ctx.currentTime;

      const click = this.ctx.createOscillator();
      const cg = this.ctx.createGain();
      click.type = 'triangle';
      click.frequency.setValueAtTime(isFinal ? 360 : 280, now);
      click.frequency.exponentialRampToValueAtTime(90, now + 0.04);
      cg.gain.setValueAtTime(0.14, now);
      cg.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
      click.connect(cg);
      cg.connect(this.nodes.master);
      click.start(now);
      click.stop(now + 0.05);

      const dur = isFinal ? 0.52 : 0.38;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const flt = this.ctx.createBiquadFilter();
      flt.type = 'bandpass';
      const startF =
        quality === 'EXCELLENT'
          ? 2800
          : quality === 'PERFECT'
          ? 2600
          : quality === 'GOOD'
          ? 2000
          : 1200;
      flt.frequency.setValueAtTime(startF, now);
      flt.frequency.exponentialRampToValueAtTime(750, now + dur);
      flt.Q.value = quality === 'EXCELLENT' || quality === 'PERFECT' ? 1.5 : 1.1;

      const ng = this.ctx.createGain();
      const peak =
        quality === 'EXCELLENT'
          ? 0.44
          : quality === 'PERFECT'
          ? 0.42
          : quality === 'GOOD'
          ? 0.30
          : 0.18;
      ng.gain.setValueAtTime(0.001, now);
      ng.gain.linearRampToValueAtTime(peak, now + 0.018);
      ng.gain.exponentialRampToValueAtTime(0.001, now + dur);

      src.connect(flt);
      flt.connect(ng);
      ng.connect(this.nodes.master);
      src.start(now, Math.random() * 0.5, dur + 0.05);

      if (quality === 'MISS') {
        this.playThud(0.65);
      }
    }

    playThud(intensity = 1.0) {
      if (!this.initialized) return;
      const safeIntensity = Math.max(0.01, Number(intensity) || 0);
      const now = this.ctx.currentTime;

      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(95, now);
      osc.frequency.exponentialRampToValueAtTime(24, now + 0.28);
      g.gain.setValueAtTime(0.45 * safeIntensity, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
      osc.connect(g);
      g.connect(this.nodes.master);
      osc.start(now);
      osc.stop(now + 0.34);

      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const flt = this.ctx.createBiquadFilter();
      flt.type = 'bandpass';
      flt.frequency.value = 460;
      flt.Q.value = 1.4;
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.32 * safeIntensity, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      src.connect(flt);
      flt.connect(ng);
      ng.connect(this.nodes.master);
      src.start(now, Math.random() * 0.5, 0.26);
    }

    playOverrunAlarm() {
      if (!this.initialized) return;
      const now = this.ctx.currentTime;

      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const flt = this.ctx.createBiquadFilter();
      flt.type = 'bandpass';
      flt.frequency.setValueAtTime(2200, now);
      flt.frequency.exponentialRampToValueAtTime(520, now + 0.9);
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.48, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.95);
      src.connect(flt);
      flt.connect(ng);
      ng.connect(this.nodes.master);
      src.start(now, 0, 1.0);

      const notes = [880, 660, 880, 660];
      notes.forEach((freq, i) => {
        const t = now + i * 0.16;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t);
        g.gain.setValueAtTime(0.22, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
        osc.connect(g);
        g.connect(this.nodes.master);
        osc.start(t);
        osc.stop(t + 0.16);
      });
    }

    playDoorOpen() {
      if (!this.initialized) return;
      const now = this.ctx.currentTime;

      const s1 = this.ctx.createBufferSource();
      s1.buffer = this.noiseBuffer;
      const f1 = this.ctx.createBiquadFilter();
      f1.type = 'bandpass';
      f1.frequency.value = 1850;
      const g1 = this.ctx.createGain();
      g1.gain.setValueAtTime(0.20, now);
      g1.gain.exponentialRampToValueAtTime(0.001, now + 0.30);
      s1.connect(f1);
      f1.connect(g1);
      g1.connect(this.nodes.master);
      s1.start(now, 0.2, 0.32);

      const s2 = this.ctx.createBufferSource();
      s2.buffer = this.noiseBuffer;
      const f2 = this.ctx.createBiquadFilter();
      f2.type = 'bandpass';
      f2.frequency.value = 340;
      f2.Q.value = 2.0;
      const g2 = this.ctx.createGain();
      g2.gain.setValueAtTime(0.001, now + 0.14);
      g2.gain.linearRampToValueAtTime(0.16, now + 0.24);
      g2.gain.exponentialRampToValueAtTime(0.001, now + 0.72);
      s2.connect(f2);
      f2.connect(g2);
      g2.connect(this.nodes.master);
      s2.start(now + 0.14, 0.5, 0.62);
    }

    /**
     * 駅停車リザルトの評価に応じた効果音（ジングル）を再生する
     */
    playResultJingle(resultText) {
      if (!this.initialized) return;
      const now = this.ctx.currentTime;

      const patterns = {
        '真・極上停車': {
          type: 'triangle',
          vol: 0.22,
          notes: [
            { freq: 523.25, t: 0.00, dur: 0.14 },
            { freq: 659.25, t: 0.08, dur: 0.14 },
            { freq: 783.99, t: 0.16, dur: 0.14 },
            { freq: 987.77, t: 0.24, dur: 0.16 },
            { freq: 1046.5, t: 0.32, dur: 0.38 },
          ],
        },
        '極上停車': {
          type: 'triangle',
          vol: 0.20,
          notes: [
            { freq: 523.25, t: 0.00, dur: 0.13 },
            { freq: 659.25, t: 0.09, dur: 0.13 },
            { freq: 783.99, t: 0.18, dur: 0.14 },
            { freq: 1046.5, t: 0.27, dur: 0.32 },
          ],
        },
        '快適停車': {
          type: 'sine',
          vol: 0.18,
          notes: [
            { freq: 392.0, t: 0.00, dur: 0.14 },
            { freq: 523.25, t: 0.11, dur: 0.26 },
          ],
        },
        'やや揺れ停車': {
          type: 'triangle',
          vol: 0.17,
          notes: [
            { freq: 329.63, t: 0.00, dur: 0.14 },
            { freq: 311.13, t: 0.13, dur: 0.24 },
          ],
        },
        'カックン停車': {
          type: 'sawtooth',
          vol: 0.11,
          notes: [
            { freq: 293.66, t: 0.00, dur: 0.14 },
            { freq: 207.65, t: 0.13, dur: 0.28 },
          ],
        },
        '手前停車': {
          type: 'triangle',
          vol: 0.16,
          notes: [
            { freq: 329.63, t: 0.00, dur: 0.14 },
            { freq: 261.63, t: 0.14, dur: 0.14 },
            { freq: 196.0, t: 0.28, dur: 0.28 },
          ],
        },
      };

      const pattern = patterns[resultText];
      if (!pattern) return;

      pattern.notes.forEach((n) => {
        const t0 = now + n.t;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = pattern.type;
        osc.frequency.setValueAtTime(n.freq, t0);
        g.gain.setValueAtTime(0.001, t0);
        g.gain.linearRampToValueAtTime(pattern.vol, t0 + 0.015);
        g.gain.exponentialRampToValueAtTime(0.001, t0 + n.dur);
        osc.connect(g);
        g.connect(this.nodes.master);
        osc.start(t0);
        osc.stop(t0 + n.dur + 0.02);
      });
    }

    /**
     * トップ画面から運転開始時（出発青信号画面）の4点チャイムを再生する
     */
    playDepartureSignal() {
      if (!this.initialized || !this.ctx) return;

      const scheduleNotes = () => {
        if (!this.ctx || !this.nodes.master) return;
        const now = this.ctx.currentTime + 0.03;

        // 4点チャイム（ピン↑ポン↑パン↑ポン↓：C5 -> E5 -> G5 -> C5）
        const notes = [
          { freq: 523.25, t: 0.00, dur: 0.38 },
          { freq: 659.25, t: 0.19, dur: 0.38 },
          { freq: 783.99, t: 0.38, dur: 0.38 },
          { freq: 523.25, t: 0.57, dur: 0.75 },
        ];

        notes.forEach((n) => {
          const t = now + n.t;
          const osc1 = this.ctx.createOscillator();
          const osc2 = this.ctx.createOscillator();
          const g1 = this.ctx.createGain();
          const g2 = this.ctx.createGain();

          osc1.type = 'sine';
          osc1.frequency.setValueAtTime(n.freq, t);
          osc2.type = 'triangle';
          osc2.frequency.setValueAtTime(n.freq * 2, t);

          g1.gain.setValueAtTime(0.001, t);
          g1.gain.linearRampToValueAtTime(0.22, t + 0.012);
          g1.gain.exponentialRampToValueAtTime(0.001, t + n.dur);

          g2.gain.setValueAtTime(0.001, t);
          g2.gain.linearRampToValueAtTime(0.05, t + 0.008);
          g2.gain.exponentialRampToValueAtTime(0.001, t + n.dur * 0.65);

          osc1.connect(g1);
          osc2.connect(g2);
          g1.connect(this.nodes.master);
          g2.connect(this.nodes.master);

          osc1.start(t);
          osc2.start(t);
          osc1.stop(t + n.dur + 0.03);
          osc2.stop(t + n.dur + 0.03);
        });
      };

      if (this.ctx.state === 'suspended') {
        this.ctx.resume().then(scheduleNotes).catch(() => {});
      } else {
        scheduleNotes();
      }
    }

    /**
     * トップ画面でボタンを選んだ時の「ガンッ！」（鉄製リベット打撃音）を再生する
     */
    playHandleClunk() {
      if (!this.initialized || !this.ctx) return;

      const scheduleClunk = () => {
        if (!this.ctx || !this.nodes.master) return;
        const now = this.ctx.currentTime;

        if (!this.handleDistortionCurve) {
          const n = 256;
          const curve = new Float32Array(n);
          const amount = 28;
          for (let i = 0; i < n; i++) {
            const x = (i * 2) / n - 1;
            curve[i] = ((3 + amount) * x * 20 * (Math.PI / 180)) / (Math.PI + amount * Math.abs(x));
          }
          this.handleDistortionCurve = curve;
        }

        const shaper = this.ctx.createWaveShaper();
        shaper.curve = this.handleDistortionCurve;

        // 1. 硬質な鉄の接触クリック（1,800Hz -> 320Hz）
        const clickOsc = this.ctx.createOscillator();
        clickOsc.type = 'square';
        clickOsc.frequency.setValueAtTime(1800, now);
        clickOsc.frequency.exponentialRampToValueAtTime(320, now + 0.022);
        const cg = this.ctx.createGain();
        cg.gain.setValueAtTime(0.26, now);
        cg.gain.exponentialRampToValueAtTime(0.001, now + 0.025);
        clickOsc.connect(cg);
        cg.connect(this.nodes.master);
        clickOsc.start(now);
        clickOsc.stop(now + 0.03);

        // 2. 重みのある低音パンチ＋ディストーション（210Hz -> 55Hz）
        const bodyOsc = this.ctx.createOscillator();
        bodyOsc.type = 'triangle';
        bodyOsc.frequency.setValueAtTime(210, now);
        bodyOsc.frequency.exponentialRampToValueAtTime(55, now + 0.055);
        const bg = this.ctx.createGain();
        bg.gain.setValueAtTime(0.001, now);
        bg.gain.linearRampToValueAtTime(0.68, now + 0.002);
        bg.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
        bodyOsc.connect(shaper);
        shaper.connect(bg);
        bg.connect(this.nodes.master);
        bodyOsc.start(now);
        bodyOsc.stop(now + 0.075);
      };

      if (this.ctx.state === 'suspended') {
        this.ctx.resume().then(scheduleClunk).catch(() => {});
      } else {
        scheduleClunk();
      }
    }
  }

  ns.OldSubwayAudio = OldSubwayAudio;
})(window.SubwayGame = window.SubwayGame || {});
