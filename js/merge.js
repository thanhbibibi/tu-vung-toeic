// Merge two copies of the progress object (design §5.6, §5.7).
// Pure: no imports, no DOM; shared by the app and the sync server.

const instant = (s) => {
  const t = typeof s === 'string' ? Date.parse(s) : NaN;
  return Number.isNaN(t) ? -Infinity : t;
};

// JSON with object keys sorted, so equal content gives an equal string.
function canonical(v) {
  if (Array.isArray(v)) return `[${v.map(canonical).join(',')}]`;
  if (v && typeof v === 'object') {
    return `{${Object.keys(v).sort()
      .map((k) => `${JSON.stringify(k)}:${canonical(v[k])}`).join(',')}}`;
  }
  return JSON.stringify(v) ?? 'null';
}

// Later instant wins; on equal instants the larger canonical JSON wins,
// so the result does not depend on argument order.
function later(a, b, instantOf) {
  const ta = instantOf(a);
  const tb = instantOf(b);
  if (ta !== tb) return ta > tb ? a : b;
  return canonical(a) >= canonical(b) ? a : b;
}

function mergeWords(a, b, resetTime) {
  const out = {};
  for (const id of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const winner = id in a && id in b
      ? later(a[id], b[id], (r) => instant(r?.lastAt))
      : (id in a ? a[id] : b[id]);
    if (instant(winner?.lastAt) >= resetTime) out[id] = structuredClone(winner);
  }
  return out;
}

function mergeDays(a, b, resetDay) {
  const out = {};
  for (const day of new Set([...Object.keys(a), ...Object.keys(b)])) {
    if (resetDay !== null && day < resetDay) continue;
    const devices = {};
    const da = a[day] ?? {};
    const db = b[day] ?? {};
    for (const dev of new Set([...Object.keys(da), ...Object.keys(db)])) {
      const ra = da[dev] ?? {};
      const rb = db[dev] ?? {};
      const entry = {};
      for (const field of new Set([...Object.keys(ra), ...Object.keys(rb)])) {
        const nums = [ra[field], rb[field]].filter((n) => typeof n === 'number');
        if (nums.length) entry[field] = Math.max(...nums);
      }
      devices[dev] = entry;
    }
    out[day] = devices;
  }
  return out;
}

export function mergeProgress(mine, other) {
  const resetAt = later(mine.resetAt ?? null, other.resetAt ?? null, instant);
  const resetTime = instant(resetAt);
  const resetDay = typeof resetAt === 'string' ? resetAt.slice(0, 10) : null;
  const shared = later(mine.shared ?? null, other.shared ?? null, (s) => instant(s?.updatedAt));

  return {
    schema: Math.max(mine.schema ?? 0, other.schema ?? 0),
    deviceId: mine.deviceId,
    resetAt,
    words: mergeWords(mine.words ?? {}, other.words ?? {}, resetTime),
    days: mergeDays(mine.days ?? {}, other.days ?? {}, resetDay),
    shared: structuredClone(shared),
    local: structuredClone(mine.local),
  };
}
