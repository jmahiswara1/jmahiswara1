// Validation guards against corrupt or zeroed GitHub API responses overwriting a valid Stats Snapshot.

export function validate(next, prev = null) {
  if (!next || typeof next !== "object") throw new Error("Stats snapshot must be an object");
  if (!next.login) throw new Error("Stats snapshot missing login");
  if (!next.allTime || typeof next.allTime.contributions !== "number") {
    throw new Error("Stats snapshot missing allTime.contributions");
  }
  if (next.allTime.contributions < 0) throw new Error("Negative contributions count");
  if (!Array.isArray(next.yearly) || next.yearly.length === 0) {
    throw new Error("Stats snapshot missing yearly history");
  }
  // Guard against sudden catastrophic drop vs previous valid snapshot
  if (prev?.allTime?.contributions > 50 && next.allTime.contributions < prev.allTime.contributions * 0.5) {
    throw new Error(
      `Suspicious drop in all-time contributions (${prev.allTime.contributions} -> ${next.allTime.contributions})`
    );
  }
  if (prev?.repos?.public > 10 && next.repos.public === 0) {
    throw new Error("Suspicious zero public repos count");
  }
  return true;
}
