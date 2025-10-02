export default class Renderer {
  constructor(container, audioPlayer, playlist) {
    this.container = container;
    this.player = audioPlayer;
    this.playlist = playlist;

    this.elements = {};
    this._initDOM();
    this._bindPlayerEvents();
    this._renderPlaylist();
    this._syncFromPlayer();
  }

  _initDOM() {
    const root = document.createElement('div');
    root.className = 'player';

    
    const pcol = document.createElement('section');
    pcol.className = 'playlist';
    this.elements.playlistEl = pcol;

    
    const controls = document.createElement('section');
    controls.className = 'controls';

    
    const top = document.createElement('div');
    top.className = 'controls-top';

    const prevBtn = document.createElement('button');
    prevBtn.className = 'btn';
    prevBtn.textContent = '⟸ Prev';
    prevBtn.addEventListener('click', () => this.player.prev());
    this.elements.prevBtn = prevBtn;

    const toggleBtn = document.createElement('button');
    toggleBtn.className = 'btn toggle';
    toggleBtn.textContent = 'Play';
    toggleBtn.addEventListener('click', () => this._onToggle());
    this.elements.toggleBtn = toggleBtn;

    const nextBtn = document.createElement('button');
    nextBtn.className = 'btn';
    nextBtn.textContent = 'Next ⟹';
    nextBtn.addEventListener('click', () => this.player.next());
    this.elements.nextBtn = nextBtn;

    top.appendChild(prevBtn);
    top.appendChild(toggleBtn);
    top.appendChild(nextBtn);

    
    const stratWrap = document.createElement('div');
    stratWrap.className = 'strategy-select small';
    const stratLabel = document.createElement('label');
    stratLabel.textContent = 'Playback: ';
    this.elements.strategySelect = document.createElement('select');
    this.elements.strategySelect.add(new Option('Sequential', 'SequentialStrategy'));
    this.elements.strategySelect.add(new Option('Shuffle', 'ShuffleStrategy'));
    this.elements.strategySelect.add(new Option('Repeat One', 'RepeatOneStrategy'));
    this.elements.strategySelect.addEventListener('change', (e) => {
      const val = e.target.value;
      this._changeStrategyByName(val);
      
      localStorage.setItem('audio_player_strategy', val);
    });
    stratWrap.appendChild(stratLabel);
    stratWrap.appendChild(this.elements.strategySelect);

    
    const progressRow = document.createElement('div');
    progressRow.className = 'progress';
    this.elements.currentTime = document.createElement('div');
    this.elements.currentTime.className = 'time';
    this.elements.currentTime.textContent = '0:00';
    this.elements.seek = document.createElement('input');
    this.elements.seek.type = 'range';
    this.elements.seek.min = 0;
    this.elements.seek.max = 100;
    this.elements.seek.value = 0;
    this.elements.seek.step = 0.1;
    this.elements.seek.addEventListener('input', (e) => {
      const pct = Number(e.target.value);
      const duration = this._lastDuration || 0;
      const t = duration * (pct / 100);
      this.player.seek(t);
    });
    this.elements.durationTime = document.createElement('div');
    this.elements.durationTime.className = 'time';
    this.elements.durationTime.textContent = '0:00';

    progressRow.appendChild(this.elements.currentTime);
    progressRow.appendChild(this.elements.seek);
    progressRow.appendChild(this.elements.durationTime);

    
    const bottom = document.createElement('div');
    bottom.className = 'bottom-row';

    const volWrap = document.createElement('div');
    volWrap.className = 'volume small';
    const volLabel = document.createElement('label');
    volLabel.textContent = 'Vol: ';
    this.elements.volRange = document.createElement('input');
    this.elements.volRange.type = 'range';
    this.elements.volRange.min = 0;
    this.elements.volRange.max = 1;
    this.elements.volRange.step = 0.01;
    this.elements.volRange.value = 1;
    this.elements.volRange.addEventListener('input', (e) => {
      const v = Number(e.target.value);
      this.player.setVolume(v);
      localStorage.setItem('audio_player_volume', String(v));
    });
    this.muteBtn = document.createElement('button');
    this.muteBtn.className = 'btn';
    this.muteBtn.textContent = 'Mute';
    this.muteBtn.addEventListener('click', () => {
      const newState = !this.player.audio.muted;
      this.player.mute(newState);
      this._updateMuteBtn();
      localStorage.setItem('audio_player_muted', JSON.stringify(this.player.audio.muted));
    });

    volWrap.appendChild(volLabel);
    volWrap.appendChild(this.elements.volRange);
    bottom.appendChild(volWrap);
    bottom.appendChild(this.muteBtn);
    bottom.appendChild(stratWrap);

    controls.appendChild(top);
    controls.appendChild(progressRow);
    controls.appendChild(bottom);

    root.appendChild(pcol);
    root.appendChild(controls);
    this.container.appendChild(root);
  }

  _updateMuteBtn() {
    this.muteBtn.textContent = this.player.audio.muted ? 'Unmute' : 'Mute';
  }

  _onToggle() {
    this.player.toggle();
  }

  _changeStrategyByName(name) {
    if (this.player && this.player.strategyMap && this.player.strategyMap[name]) {
      const ctor = this.player.strategyMap[name];
      const inst = new ctor(this.playlist);
      this.player.setStrategy(inst);
    }
  }

  _bindPlayerEvents() {
    this.player.addEventListener('play', () => {
      this.elements.toggleBtn.textContent = 'Pause';
    });
    this.player.addEventListener('pause', () => {
      this.elements.toggleBtn.textContent = 'Play';
    });
    this.player.addEventListener('timeupdate', (e) => {
      const { currentTime, duration } = e.detail || {};
      this._lastDuration = duration || 0;
      this.elements.currentTime.textContent = this._formatTime(currentTime || 0);
      this.elements.durationTime.textContent = this._formatTime(this._lastDuration || 0);
      const pct = this._lastDuration ? (currentTime / this._lastDuration) * 100 : 0;
      this.elements.seek.value = isFinite(pct) ? pct : 0;
    });

    this.player.addEventListener('loadedmetadata', (e) => {
      const duration = e.detail?.duration || 0;
      this._lastDuration = duration;
      this.elements.durationTime.textContent = this._formatTime(duration);
    });
    this.player.addEventListener('trackchange', (e) => {
      this._renderPlaylist();
      
      localStorage.setItem('audio_player_currentIndex', String(this.playlist.currentIndex));
    });
    this.player.addEventListener('volumechange', (e) => {
      const { volume, muted } = e.detail || {};
      this.elements.volRange.value = volume ?? this.player.audio.volume;
      this._updateMuteBtn();
    });
    this.player.addEventListener('strategychange', () => {
    });
  }

  _renderPlaylist() {
    while (this.elements.playlistEl.firstChild) this.elements.playlistEl.removeChild(this.elements.playlistEl.firstChild);

    for (let i = 0; i < this.playlist.length; i++) {
      const track = this.playlist.at(i);
      const tr = document.createElement('div');
      tr.className = 'track' + (i === this.playlist.currentIndex ? ' active' : '');
      tr.dataset.index = String(i);

      const info = document.createElement('div');
      info.className = 'meta';

      const title = document.createElement('div');
      title.className = 'title';
      title.textContent = track.title;

      const artist = document.createElement('div');
      artist.className = 'artist';
      artist.textContent = track.artist || '';

      info.appendChild(title);
      info.appendChild(artist);
      tr.appendChild(info);

      tr.addEventListener('click', () => {
        this.playlist.setCurrent(i);
        this.player.loadCurrent();
        this.player.play();
      });

      this.elements.playlistEl.appendChild(tr);
    }
  }

  _formatTime(sec = 0) {
    if (!isFinite(sec) || sec < 0) return "0:00";

    const totalSeconds = Math.floor(sec);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;

    return minutes.toString() + ":" + (seconds < 10 ? "0" + seconds : seconds);
  }

  _syncFromPlayer() {
    const vol = parseFloat(localStorage.getItem('audio_player_volume'));
    if (!isNaN(vol)) {
      this.player.setVolume(vol);
      this.elements.volRange.value = vol;
    } else {
      this.player.setVolume(1);
      this.elements.volRange.value = 1;
    }
    const muted = JSON.parse(localStorage.getItem('audio_player_muted') || 'false');
    this.player.mute(muted);
    this._updateMuteBtn();

    const strategy = localStorage.getItem('audio_player_strategy') || null;
    if (strategy && this.elements.strategySelect.querySelector(`option[value="${strategy}"]`)) {
      this.elements.strategySelect.value = strategy;
      this._changeStrategyByName(strategy);
    } else {
      const curName = this.player.strategy?.constructor?.name;
      if (curName) {
        this.elements.strategySelect.value = curName;
      }
    }

    const idx = parseInt(localStorage.getItem('audio_player_currentIndex') || '', 10);
    if (!Number.isNaN(idx) && idx >= 0 && idx < this.playlist.length) {
      this.playlist.setCurrent(idx);
    }
    this.player.loadCurrent();
    this._renderPlaylist();
  }
}