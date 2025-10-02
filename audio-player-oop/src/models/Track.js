export default class Track {
  constructor({ id, title, artist = '', url, duration = 0 } = {}) {
    if (!id) throw new Error('Track needs id');
    if (!url) throw new Error('Track needs url');
    this.id = id;
    this.title = title || url.split('/').pop();
    this.artist = artist;
    this.url = url;
    this.duration = duration;
  }
}