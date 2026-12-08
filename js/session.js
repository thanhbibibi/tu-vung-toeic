export class Session {
  constructor(ids, { requeueGap = 3 } = {}) {
    this._queue = [...ids];
    this._index = 0;
    this._gap = requeueGap;
    this._total = new Set(ids).size;
    this._seen = new Set();
    this._forgot = 0;
  }

  current() {
    return this._index < this._queue.length ? this._queue[this._index] : null;
  }

  answer(remembered) {
    const id = this.current();
    if (id === null) return null;
    const first = !this._seen.has(id);
    if (first) {
      this._seen.add(id);
      if (!remembered) this._forgot++;
    }
    if (!remembered) {
      const at = Math.min(this._index + 1 + this._gap, this._queue.length);
      this._queue.splice(at, 0, id);
    }
    this._index++;
    return { id, first };
  }

  get done() {
    return this._index >= this._queue.length;
  }

  get total() {
    return this._total;
  }

  get position() {
    return Math.min(this._index + 1, this._total);
  }

  summary() {
    return { answered: this._seen.size, forgot: this._forgot };
  }
}
