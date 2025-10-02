/**
 * AudioPlayer - wrapper around HTMLAudioElement
 * Extends EventTarget to broadcast events:
 *  - play, pause, timeupdate, ended, trackchange, volumechange, loadedmetadata
 */
export default class AudioPlayer extends EventTarget {
  constructor(playlist, strategy) {
    super();
    this.playlist = playlist;
    this.strategy = strategy;
    this.audio = new Audio();
    this.audio.preload = 'metadata';
    this._bindAudioEvents();
    this._isPlaying = false;
  }

  _bindAudioEvents() {
    this.audio.addEventListener('play', () => {
      this._isPlaying = true;
      this.dispatchEvent(new Event('play'));
    });
    this.audio.addEventListener('pause', () => {
      this._isPlaying = false;
      this.dispatchEvent(new Event('pause'));
    });
    this.audio.addEventListener('timeupdate', () => {
      this.dispatchEvent(new CustomEvent('timeupdate', { detail: { currentTime: this.audio.currentTime, duration: this.audio.duration || 0 } }));
    });
    this.audio.addEventListener('ended', () => {
      this.dispatchEvent(new Event('ended'));
      const idx = this.strategy.nextIndex(this.playlist.currentIndex);
      this.playlist.setCurrent(idx);
      this.loadCurrent();
      this.play();
      this.dispatchEvent(new CustomEvent('trackchange', { detail: { index: this.playlist.currentIndex } }));
    });
    this.audio.addEventListener('volumechange', () => {
      this.dispatchEvent(new CustomEvent('volumechange', { detail: { volume: this.audio.volume, muted: this.audio.muted } }));
    });
    this.audio.addEventListener('loadedmetadata', () => {
      this.dispatchEvent(new CustomEvent('loadedmetadata', { detail: { duration: this.audio.duration } }));
    });
  }

  setStrategy(strategy) {
    this.strategy = strategy;
    if (this.strategy) this.strategy.playlist = this.playlist;
    this.dispatchEvent(new CustomEvent('strategychange', { detail: { strategy: this.strategy.constructor.name } }));
  }

  loadCurrent() {
    const current = this.playlist.current;
    if (!current) return;
    const prevSrc = this.audio.src;
    this.audio.src = current.url;
    this.audio.currentTime = 0;
    this.dispatchEvent(new CustomEvent('trackchange', { detail: { index: this.playlist.currentIndex } }));
    if (this.audio.src !== prevSrc) {
      try { this.audio.load(); } catch (e) {}
    }
  }

  play() {
    const p = this.audio.play();
    if (p && typeof p.then === 'function') {
      p.catch(() => {
      });
    }
    return p;
  }

  pause() {
    this.audio.pause();
  }

  toggle() {
    if (this._isPlaying) this.pause();
    else this.play();
  }

  seek(time) {
    if (typeof time !== 'number' || !isFinite(time)) return;
    this.audio.currentTime = Math.max(0, Math.min(time, this.audio.duration || time));
    this.dispatchEvent(new CustomEvent('timeupdate', { detail: { currentTime: this.audio.currentTime, duration: this.audio.duration || 0 } }));
  }

  setVolume(v) {
    const vol = Math.max(0, Math.min(1, v));
    this.audio.volume = vol;
  }

  mute(state = true) {
    this.audio.muted = !!state;
  }

  next() {
    const idx = this.strategy.nextIndex(this.playlist.currentIndex);
    if (idx >= 0 && idx < this.playlist.length) {
      this.playlist.setCurrent(idx);
      this.loadCurrent();
      this.play();
    }
  }

  prev() {
    const idx = this.strategy.prevIndex(this.playlist.currentIndex);
    if (idx >= 0 && idx < this.playlist.length) {
      this.playlist.setCurrent(idx);
      this.loadCurrent();
      this.play();
    }
  }

  isPlaying() {return this._isPlaying;
  }
}