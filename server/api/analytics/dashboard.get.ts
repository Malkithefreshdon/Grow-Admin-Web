/**
 * Dashboard Analytics API
 * Returns dashboard metrics and progression data
 */

import {
    mockDashboardMetrics,
    mockProgressionData,
    simulateDelay
} from '~/server/utils/mockData'

export default defineEventHandler(async (event) => {
    await simulateDelay(350)

    try {
        const query = getQuery(event)
        const period = (query.period as string) || '30d'

        // Validate period
        const validPeriods = ['7d', '30d', '90d', '1y']
        if (!validPeriods.includes(period)) {
            throw createError({
                statusCode: 400,
                statusMessage: 'Période invalide',
            })
        }

        // Adjust metrics based on period (mock)
        const periodMultiplier = period === '7d' ? 0.3 : period === '90d' ? 2.5 : period === '1y' ? 10 : 1

        const metrics = {
            ...mockDashboardMetrics,
            lessonsCompleted: Math.round(mockDashboardMetrics.lessonsCompleted * periodMultiplier),
        }

        // Filter progression data based on period
        let progressionData = [...mockProgressionData]
        if (period === '7d') {
            progressionData = progressionData.slice(-2)
        } else if (period === '90d') {
            // Add more data points for longer periods
            progressionData = [
                { date: '2024-09-15', value: 35 },
                { date: '2024-10-01', value: 42 },
                { date: '2024-10-15', value: 48 },
                ...mockProgressionData
            ]
        }

        return {
            success: true,
            metrics,
            progression: progressionData,
            period,
        }
    } catch (error: any) {
        if (error.statusCode) {
            throw error
        }

        throw createError({
            statusCode: 500,
            statusMessage: 'Erreur lors du chargement des statistiques',
        })
    }
})
