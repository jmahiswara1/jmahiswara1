// Collects normalized GitHub (and optional WakaTime) telemetry into a Stats Snapshot.
import { graphql, fetchWithRetry } from "./client.mjs";
import { USER_META, CONTRIB_YEAR, CONTRIB_RECENT, REPOS_PAGE } from "./queries.mjs";

const iso = (d) => d.toISOString();

const MON3 = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function fmtMonthYear(isoStr) {
  if (!isoStr) return null;
  const d = new Date(isoStr);
  if (Number.isNaN(d.getTime())) return null;
  return `${MON3[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

async function collectWakaTime(wkConfig) {
  const shareUrl = process.env.WAKATIME_SHARE_JSON || wkConfig?.shareJson;
  if (!shareUrl) return null;
  try {
    const res = await fetchWithRetry(shareUrl, { headers: { "User-Agent": "jmahiswara1-profile-cards" } }, 2);
    const json = await res.json();
    const d = json.data || json;
    const totalSec = Number(d.total_seconds || d.grand_total?.total_seconds || 0);
    if (!totalSec) return null;
    const norm = (arr = []) =>
      arr
        .filter((x) => x?.name && x.percent > 0)
        .slice(0, 4)
        .map((x) => ({ name: x.name, pct: Math.round(x.percent) }));
    const inclOtherSec = Number(d.grand_total?.total_seconds_including_other_language || 0);
    const sinceFromStart = fmtMonthYear(d.range?.start);
    return {
      hours: Math.round(totalSec / 3600),
      totalInclOther: inclOtherSec ? Math.round(inclOtherSec / 3600) : null,
      dailyAvg: d.human_readable_daily_average || d.grand_total?.human_readable_daily_average || null,
      bestDay: d.best_day?.text ? { date: d.best_day.date || null, text: d.best_day.text } : null,
      activeDays: d.range?.days_minus_holidays ?? null,
      totalDays: d.range?.days_including_holidays ?? null,
      since: sinceFromStart || wkConfig?.since || d.human_readable_range || "all time",
      languages: norm(d.languages),
      editors: norm(d.editors),
      os: norm(d.operating_systems),
    };
  } catch (err) {
    console.warn(`WakaTime fetch skipped: ${err.message}`);
    return null;
  }
}

export async function collect(profile) {
  const login = profile.handle;
  const meta = (await graphql(USER_META, { login })).user;
  const createdAt = new Date(meta.createdAt);
  const now = new Date();

  const allTime = {
    contributions: 0,
    commits: 0,
    prs: 0,
    issues: 0,
    reviews: 0,
    restricted: 0,
  };
  let recentCC = null;
  const yearlyMap = new Map();

  // Collect exact calendar-year buckets for Contribution History + all-time totals
  const startYear = createdAt.getUTCFullYear();
  const endYear = now.getUTCFullYear();

  for (let yr = startYear; yr <= endYear; yr++) {
    const from = yr === startYear ? createdAt : new Date(Date.UTC(yr, 0, 1, 0, 0, 0));
    const to = yr === endYear ? now : new Date(Date.UTC(yr, 11, 31, 23, 59, 59));
    const cc = (await graphql(CONTRIB_YEAR, { login, from: iso(from), to: iso(to) })).user.contributionsCollection;
    const total = cc.contributionCalendar.totalContributions;
    yearlyMap.set(yr, total);
    allTime.contributions += total;
    allTime.commits += cc.totalCommitContributions;
    allTime.prs += cc.totalPullRequestContributions;
    allTime.issues += cc.totalIssueContributions;
    allTime.reviews += cc.totalPullRequestReviewContributions;
    allTime.restricted += cc.restrictedContributionsCount;
  }
  allTime.commits += allTime.restricted;

  // Rolling 365-day window for the heatmap & streak calculation
  const rollingFrom = new Date(now.getTime() - 364 * 86400000);
  recentCC = (await graphql(CONTRIB_RECENT, { login, from: iso(rollingFrom), to: iso(now) })).user
    .contributionsCollection;

  // Paginate all owned repositories
  let cursor = null;
  let repoNodes = [];
  let repoTotal = 0;
  do {
    const page = (await graphql(REPOS_PAGE, { login, cursor })).user.repositories;
    repoTotal = page.totalCount;
    repoNodes = repoNodes.concat(page.nodes);
    cursor = page.pageInfo.hasNextPage ? page.pageInfo.endCursor : null;
  } while (cursor);

  const publicRepos = repoNodes.filter((r) => !r.isPrivate);
  const ownedNonFork = publicRepos.filter((r) => !r.isFork);

  const repos = {
    total: repoTotal,
    public: publicRepos.length,
    private: Math.max(0, repoTotal - publicRepos.length),
    stars: publicRepos.reduce((a, r) => a + r.stargazerCount, 0),
    forks: publicRepos.reduce((a, r) => a + r.forkCount, 0),
    publicLanguages: ownedNonFork.map((r) => ({
      edges: r.languages?.edges || [],
    })),
  };

  // Recently shipped: public non-fork repos sorted by pushedAt, minus featured & excluded
  const auto = profile.projects_auto || {};
  let recentRepos = [];
  if (auto.enabled) {
    const featured = new Set((profile.projects || []).map((p) => p.repo?.split("/")[1]?.toLowerCase()).filter(Boolean));
    const excluded = new Set((auto.exclude || []).map((n) => n.toLowerCase()));
    recentRepos = ownedNonFork
      .filter((r) => !r.isArchived && !featured.has(r.name.toLowerCase()) && !excluded.has(r.name.toLowerCase()))
      .sort((a, b) => String(b.pushedAt || "").localeCompare(String(a.pushedAt || "")))
      .slice(0, auto.limit || 6)
      .map((r) => ({
        name: r.name,
        url: r.url,
        description: r.description || null,
        language: r.primaryLanguage?.name || null,
        stars: r.stargazerCount,
        pushedAt: r.pushedAt?.slice(0, 10) || null,
      }));
  }

  const excludedAll = new Set((auto.exclude || []).map((n) => n.toLowerCase()));
  const latestNode = ownedNonFork
    .filter((r) => !r.isArchived && !excludedAll.has(r.name.toLowerCase()))
    .sort((a, b) => String(b.pushedAt || "").localeCompare(String(a.pushedAt || "")))[0];
  const latestRepo = latestNode
    ? {
        name: latestNode.name,
        url: latestNode.url,
        description: latestNode.description || null,
        language: latestNode.primaryLanguage?.name || null,
        pushedAt: latestNode.pushedAt?.slice(0, 10) || null,
      }
    : null;

  // Map featured project stars & primary language from live repo list
  const repoByName = new Map(publicRepos.map((r) => [r.name.toLowerCase(), r]));
  const projectMeta = {};
  for (const p of profile.projects || []) {
    const slug = p.repo?.split("/")[1]?.toLowerCase();
    const found = slug ? repoByName.get(slug) : null;
    if (found) {
      projectMeta[p.slug] = {
        stars: found.stargazerCount,
        language: found.primaryLanguage?.name || null,
        pushedAt: found.pushedAt?.slice(0, 10) || null,
      };
    }
  }

  const wakatime = await collectWakaTime(profile.wakatime);

  return {
    collectedAt: now.toISOString(),
    login: meta.login,
    createdYear: startYear,
    followers: meta.followers.totalCount,
    following: meta.following.totalCount,
    allTime,
    yearly: [...yearlyMap.entries()].map(([year, count]) => ({ year, count })),
    recent: {
      total: recentCC.contributionCalendar.totalContributions,
      weeks: recentCC.contributionCalendar.weeks.map((w) =>
        w.contributionDays.map((d) => ({ date: d.date, count: d.contributionCount, weekday: d.weekday }))
      ),
    },
    repos,
    recentRepos,
    latestRepo,
    projectMeta,
    wakatime,
  };
}
