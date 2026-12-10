// SPDX-FileCopyrightText: 2026 André Wiesehoff
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Row } from './types.ts'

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
