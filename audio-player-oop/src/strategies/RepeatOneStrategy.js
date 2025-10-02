import PlaybackStrategy from './PlaybackStrategy.js';

export default class RepeatOneStrategy extends PlaybackStrategy {
  nextIndex(currentIndex) {
    return currentIndex;
  }

  prevIndex(currentIndex) {
    return currentIndex;
  }
}