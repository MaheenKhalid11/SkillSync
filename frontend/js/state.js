/* SkillSync — Simple reactive state store */

import { auth } from './api.js';

let _user = null;
let _listeners = [];

export const store = {
  get user()  { return _user; },
  set user(v) {
    _user = v;
    _listeners.forEach(fn => fn(v));
  },

  subscribe(fn) {
    _listeners.push(fn);
    return () => { _listeners = _listeners.filter(l => l !== fn); };
  },

  async init() {
    try {
      const { user } = await auth.me();
      this.user = user;
    } catch {
      this.user = null;
    }
  },
};
