// A tab is "fresh" from its creation until its first real page finishes loading.
// Only fresh tabs are ever closed, so a tab with history is never lost because
// the user followed a link to a page that is open elsewhere.
// Kept in session storage because the service worker can be stopped at any time.
const freshKey = (tabId) => `fresh:${tabId}`;

const seenKey = (tabId) => `seen:${tabId}`;
const activeKey = (windowId) => `active:${windowId}`;

// Storage is read once per worker start and then mirrored in memory, so ordinary
// page loads and tab switches cost no storage calls.
let state;
let autoClose;
const ready = Promise.all([
  chrome.storage.session.get(null),
  chrome.storage.local.get("autoClose"),
]).then(([session, local]) => {
  state = session;
  autoClose = local.autoClose;
});

function put(update) {
  Object.assign(state, update);
  return chrome.storage.session.set(update);
}

async function drop(...keys) {
  const known = keys.filter((key) => key in state);
  if (!known.length) return;
  for (const key of known) delete state[key];
  await chrome.storage.session.remove(known);
}

const isPage = (url) => /^(https?|file):/.test(url ?? "");

const TRACKING = /^(utm_.*|fbclid|gclid|dclid|gbraid|wbraid|msclkid|yclid|igshid|mc_cid|mc_eid)$/i;

// Two addresses with the same key are the same page. Differences that do not
// change the content are dropped; other parameters stay, because on many sites
// they are the content (youtube.com/watch?v=...).
function pageKey(address) {
  const url = new URL(address);
  const params = [...url.searchParams]
    .filter(([name]) => !TRACKING.test(name))
    .map((pair) => pair.map(encodeURIComponent).join("="))
    .sort();
  // "#section" is a place on the page, "#/path" and "#!path" are app routes.
  const route = /^#[/!]/.test(url.hash) ? url.hash : "";
  const scheme = url.protocol === "file:" ? "file:" : "";
  const host = url.host.replace(/^www\./, "");
  const path = url.pathname.replace(/\/+$/, "");
  return `${scheme}//${host}${path}?${params.join("&")}${route}`;
}

// Events are handled one at a time; otherwise two identical tabs opened together
// could each see the other as the original and both be closed.
let queue = ready;
function enqueue(task) {
  queue = queue.then(task).catch((error) => console.warn("Single Tab:", error));
}

async function closeIfDuplicate(tabId, url) {
  // Popups (e.g. sign-in windows) are left alone, and incognito stays separate.
  const tabs = await chrome.tabs.query({ windowType: "normal" });
  const tab = tabs.find((t) => t.id === tabId);
  if (!tab) return;
  const key = pageKey(url);
  const original = tabs.find(
    (t) =>
      t.id !== tabId &&
      t.incognito === tab.incognito &&
      isPage(t.url) &&
      pageKey(t.url) === key
  );
  if (!original) return;

  // A tab opened in the background must not steal focus.
  if (tab.active) {
    await chrome.tabs.update(original.id, { active: true });
    await chrome.windows.update(original.windowId, { focused: true });
  }
  await chrome.tabs.remove(tabId);
}

chrome.tabs.onCreated.addListener((tab) =>
  enqueue(async () => {
    await put({ [freshKey(tab.id)]: true });
    const url = tab.pendingUrl || tab.url;
    if (isPage(url)) await closeIfDuplicate(tab.id, url);
  })
);

chrome.tabs.onUpdated.addListener((tabId, change, tab) => {
  if (!change.url && change.status !== "complete") return;
  if (!isPage(tab.url)) return;
  enqueue(async () => {
    if (!(freshKey(tabId) in state)) return;
    await closeIfDuplicate(tabId, tab.url);
    if (change.status === "complete") {
      await drop(freshKey(tabId));
    }
  });
});

chrome.tabs.onRemoved.addListener((tabId) =>
  enqueue(() => drop(freshKey(tabId), seenKey(tabId)))
);

// Blank tabs that were already open before the extension started are fresh too.
function markBlankTabs() {
  enqueue(async () => {
    for (const tab of await chrome.tabs.query({})) {
      if (!isPage(tab.pendingUrl || tab.url)) {
        await put({ [freshKey(tab.id)]: true });
      }
    }
  });
}
chrome.runtime.onInstalled.addListener(markBlankTabs);
chrome.runtime.onStartup.addListener(markBlankTabs);

// --- Closing tabs that have not been visited for a while ---
// Off until the user turns it on in the popup.

const ALARM = "close-stale-tabs";

// tab.lastAccessed is when a tab was activated, not when the user left it, so
// the time a tab was last on screen is recorded separately.
async function closeStaleTabs() {
  if (!autoClose?.enabled) return;
  const update = {};
  const now = Date.now();
  for (const tab of await chrome.tabs.query({ windowType: "normal" })) {
    if (tab.active) {
      update[seenKey(tab.id)] = now;
      update[activeKey(tab.windowId)] = tab.id;
      continue;
    }
    if (tab.pinned || tab.audible) continue;
    // Counting starts no earlier than when the setting was saved, so enabling
    // it or shortening the limit does not close many tabs at once.
    const lastVisit = Math.max(
      tab.lastAccessed ?? 0,
      state[seenKey(tab.id)] ?? 0,
      autoClose.since
    );
    if (now - lastVisit < autoClose.minutes * 60_000) continue;
    // One tab that cannot be closed must not stop the others.
    await chrome.tabs
      .remove(tab.id)
      .catch((error) => console.warn("Single Tab:", error));
  }
  await put(update);
}

chrome.tabs.onActivated.addListener(({ tabId, windowId }) => {
  const now = Date.now();
  enqueue(async () => {
    if (!autoClose?.enabled) return;
    const key = activeKey(windowId);
    const previous = state[key];
    const update = { [key]: tabId, [seenKey(tabId)]: now };
    if (previous !== undefined) update[seenKey(previous)] = now;
    await put(update);
  });
});

chrome.windows.onRemoved.addListener((windowId) =>
  enqueue(() => drop(activeKey(windowId)))
);

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === ALARM) enqueue(closeStaleTabs);
});

// The alarm exists only while the setting is on, so nothing is polled when it is
// off. Alarms can be lost on a browser restart, so this is checked on every start.
async function syncAlarm() {
  if (!autoClose?.enabled) {
    await chrome.alarms.clear(ALARM);
  } else if (!(await chrome.alarms.get(ALARM))) {
    await chrome.alarms.create(ALARM, { periodInMinutes: 1 });
  }
}
chrome.storage.local.onChanged.addListener((changes) =>
  enqueue(async () => {
    if (!changes.autoClose) return;
    autoClose = changes.autoClose.newValue;
    await syncAlarm();
  })
);
enqueue(syncAlarm);
