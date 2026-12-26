// Pure statistical derivation from a collected Stats Snapshot:
// streaks, active days, weekday distribution, top languages, and editorial rhythm label.

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function computeStreaks(days) {
  let longest = 0;
  let run = 0;
  for (const d of days) {
    if (d.count > 0) {
      run++;
      if (run > longest) longest = run;
    } else {
      run = 0;
    }
  }
  // Current streak: allow today to be 0 if yesterday was active
  let current = 0;
  let i = days.length - 1;
  if (i >= 0 && days[i].count === 0) i--;
  while (i >= 0 && days[i].count > 0) {
    current++;
    i--;
  }
  return { longest, current };
}

export function computeLanguages(publicLanguages = [], limit = 6) {
  const totals = new Map();
  for (const repo of publicLanguages) {
    for (const edge of repo.edges || []) {
      const name = edge?.node?.name;
      const size = Number(edge?.size || 0);
      if (!name || size <= 0) continue;
      totals.set(name, (totals.get(name) || 0) + size);
    }
  }
  const entries = [...totals.entries()].sort((a, b) => b[1] - a[1]);
  const sum = entries.reduce((acc, [, v]) => acc + v, 0) || 1;
  const top = entries.slice(0, limit).map(([name, bytes]) => ({
    name,
    bytes,
    pct: Number(((bytes / sum) * 100).toFixed(1)),
  }));
  return top;
}

export function derive(raw) {
  const flatDays = (raw.recent?.weeks || []).flat();
  const streaks = computeStreaks(flatDays);
  const activeDays = flatDays.filter((d) => d.count > 0).length;
  const maxDay = flatDays.reduce((m, d) => Math.max(m, d.count), 0);

  const byWeekday = Array(7).fill(0);
  for (const d of flatDays) {
    if (d.weekday >= 0 && d.weekday < 7) byWeekday[d.weekday] += d.count;
  }
  const peakIdx = byWeekday.indexOf(Math.max(...byWeekday));
  const peakDay = DAYS[peakIdx] || "Wed";

  const languages = computeLanguages(raw.repos?.publicLanguages, 6);

  let tempo = "Steady Builder";
  if (streaks.longest >= 30 || activeDays >= 200) tempo = "Always Shipping";
  else if (streaks.longest >= 14 || activeDays >= 120) tempo = "Consistent Craft";

  return {
    ...raw,
    derived: {
      streaks,
      activeDays,
      maxDay,
      peakDay,
      tempo,
      languages,
      weeks: raw.recent?.weeks || [],
    },
  };
}
