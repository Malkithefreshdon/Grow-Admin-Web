/**
 * Workspaces List API
 * Returns all workspaces for the current user
 */

import { mockWorkspaces, simulateDelay } from '~/server/utils/mockData'

export default defineEventHandler(async (event) => {
    await simulateDelay(300)

    try {
        // In production, filter by user ID from auth token
        // For mock, return all workspaces
        const workspaces = mockWorkspaces.map(ws => ({
            ...ws,
        }))

        return {
            success: true,
            workspaces,
            total: workspaces.length,
        }
    } catch (error: any) {
        throw createError({
            statusCode: 500,
            statusMessage: 'Erreur lors du chargement des espaces',
        })
    }
})
