// A tab is "fresh" from its creation until its first real page finishes loading.
// Only fresh tabs are ever closed, so a tab with history is never lost because
// the user followed a link to a page that is open elsewhere.
// Kept in session storage because the service worker can be stopped at any time.
const freshKey = (tabId) => `fresh:${tabId}`;

const isPage = (url) => /^(https?|file):/.test(url ?? "");

async function isFresh(tabId) {
  const key = freshKey(tabId);
  return key in (await chrome.storage.session.get(key));
}

// Events are handled one at a time; otherwise two identical tabs opened together
// could each see the other as the original and both be closed.
let queue = Promise.resolve();
function enqueue(task) {
  queue = queue.then(task).catch((error) => console.warn("Single Tab:", error));
}

async function closeIfDuplicate(tabId, url) {
  // Popups (e.g. sign-in windows) are left alone, and incognito stays separate.
  const tabs = await chrome.tabs.query({ windowType: "normal" });
  const tab = tabs.find((t) => t.id === tabId);
  if (!tab) return;
  const original = tabs.find(
    (t) => t.id !== tabId && t.url === url && t.incognito === tab.incognito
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
    await chrome.storage.session.set({ [freshKey(tab.id)]: true });
    const url = tab.pendingUrl || tab.url;
    if (isPage(url)) await closeIfDuplicate(tab.id, url);
  })
);

chrome.tabs.onUpdated.addListener((tabId, change, tab) => {
  if (!change.url && change.status !== "complete") return;
  if (!isPage(tab.url)) return;
  enqueue(async () => {
    if (!(await isFresh(tabId))) return;
    await closeIfDuplicate(tabId, tab.url);
    if (change.status === "complete") {
      await chrome.storage.session.remove(freshKey(tabId));
    }
  });
});

chrome.tabs.onRemoved.addListener((tabId) =>
  enqueue(() => chrome.storage.session.remove(freshKey(tabId)))
);

// Blank tabs that were already open before the extension started are fresh too.
function markBlankTabs() {
  enqueue(async () => {
    for (const tab of await chrome.tabs.query({})) {
      if (!isPage(tab.pendingUrl || tab.url)) {
        await chrome.storage.session.set({ [freshKey(tab.id)]: true });
      }
    }
  });
}
chrome.runtime.onInstalled.addListener(markBlankTabs);
chrome.runtime.onStartup.addListener(markBlankTabs);
