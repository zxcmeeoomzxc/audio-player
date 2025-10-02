import PlaybackStrategy from './PlaybackStrategy.js';

function randInt(max) {
  return Math.floor(Math.random() * max);
}

export default class ShuffleStrategy extends PlaybackStrategy {
  constructor(playlist) {
    super(playlist);
    this.history = [];
  }

  nextIndex(currentIndex) {
    if (!this.playlist || this.playlist.length === 0) return -1;
    
    if (this.playlist.length === 1) return 0;
    let idx = randInt(this.playlist.length);
    let attempts = 0;
    while (idx === currentIndex && attempts < 6) {
      idx = randInt(this.playlist.length);
      attempts++;
    }
    
    this.history.push(currentIndex);
    if (this.history.length > 100) this.history.shift();
    return idx;
  }

  prevIndex(currentIndex) {
    if (this.history.length > 0) {
      return this.history.pop();
    }
    
    return Math.max(0, currentIndex - 1);
  }
}