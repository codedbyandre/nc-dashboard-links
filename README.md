<!--
  SPDX-FileCopyrightText: 2026 André Wiesehoff
  SPDX-License-Identifier: AGPL-3.0-or-later
-->

# Company links

Admin-managed company links for the Nextcloud Dashboard and an All links page.

![Company links on the Dashboard](docs/screenshots/dashboard-2.png)

![Company links in the administration settings](docs/screenshots/admin-2.png)

Nextcloud 33 to 35. PHP 8.2 to 8.5. The interface is in English and German.

## Install

Enable **Company links** under **Apps**, or from the server:

```sh
occ app:enable dashboard_links
```

For one group:

```sh
occ app:enable dashboard_links --groups staff
```

Enabling the app leaves existing dashboards unchanged. Each person adds the **Company links** tile under **Customize**.

To place the tile on the default layout for people who have not customized their dashboard:

```sh
occ config:app:set dashboard layout --value "recommendations,spreed,mail,calendar,dashboard_links"
```

## Configure

Open **Administration settings**, then **Company links**.

Each link needs a title and an https address. A category is optional. On the Dashboard and on All links, a category is the heading and the line under a link is the host. A link opens in the same tab unless **Open in new tab** is on. Save replaces the whole catalog, up to 200 links and 40 categories.

**Title and icon** set what people see on the Dashboard tile and on All links. Without a title, the tile is called Company links and shows the app icon.

Remove the app with `occ app:remove dashboard_links`. That deletes the catalog and uploaded icons.

## Privacy

The app stores no accounts and sends no catalog data to the author. Opening a link sends the browser to the https address an administrator saved. The response sets `Referrer-Policy: no-referrer`. The destination can still see the IP address and usual browser headers. List those destinations in the instance privacy notice.

Fetch favicon runs only when an administrator presses the button. The server requests that site. If the site returns no image, the server requests a favicon for the hostname from Google.

## Develop

```sh
composer install
composer test
composer psalm
npm ci
npm run lint
npm run typecheck
npm test
npm run build
```

`js/` holds the built bundles and is committed. CI runs `npm run build` and fails when `js/` differs from the committed files. Dependabot opens weekly update pull requests. An npm update changes only `package.json` and `package-lock.json`: check out its branch, run `npm ci && npm run build`, and commit `js/` before merging.

The admin API is in [docs/api.md](docs/api.md). Publishing to the App Store is in [docs/publish.md](docs/publish.md).

## License

[AGPL-3.0-or-later](LICENSES/AGPL-3.0-or-later.txt).
