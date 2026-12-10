// SPDX-FileCopyrightText: 2026 André Wiesehoff
// SPDX-License-Identifier: AGPL-3.0-or-later

import { defineConfig } from 'vitest/config'

// Unit tests of plain TypeScript modules. The Nextcloud app build in vite.config.ts is not needed here.
export default defineConfig({
	test: {
		include: ['src/**/*.spec.ts'],
		environment: 'node',
	},
})
