// SPDX-FileCopyrightText: 2026 André Wiesehoff
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Category, FieldError, Row } from './types.ts'

/** -1 moves up, 1 moves down */
export type Direction = -1 | 1

/**
 * Flat-array indices of the links in one group, in list order.
 *
 * @param links Flat link list
 * @param categoryId Category id or null for Default
 */
export function linkIndicesFor(links: readonly Row[], categoryId: string | null): number[] {
	const indices: number[] = []
	links.forEach((row, index) => {
		if (row.categoryId === categoryId) {
			indices.push(index)
		}
	})
	return indices
}

/**
 * Flat-array index of the last link in one group, or -1 when the group has no link.
 *
 * @param links Flat link list
 * @param categoryId Category id or null for Default
 */
export function lastIndexFor(links: readonly Row[], categoryId: string | null): number {
	const indices = linkIndicesFor(links, categoryId)
	return indices.length === 0 ? -1 : indices[indices.length - 1]
}

/**
 * Flat-array index of the neighbour in the same group, or -1 at the edge of the group.
 *
 * @param links Flat link list
 * @param index Row index
 * @param direction -1 up, 1 down
 */
function linkNeighbour(links: readonly Row[], index: number, direction: Direction): number {
	const row = links[index]
	if (row === undefined) {
		return -1
	}
	const indices = linkIndicesFor(links, row.categoryId)
	return indices[indices.indexOf(index) + direction] ?? -1
}

/**
 * A link moves only within its own group.
 *
 * @param links Flat link list
 * @param index Row index
 * @param direction -1 up, 1 down
 */
export function canMoveLink(links: readonly Row[], index: number, direction: Direction): boolean {
	return linkNeighbour(links, index, direction) !== -1
}

/**
 * Swap a link with its neighbour in the same group. Links of other groups in between keep their place.
 *
 * @param links Flat link list
 * @param index Row index
 * @param direction -1 up, 1 down
 * @return A new list. It has the same order when the link cannot move.
 */
export function moveLink(links: readonly Row[], index: number, direction: Direction): Row[] {
	return swapped(links, index, linkNeighbour(links, index, direction))
}

/**
 * @param categories Category list
 * @param index Category index
 * @param direction -1 up, 1 down
 */
export function canMoveCategory(categories: readonly Category[], index: number, direction: Direction): boolean {
	const target = index + direction
	return index >= 0 && index < categories.length && target >= 0 && target < categories.length
}

/**
 * Swap a category with its neighbour. Links keep their categoryId, so they move with their category.
 *
 * @param categories Category list
 * @param index Category index
 * @param direction -1 up, 1 down
 * @return A new list. It has the same order when the category cannot move.
 */
export function moveCategory(categories: readonly Category[], index: number, direction: Direction): Category[] {
	if (!canMoveCategory(categories, index, direction)) {
		return [...categories]
	}
	return swapped(categories, index, index + direction)
}

/**
 * Category errors follow two categories that swap places. Other errors keep their index.
 *
 * @param errors Field errors, category errors have field `category`
 * @param first Category index
 * @param second Category index
 * @return A new list
 */
export function swapCategoryErrors(errors: readonly FieldError[], first: number, second: number): FieldError[] {
	return errors.map((error) => {
		if (error.field !== 'category') {
			return error
		}
		if (error.index === first) {
			return { ...error, index: second }
		}
		if (error.index === second) {
			return { ...error, index: first }
		}
		return error
	})
}

/**
 * Links in the order the groups are shown: Default first, then each category in list order.
 * A group keeps the order of its links. A link with an unknown categoryId goes to the end.
 *
 * @param links Flat link list
 * @param categories Category list
 * @return A new list
 */
export function linksInGroupOrder(links: readonly Row[], categories: readonly Category[]): Row[] {
	const rank = new Map<string, number>()
	categories.forEach((category, index) => {
		if (!rank.has(category.id)) {
			rank.set(category.id, index + 1)
		}
	})
	const unknown = categories.length + 1
	return links
		.map((row, index) => ({
			row,
			index,
			rank: row.categoryId === null ? 0 : (rank.get(row.categoryId) ?? unknown),
		}))
		.sort((left, right) => left.rank - right.rank || left.index - right.index)
		.map(({ row }) => row)
}

/**
 * @param items Source list
 * @param from First index
 * @param to Second index, -1 leaves the order as it is
 */
function swapped<T>(items: readonly T[], from: number, to: number): T[] {
	const copy = [...items]
	if (to === -1 || from === to) {
		return copy
	}
	const first = copy[from]
	const second = copy[to]
	if (first === undefined || second === undefined) {
		return copy
	}
	copy[from] = second
	copy[to] = first
	return copy
}
