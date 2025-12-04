/**
 * Weaknesses Analytics API
 * Returns weakness reports with filtering
 */

import { getFilteredWeaknesses, simulateDelay } from '~/server/utils/mockData'

export default defineEventHandler(async (event) => {
    await simulateDelay(300)

    try {
        const query = getQuery(event)
        const studentId = query.studentId as string | undefined
        const severity = query.severity as string | undefined

        // Validate severity if provided
        if (severity && !['critical', 'moderate', 'low'].includes(severity)) {
            throw createError({
                statusCode: 400,
                statusMessage: 'Sévérité invalide',
            })
        }

        const weaknesses = getFilteredWeaknesses(studentId, severity)

        // Calculate stats by severity
        const allWeaknesses = getFilteredWeaknesses(studentId) // Without severity filter
        const bySeverity = {
            critical: allWeaknesses.filter(w => w.severity === 'critical').length,
            moderate: allWeaknesses.filter(w => w.severity === 'moderate').length,
            low: allWeaknesses.filter(w => w.severity === 'low').length,
        }

        return {
            success: true,
            weaknesses,
            total: weaknesses.length,
            bySeverity,
        }
    } catch (error: any) {
        if (error.statusCode) {
            throw error
        }

        throw createError({
            statusCode: 500,
            statusMessage: 'Erreur lors du chargement des lacunes',
        })
    }
})
