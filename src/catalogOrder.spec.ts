// SPDX-FileCopyrightText: 2026 André Wiesehoff
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Category, FieldError, Row } from './types.ts'

import { describe, expect, it } from 'vitest'
import {
	canMoveCategory,
	canMoveLink,
	lastIndexFor,
	linkIndicesFor,
	linksInGroupOrder,
	moveCategory,
	moveLink,
	swapCategoryErrors,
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
 * @param id Category id, also used as title
 */
function category(id: string): Category {
	return { id, title: id }
}

/**
 * @param items Links or categories
 */
function ids(items: readonly { id: string }[]): string[] {
	return items.map((item) => item.id)
}

const categories = [category('tools'), category('people'), category('help')]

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

describe('canMoveCategory and moveCategory', () => {
	it('does not move the first category up', () => {
		expect(canMoveCategory(categories, 0, -1)).toBe(false)
		expect(ids(moveCategory(categories, 0, -1))).toEqual(['tools', 'people', 'help'])
	})

	it('does not move the last category down', () => {
		expect(canMoveCategory(categories, 2, 1)).toBe(false)
		expect(ids(moveCategory(categories, 2, 1))).toEqual(['tools', 'people', 'help'])
	})

	it('moves a middle category in both directions', () => {
		expect(canMoveCategory(categories, 1, -1)).toBe(true)
		expect(canMoveCategory(categories, 1, 1)).toBe(true)
		expect(ids(moveCategory(categories, 1, -1))).toEqual(['people', 'tools', 'help'])
		expect(ids(moveCategory(categories, 1, 1))).toEqual(['tools', 'help', 'people'])
	})

	it('moves the first category down and the last one up', () => {
		expect(ids(moveCategory(categories, 0, 1))).toEqual(['people', 'tools', 'help'])
		expect(ids(moveCategory(categories, 2, -1))).toEqual(['tools', 'help', 'people'])
	})

	it('does not move an index outside the list', () => {
		expect(canMoveCategory(categories, -1, 1)).toBe(false)
		expect(canMoveCategory(categories, 3, -1)).toBe(false)
		expect(canMoveCategory([], 0, 1)).toBe(false)
	})

	it('leaves the input list and the links as they were', () => {
		const linksBefore = links.map((row) => ({ ...row }))
		const moved = moveCategory(categories, 1, -1)

		expect(ids(categories)).toEqual(['tools', 'people', 'help'])
		expect(links).toEqual(linksBefore)
		expect(ids(linksInGroupOrder(links, moved))).toEqual(['intranet', 'mail', 'hr', 'payroll', 'wiki', 'jira', 'git'])
	})
})

describe('linksInGroupOrder', () => {
	it('puts Default first, then each category in list order, and keeps the order within a group', () => {
		expect(ids(linksInGroupOrder(links, categories))).toEqual(['intranet', 'mail', 'wiki', 'jira', 'git', 'hr', 'payroll'])
	})

	it('puts links with an unknown categoryId last and keeps their order', () => {
		const mixed = [
			link('orphan-a', 'gone'),
			link('hr', 'people'),
			link('orphan-b', 'lost'),
			link('intranet'),
			link('wiki', 'tools'),
		]

		expect(ids(linksInGroupOrder(mixed, categories))).toEqual(['intranet', 'wiki', 'hr', 'orphan-a', 'orphan-b'])
	})

	it('keeps the order without categories and returns a new list', () => {
		const flat = [link('b'), link('a'), link('c')]
		const ordered = linksInGroupOrder(flat, [])

		expect(ids(ordered)).toEqual(['b', 'a', 'c'])
		expect(ordered).not.toBe(flat)
	})

	it('keeps the rows themselves', () => {
		const ordered = linksInGroupOrder(links, categories)

		expect(ordered[0]).toBe(links[1])
		expect(ordered).toHaveLength(links.length)
	})
})

describe('swapCategoryErrors', () => {
	const errors: FieldError[] = [
		{ index: 0, field: 'category', message: 'Enter a category name.' },
		{ index: 2, field: 'category', message: 'Enter a category name.' },
		{ index: 0, field: 'title', message: 'Enter a title.' },
		{ index: 1, field: 'href', message: 'Enter an https URL.' },
	]

	it('moves a category error with its category in both directions', () => {
		expect(swapCategoryErrors(errors, 0, 1)[0]).toEqual({ index: 1, field: 'category', message: 'Enter a category name.' })
		expect(swapCategoryErrors(errors, 2, 1)[1]).toEqual({ index: 1, field: 'category', message: 'Enter a category name.' })
	})

	it('moves the error of the other category to the place that was left', () => {
		const swapped = swapCategoryErrors(errors, 1, 2)

		expect(swapped[1]).toEqual({ index: 1, field: 'category', message: 'Enter a category name.' })
		expect(swapped[0]).toBe(errors[0])
	})

	it('keeps the errors of other categories and all link errors', () => {
		const swapped = swapCategoryErrors(errors, 0, 1)

		expect(swapped[1]).toBe(errors[1])
		expect(swapped[2]).toBe(errors[2])
		expect(swapped[3]).toBe(errors[3])
	})

	it('changes nothing when the category stays at the edge', () => {
		expect(canMoveCategory(categories, 0, -1)).toBe(false)
		expect(swapCategoryErrors(errors, 0, 0)).toEqual(errors)
	})

	it('leaves the input list as it was and returns a new one', () => {
		const before = errors.map((error) => ({ ...error }))
		const swapped = swapCategoryErrors(errors, 0, 1)

		expect(errors).toEqual(before)
		expect(swapped).not.toBe(errors)
	})
})
