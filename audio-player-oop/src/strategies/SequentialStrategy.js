import PlaybackStrategy from './PlaybackStrategy.js';

export default class SequentialStrategy extends PlaybackStrategy {
  nextIndex(currentIndex) {
    if (!this.playlist || this.playlist.length === 0) return -1;
    const next = currentIndex + 1;
    return next < this.playlist.length ? next : 0;
  }

  prevIndex(currentIndex) {
    if (!this.playlist || this.playlist.length === 0) return -1;
    const prev = currentIndex - 1;
    return prev >= 0 ? prev : this.playlist.length - 1;
  }
}