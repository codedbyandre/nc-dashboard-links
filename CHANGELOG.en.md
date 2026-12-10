<!--
  SPDX-FileCopyrightText: 2026 André Wiesehoff
  SPDX-License-Identifier: AGPL-3.0-or-later
-->

# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## Unreleased

### Fixed

- Converting an ICO favicon no longer calls `imagedestroy()`, which PHP 8.5 deprecates.

## 1.3.0 - 2026-12-10

### Added

- Move up and Move down for each category in the admin settings. The Dashboard tile and All links show the categories in that order. Phone and desktop clients receive the links in the same order: links without a category first, then each category.

### Changed

- Updated the npm and Composer dependencies, including `@nextcloud/vue` 9.15.0 and Vue 3.5.47.

### Security

- The admin settings page ships DOMPurify 3.5.1. Versions before 3.5.0 are affected by [GHSA-hrxw-jjj6-2g2j](https://github.com/advisories/GHSA-hrxw-jjj6-2g2j).

## 1.2.0 - 2026-11-16

### Added

- Open in new tab for each link. The Dashboard tile and All links open that link in a new browser tab. Existing links keep opening in the same tab. Phone and desktop clients decide for themselves how they open a link.
- Title and icon for the catalog. They replace Company links and the app icon on the Dashboard tile, under Customize, on All links, and for phone and desktop clients. Without a title, the tile is still called Company links.
- `title` and `icon` in the catalog body, and `newTab` on a link, for `GET` and `PUT` `/ocs/v2.php/apps/dashboard_links/api/v1/catalog`. A `PUT` without `title` or `icon` sets it to null. A link without `newTab` opens in the same tab.

### Changed

- An icon that could not be uploaded or fetched is reported next to that icon, not at the top of the page.
- Updated the npm and Composer dependencies. Tests run on PHP 8.2 to 8.5.

## 1.1.2 - 2026-10-12

### Changed

- Store screenshots are 1280×720, so the gallery keeps the Dashboard tile and the admin editor about 480px tall.

## 1.1.1 - 2026-10-06

### Changed

- Store listing leads with what the catalog is for, then categories, icons, https, and the Dashboard tile. The privacy notice stays at the end.

## 1.1.0 - 2026-09-30

### Changed

- Admin editor groups links under their category. Links without a category stay in Default.
- Compact icon picker (`NcSelect`) replaces the row of core-icon buttons.

### Added

- Fetch favicon from a link URL (`POST /apps/dashboard_links/icons/favicon`). If the site returns no image, the server requests a favicon for the hostname from Google.
- Store listing uses the Dashboard and admin screenshots, and states the favicon privacy behavior.

## 1.0.0 - 2026-09-23

First version of Company links (`dashboard_links`).

### Added

- Dashboard tile of admin-configured company links for Nextcloud 33 to 35 and PHP 8.2 to 8.5.
- `IAPIWidget` tile. The browser Dashboard loads the dashboard script and shows each category as a heading. The line under a link is the host. Links without a category stay in that list and get no heading. Phone and desktop clients receive a flat list, and a categorized link there shows the category in front of the host.
- All links uses the same headings. The line under a link is the host.
- `/open/{id}` responds with 303 to the https URL and sets `Referrer-Policy: no-referrer`, so bookmarks keep working.
- Admin OCS `GET`/`PUT` `/ocs/v2.php/apps/dashboard_links/api/v1/catalog`. The body is `{revision, categories, links}`.
- Catalog stored in one lazy `IAppConfig` key `catalog`. One list, optional custom categories, at most 200 links and 40 categories. A schema 1 catalog is read as that list and written as schema 2 on the next save.
- Admin settings page. Save confirms the password, then shows a success note. Admins pick a Nextcloud icon or upload one.
- Import from External sites appears only when that app has at least one site. An iframe site stores `/apps/external/{id}/`. A redirect site stores the https URL.
- Privacy notice for opening a link.
- German translations (`l10n/de`).
- Uninstall deletes the catalog and uploaded icons.
