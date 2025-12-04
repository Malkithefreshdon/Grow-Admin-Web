/**
 * Workspace Detail API
 * Returns a specific workspace with its students
 */

import {
    getWorkspaceById,
    getStudentsForWorkspace,
    simulateDelay
} from '~/server/utils/mockData'

export default defineEventHandler(async (event) => {
    await simulateDelay(300)

    try {
        const id = getRouterParam(event, 'id')

        if (!id) {
            throw createError({
                statusCode: 400,
                statusMessage: 'ID de workspace requis',
            })
        }

        const workspace = getWorkspaceById(id)

        if (!workspace) {
            throw createError({
                statusCode: 404,
                statusMessage: 'Espace introuvable',
            })
        }

        const students = getStudentsForWorkspace(id)

        return {
            success: true,
            workspace,
            students: students.map(student => ({
                ...student,
                // Ensure consistent data format
                lastActivity: student.lastActivity || null,
            })),
        }
    } catch (error: any) {
        if (error.statusCode) {
            throw error
        }

        throw createError({
            statusCode: 500,
            statusMessage: 'Erreur lors du chargement de l\'espace',
        })
    }
})
