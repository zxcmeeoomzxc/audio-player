export default class PlaybackStrategy {
  constructor(playlist) {
    this.playlist = playlist;
  }

  nextIndex(currentIndex) {
    throw new Error('nextIndex not implemented');
  }

  prevIndex(currentIndex) {
    return Math.max(0, currentIndex - 1);
  }

  onTrackEnded() {
  }
}