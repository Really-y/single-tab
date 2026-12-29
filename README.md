<p align="center">
  <img src="docs/banner.png" alt="Single Tab: one page, one tab" width="100%">
</p>

<p align="center">
  <img src="https://img.shields.io/badge/version-1.4.0-0b7a5e?style=flat-square" alt="Version 1.4.0">
  <img src="https://img.shields.io/badge/Chrome-121%2B-0b7a5e?style=flat-square&logo=googlechrome&logoColor=white" alt="Chrome 121 or later">
  <img src="https://img.shields.io/badge/Manifest-V3-0b7a5e?style=flat-square" alt="Manifest V3">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-0b7a5e?style=flat-square" alt="MIT license"></a>
</p>

<p align="center">
  A small Chrome extension that keeps each page in a single tab.<br>
  Open a page you already have, and it takes you to that tab instead.
</p>

<p align="center">
  <a href="#install">Install</a> &nbsp;&nbsp;
  <a href="#what-counts-as-the-same-page">Same page rules</a> &nbsp;&nbsp;
  <a href="#close-unvisited-tabs">Close unvisited tabs</a> &nbsp;&nbsp;
  <a href="#privacy">Privacy</a>
</p>

## Features

- **No duplicate tabs.** Typed addresses, links, redirects, the Duplicate command and other windows are all covered.
- **Close unvisited tabs.** Optionally close tabs you have not looked at for a time you choose.
- **Your work is safe.** Only a newly opened tab is closed as a duplicate, never one you have been browsing in.
- **Light.** No libraries, no web fonts, and no storage calls on ordinary page loads.
- **Light and dark.** The popup follows your system theme.

## Install

1. Download this repository (**Code**, then **Download ZIP**) and unzip it somewhere permanent.
2. Open `chrome://extensions` in Chrome.
3. Turn on **Developer mode**.
4. Click **Load unpacked** and select the folder that contains `manifest.json`.

Duplicate prevention works right away. Tabs that were already open are left as they are.

## What counts as the same page

Small differences in the address are ignored:

| Ignored | Example |
| --- | --- |
| `http` or `https`, and `www.` | `http://site.com` and `https://www.site.com` |
| Trailing slash | `site.com/a` and `site.com/a/` |
| Page section | `site.com/a` and `site.com/a#reviews` |
| Tracking parameters | `site.com/a` and `site.com/a?utm_source=mail` |
| Parameter order | `?a=1&b=2` and `?b=2&a=1` |

Differences that usually change the content still count:

| Kept apart | Example |
| --- | --- |
| Other parameters | `watch?v=1` and `watch?v=2` |
| App routes | `site.com/#/home` and `site.com/#/settings` |

A few more details:

- Incognito tabs are compared only with other incognito tabs.
- A duplicate opened in the background closes without moving your focus.
- Blank tabs and popup windows, such as sign-in windows, are left alone.
- Following a link to an open page inside a tab you are using does not close that tab.

## Close unvisited tabs

<p align="center">
  <img src="docs/popup-light.png" alt="Popup in the light theme" width="288">
  &nbsp;&nbsp;
  <img src="docs/popup-dark.png" alt="Popup in the dark theme" width="288">
</p>

This is off by default. Click the extension icon, turn it on, and choose a number of minutes, hours or days. Changes are saved immediately.

- Active, pinned and audible tabs are never closed.
- Time counts from the moment you leave a tab, and starts again when you change the setting.
- Time while the computer sleeps also counts.
- Press `Ctrl+Shift+T` (`Cmd+Shift+T` on Mac) to reopen a closed tab.

## Privacy

Everything stays in your browser. The extension makes no network requests and collects no data.

| Permission | Why it is needed |
| --- | --- |
| `tabs` | Compare tab addresses, switch to a tab and close duplicates |
| `storage` | Remember your setting and when tabs were last visited |
| `alarms` | Check for unvisited tabs once a minute, only while the setting is on |

## Author

Made by **Yusif Ezizov** at [**AzeDev**](https://www.azedev.com), a technology studio in Baku, Azerbaijan.

Released under the [MIT License](LICENSE).
