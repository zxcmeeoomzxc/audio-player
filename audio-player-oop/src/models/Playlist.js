export default class Playlist {
  constructor(tracks = []) {
    this.tracks = Array.isArray(tracks) ? tracks.slice() : [];
    this.currentIndex = 0;
  }

  get length() {
    return this.tracks.length;
  }

  get current() {
    return this.tracks[this.currentIndex] || null;
  }

  at(index) {
    return this.tracks[index] || null;
  }

  add(track) {
    this.tracks.push(track);
  }

  removeById(id) {
    const idx = this.tracks.findIndex(t => t.id === id);
    if (idx !== -1) {
      this.tracks.splice(idx, 1);
      if (this.currentIndex >= this.tracks.length) {
        this.currentIndex = Math.max(0, this.tracks.length - 1);
      }
    }
  }

  setCurrent(index) {
    if (index < 0 || index >= this.tracks.length) return;
    this.currentIndex = index;
  }

  indexOfId(id) {
    return this.tracks.findIndex(t => t.id === id);
  }
}