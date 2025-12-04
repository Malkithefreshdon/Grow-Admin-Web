/**
 * Competency Tree Analytics API
 * Returns competency tree with progress data
 */

import { mockCompetencyTree, simulateDelay } from '~/server/utils/mockData'

export default defineEventHandler(async (event) => {
    await simulateDelay(350)

    try {
        const query = getQuery(event)
        const studentId = query.studentId as string | undefined

        // Deep clone the tree to avoid mutation
        const tree = JSON.parse(JSON.stringify(mockCompetencyTree))

        // If student ID provided, simulate individual progress variation
        if (studentId) {
            // Apply random variation to simulate individual student data
            const applyVariation = (node: any, variance: number) => {
                const delta = Math.floor(Math.random() * variance * 2) - variance
                node.progress = Math.max(0, Math.min(100, node.progress + delta))

                // Update status based on new progress
                if (node.progress >= 80) node.status = 'mastered'
                else if (node.progress >= 50) node.status = 'in_progress'
                else if (node.progress > 0) node.status = 'weak'
                else node.status = 'not_started'

                if (node.children) {
                    node.children.forEach((child: any) => applyVariation(child, variance))
                }
            }

            tree.children.forEach((child: any) => applyVariation(child, 15))

            // Recalculate root progress
            if (tree.children.length > 0) {
                tree.progress = Math.round(
                    tree.children.reduce((acc: number, c: any) => acc + c.progress, 0) / tree.children.length
                )
            }
        }

        return {
            success: true,
            tree,
            studentId: studentId || null,
        }
    } catch (error: any) {
        throw createError({
            statusCode: 500,
            statusMessage: 'Erreur lors du chargement de l\'arbre de compétences',
        })
    }
})
