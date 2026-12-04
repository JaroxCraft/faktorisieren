/**
 * Lifecycle of one chaos run: tracks all timers, animation frames, observers,
 * event listeners (via an AbortSignal) and inserted nodes so that stop() can undo everything.
 */
export class Life {
  private readonly ctrl = new AbortController();
  /** For addEventListener(…, { signal }): aborted on stop(). */
  readonly signal: AbortSignal = this.ctrl.signal;
  private alive = true;
  private readonly timeouts = new Set<number>();
  private readonly intervals = new Set<number>();
  private readonly frames = new Set<number>();
  private readonly observers: MutationObserver[] = [];
  private readonly nodes = new Set<Element>();
  private readonly cleanups: Array<() => void> = [];

  get running(): boolean {
    return this.alive;
  }

  /** setTimeout that is cancelled on stop(). */
  timeout(fn: () => void, ms = 0): number {
    if (!this.alive) return 0;
    const id = window.setTimeout(() => {
      this.timeouts.delete(id);
      if (this.alive) fn();
    }, ms);
    this.timeouts.add(id);
    return id;
  }
  clear(id: number): void {
    window.clearTimeout(id);
    this.timeouts.delete(id);
  }

  /** setInterval that is cancelled on stop(). */
  interval(fn: () => void, ms: number): number {
    if (!this.alive) return 0;
    const id = window.setInterval(() => {
      if (this.alive) fn();
    }, ms);
    this.intervals.add(id);
    return id;
  }
  clearInterval(id: number): void {
    window.clearInterval(id);
    this.intervals.delete(id);
  }

  /** requestAnimationFrame that is cancelled on stop(). */
  frame(fn: (ts: number) => void): number {
    if (!this.alive) return 0;
    const id = requestAnimationFrame((ts) => {
      this.frames.delete(id);
      if (this.alive) fn(ts);
    });
    this.frames.add(id);
    return id;
  }

  /** Event listener that is removed automatically on stop(). */
  on<E extends Event = Event>(
    target: EventTarget,
    type: string,
    fn: (e: E) => void,
    opts: AddEventListenerOptions = {},
  ): void {
    if (!this.alive) return;
    target.addEventListener(type, fn as EventListener, { ...opts, signal: this.signal });
  }

  /** Register a MutationObserver; disconnected on stop(). */
  observe(cb: MutationCallback, target: Node | null, opts: MutationObserverInit): void {
    if (!this.alive || !target) return;
    const mo = new MutationObserver((ms, o) => {
      if (this.alive) cb(ms, o);
    });
    mo.observe(target, opts);
    this.observers.push(mo);
  }

  /** Track a node so it is removed on stop(). */
  add<T extends Element>(el: T): T {
    this.nodes.add(el);
    return el;
  }
  /** Remove a node now (and forget it). */
  remove(el: Element | null | undefined): void {
    if (!el) return;
    el.remove();
    this.nodes.delete(el);
  }
  /** Append a node and remove it after ms (at the latest on stop()). */
  temp<T extends Element>(el: T, ms: number, parent: ParentNode = document.body): T {
    parent.append(this.add(el));
    this.timeout(() => this.remove(el), ms);
    return el;
  }

  /** Custom cleanup for stop() (runs in reverse order). */
  onStop(fn: () => void): void {
    this.cleanups.push(fn);
  }

  stop(): void {
    if (!this.alive) return;
    this.alive = false;
    this.ctrl.abort();
    for (const id of this.timeouts) window.clearTimeout(id);
    for (const id of this.intervals) window.clearInterval(id);
    for (const id of this.frames) cancelAnimationFrame(id);
    this.timeouts.clear();
    this.intervals.clear();
    this.frames.clear();
    for (const mo of this.observers) mo.disconnect();
    this.observers.length = 0;
    for (const fn of this.cleanups.splice(0).reverse()) {
      try {
        fn();
      } catch (e) {
        console.warn('Chaos: Aufräumen fehlgeschlagen', e);
      }
    }
    for (const el of this.nodes) el.remove();
    this.nodes.clear();
  }
}
