import { key, type Reading, type Sheet } from './board.js';

export const themes = ['lab-bench','midnight-navy','phosphor','daylight-classroom'] as const;
export const layouts = ['studio','focus'] as const;
export const shapes = ['square','soft','round'] as const;
const options = {theme:themes, layout:layouts, shape:shapes};
export type Profile = { [K in keyof typeof options]: (typeof options)[K][number] };
export const defaults: Profile = { theme:'lab-bench', layout:'studio', shape:'soft' };
const storageKey = 'daira.appearance.v1';
export interface ProfileStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}
function valid(k: keyof Profile, v: string) {
  return Object.hasOwn(options,k) && (options[k] as readonly string[]).includes(v);
}
export function preferences(access: () => ProfileStorage) {
  let value = {...defaults};
  let status: 'saved' | 'memory' | 'invalid' = 'saved';
  let raw: string | null = null;
  try { raw = access().getItem(storageKey); }
  catch { status = 'memory'; }
  if (raw !== null) {
    try {
      const {theme,layout,shape} = JSON.parse(raw) as Profile;
      if (valid('theme',theme) && valid('layout',layout) && valid('shape',shape)) value = {theme,layout,shape};
      else status = 'invalid';
    } catch { status = 'invalid'; }
  }
  return {
    get value(): Readonly<Profile> { return value; },
    get status() { return status; },
    set(k: keyof Profile, v: string) {
      if (!valid(k,v)) throw new RangeError('profile');
      value = {...value,[k]:v};
      try { access().setItem(storageKey,JSON.stringify(value)); status = 'saved'; }
      catch { status = 'memory'; }
    },
  };
}

// Semantic cues are shared by wires, pins, indicator badges, traces and the legend.
export const signals = {
  low: { badge:'0', width:2, dash:[] },
  high: { badge:'1', width:3.5, dash:[] },
  unknown: { badge:'X', width:2.5, dash:[7,5] },
  floating: { badge:'Z', width:2.5, dash:[1,6] },
  conflict: { badge:'!', width:4, dash:[9,3,2,3] },
};
export type Level = keyof typeof signals;
export function level(v: Reading['values'][string] | undefined, shorted: boolean): Level | undefined {
  if (shorted) return 'conflict';
  return v === 1 ? 'high' : v === 0 ? 'low' : v === 'X' ? 'unknown' : v === 'Z' ? 'floating' : undefined;
}

// A conflict belongs to the connected pins named by the kernel. Never cross a gate.
export function conflicts(sheet: Sheet, reading?: Reading) {
  const shorted = new Set<string>();
  for (const issue of reading?.issues ?? []) {
    if (issue.code === 'E_SHORTED_OUTPUTS') for (const pin of issue.targets) shorted.add(key(pin));
  }
  if (shorted.size) {
    const links = new Map<string,string[]>();
    function join(a: string, b: string) {
      if (!links.has(a)) links.set(a,[]);
      links.get(a)!.push(b);
    }
    for (const {from,to} of sheet.wires) {
      join(key(from),key(to)); join(key(to),key(from));
    }
    for (const pin of shorted) for (const next of links.get(pin) ?? []) shorted.add(next);
  }
  return shorted;
}

const dark = {
  high:'#68efb3', low:'#99c6ff', unknown:'#ffc475', floating:'#d5b4ff', conflict:'#ff8899',
};
export const tokens = {
  'lab-bench': {
    ...dark, base:'#07080f', panel:'#131420', canvas:'#0c0d16', raised:'#1d1e30', tint:'#30294b',
    grid:'#1c1e2c', major:'#292c40', edge:'#646884', ink:'#f3f2ff', muted:'#bac0d8',
    accent:'#c1afff', onAccent:'#1a1037',
  },
  'midnight-navy': {
    ...dark, base:'#050e20', panel:'#0d1e3b', canvas:'#08162f', raised:'#152a50', tint:'#193660',
    grid:'#142643', major:'#21385a', edge:'#5977a5', ink:'#ecf5ff', muted:'#bbcee8',
    accent:'#96cfff', onAccent:'#002044',
  },
  phosphor: {
    ...dark, base:'#050e0d', panel:'#0e211e', canvas:'#091613', raised:'#142d29', tint:'#193a32',
    grid:'#152824', major:'#233f38', edge:'#527c72', ink:'#e6fff1', muted:'#b4d4c6',
    accent:'#95eac5', onAccent:'#08241d',
  },
  'daylight-classroom': {
    high:'#006444', low:'#234f90', unknown:'#854500', floating:'#683996', conflict:'#a51738',
    base:'#dfe6ee', panel:'#ffffff', canvas:'#f7fafd', raised:'#edf2f8', tint:'#e3e9fe',
    grid:'#e2e9f1', major:'#ccd8e6', edge:'#77869d', ink:'#13263d', muted:'#455873',
    accent:'#354aad', onAccent:'#ffffff',
  },
};
export type Palette = (typeof tokens)[Profile['theme']];
export const css = themes.map(theme => {
  const vars = Object.entries(tokens[theme]).map(([k,v])=>'--'+k+':'+v).join(';');
  return '[data-theme="'+theme+'"]{'+vars+'}';
}).join('\n');
