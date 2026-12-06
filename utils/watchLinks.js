// Only navigation links observed on the official calendar are accepted.
function officialMatchLink(href) {
  try {
    const url = new URL(href, 'https://reg.ipsc-ont.org/registration/Calendar.jsp');
    if (url.origin !== 'https://reg.ipsc-ont.org' || url.username || url.password) return null;
    const path = url.pathname.replace(/;jsessionid=[^/;]*/gi, '');
    const match = path.match(/^\/registration\/(register|matchView)\/(\d+)$/);
    if (match) return {matchId: match[2], id: 'match:' + match[2], url: url.origin + path};
    if (path === '/registration/eventview.jsp' && /^\d+$/.test(url.searchParams.get('match_id') || '')) {
      const id = url.searchParams.get('match_id');
      return {matchId: id, id: 'event:' + id, url: url.origin + path + '?match_id=' + id};
    }
  } catch {}
  return null;
}

let watchCalendarLinks = [];
function captureWatchCalendarLinks() {
  watchCalendarLinks = Array.from(document.querySelectorAll('#matchesFuture tbody tr, #matchesPast tbody tr')).flatMap(row => {
    const cells = row.children;
    if (cells.length < 4) return [];
    const link = Array.from(cells[3].querySelectorAll('a[href]')).map(a => officialMatchLink(a.getAttribute('href'))).find(Boolean);
    return link ? [{...link, date: cells[0].textContent.trim(), event: cells[1].textContent.trim(), club: cells[2].textContent.trim(), name: cells[3].textContent.trim()}] : [];
  });
}

function resolveWatchLink(match, calendar = watchCalendarLinks) {
  const saved = officialMatchLink(match.url);
  const matches = calendar.filter(row => saved ? row.id === saved.id :
    ['date', 'event', 'club', 'name'].every(key => String(row[key] || '').trim() === String(match[key] || '').trim()));
  // Never guess if an old text-only bookmark matches multiple events.
  if (matches.length === 1) return officialMatchLink(matches[0].url);
  return saved;
}

function watchMatchesEntry(match, link, legacyId) {
  const saved = officialMatchLink(match.url);
  return (link && (match.id === link.id || saved?.id === link.id)) || match.id === legacyId;
}

// Persist only display fields and canonical match URLs, never an original URL
// or arbitrary properties copied from a page/old backup.
function sanitizeWatchedMatches(values) {
  if (!Array.isArray(values)) return [];
  return values.filter(v=>v&&typeof v==='object').map(v=>{
    const link=officialMatchLink(v.url), item={};
    for(const key of ['date','event','club','name'])if(typeof v[key]==='string')item[key]=v[key];
    if(link)Object.assign(item,link);
    else if(typeof v.id==='string'&&/^(?:[a-f0-9]{16,128}|(?:match|event):\d+)$/.test(v.id))item.id=v.id;
    // Text-only legacy records still resolve by their visible metadata.
    return item;
  });
}
async function readCleanWatchedMatches() {
  const data=await chrome.storage.sync.get('watchedMatches');
  const clean=sanitizeWatchedMatches(data.watchedMatches);
  if(JSON.stringify(data.watchedMatches||[])!==JSON.stringify(clean))await chrome.storage.sync.set({watchedMatches:clean});
  return clean;
}
