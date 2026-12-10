// SPDX-FileCopyrightText: 2026 André Wiesehoff
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Row } from './types.ts'

import { describe, expect, it } from 'vitest'
import {
	canMoveLink,
	lastIndexFor,
	linkIndicesFor,
	moveLink,
} from './catalogOrder.ts'

/**
 * @param id Link id, also used as title
 * @param categoryId Category id or null for Default
 */
function link(id: string, categoryId: string | null = null): Row {
	return {
		id,
		title: id,
		href: `https://${id}.example.com/`,
		icon: null,
		categoryId,
		enabled: true,
		newTab: false,
	}
}

/**
 * @param items Links
 */
function ids(items: readonly { id: string }[]): string[] {
	return items.map((item) => item.id)
}

// Default, tools and people links mixed in one flat list, as the editor can leave it.
const links = [
	link('wiki', 'tools'),
	link('intranet'),
	link('hr', 'people'),
	link('jira', 'tools'),
	link('mail'),
	link('payroll', 'people'),
	link('git', 'tools'),
]

describe('linkIndicesFor and lastIndexFor', () => {
	it('lists the flat indices of one group in list order', () => {
		expect(linkIndicesFor(links, 'tools')).toEqual([0, 3, 6])
		expect(linkIndicesFor(links, null)).toEqual([1, 4])
		expect(linkIndicesFor(links, 'help')).toEqual([])
	})

	it('finds the last index of a group, or -1 for an empty group', () => {
		expect(lastIndexFor(links, 'people')).toBe(5)
		expect(lastIndexFor(links, null)).toBe(4)
		expect(lastIndexFor(links, 'help')).toBe(-1)
	})
})

describe('canMoveLink and moveLink', () => {
	it('does not move the first link of a group up or the last one down', () => {
		expect(canMoveLink(links, 0, -1)).toBe(false)
		expect(canMoveLink(links, 6, 1)).toBe(false)
		expect(canMoveLink(links, 1, -1)).toBe(false)
		expect(canMoveLink(links, 4, 1)).toBe(false)
		expect(ids(moveLink(links, 0, -1))).toEqual(ids(links))
		expect(ids(moveLink(links, 6, 1))).toEqual(ids(links))
	})

	it('moves a middle link in both directions', () => {
		expect(canMoveLink(links, 3, -1)).toBe(true)
		expect(canMoveLink(links, 3, 1)).toBe(true)
		expect(ids(moveLink(links, 3, -1))).toEqual(['jira', 'intranet', 'hr', 'wiki', 'mail', 'payroll', 'git'])
		expect(ids(moveLink(links, 3, 1))).toEqual(['wiki', 'intranet', 'hr', 'git', 'mail', 'payroll', 'jira'])
	})

	it('swaps with the neighbour of the same group across links of other groups', () => {
		expect(ids(moveLink(links, 1, 1))).toEqual(['wiki', 'mail', 'hr', 'jira', 'intranet', 'payroll', 'git'])
		expect(ids(moveLink(links, 5, -1))).toEqual(['wiki', 'intranet', 'payroll', 'jira', 'mail', 'hr', 'git'])
	})

	it('leaves the input list as it was', () => {
		const before = ids(links)
		moveLink(links, 3, -1)
		expect(ids(links)).toEqual(before)
	})

	it('does not move an index outside the list', () => {
		expect(canMoveLink(links, 7, -1)).toBe(false)
		expect(canMoveLink(links, -1, 1)).toBe(false)
		expect(ids(moveLink(links, 7, -1))).toEqual(ids(links))
	})
})
