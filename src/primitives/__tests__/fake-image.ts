/**
 * Test helper: jsdom never loads images, so `window.Image` is replaced by a stand-in whose load the test settles.
 * Not exported from the package.
 */
export class FakeImage {
  static instances: FakeImage[] = [];
  /** Sources that are "in the cache": complete as soon as `src` is set. */
  static cached = new Set<string>();
  /** Sources complete without a width (a broken cached image, a sizeless SVG); the value says whether decode() works. */
  static cachedWithoutWidth = new Map<string, boolean>();

  complete = false;
  naturalWidth = 0;
  crossOrigin: string | null = null;
  referrerPolicy = '';
  sizes = '';
  srcset = '';
  #src = '';
  #decodes = true;
  #listeners = new Map<string, Set<() => void>>();

  constructor() {
    FakeImage.instances.push(this);
  }

  get src() {
    return this.#src;
  }

  set src(value: string) {
    this.#src = value;
    if (FakeImage.cached.has(value)) {
      this.complete = true;
      this.naturalWidth = 64;
    } else if (FakeImage.cachedWithoutWidth.has(value)) {
      this.complete = true;
      this.#decodes = FakeImage.cachedWithoutWidth.get(value) ?? true;
    }
  }

  addEventListener(type: string, listener: () => void) {
    const listeners = this.#listeners.get(type) ?? new Set();
    listeners.add(listener);
    this.#listeners.set(type, listeners);
  }

  removeEventListener(type: string, listener: () => void) {
    this.#listeners.get(type)?.delete(listener);
  }

  decode(): Promise<void> {
    return this.#decodes ? Promise.resolve() : Promise.reject(new Error('broken'));
  }

  load() {
    this.complete = true;
    this.naturalWidth = 64;
    for (const listener of this.#listeners.get('load') ?? []) listener();
  }

  fail() {
    this.complete = true;
    for (const listener of this.#listeners.get('error') ?? []) listener();
  }

  static last(): FakeImage {
    const image = FakeImage.instances.at(-1);
    if (!image) throw new Error('no image was created');
    return image;
  }

  static install(): () => void {
    const original = window.Image;
    FakeImage.instances = [];
    FakeImage.cached = new Set();
    FakeImage.cachedWithoutWidth = new Map();
    window.Image = FakeImage as unknown as typeof window.Image;
    return () => {
      window.Image = original;
    };
  }
}
