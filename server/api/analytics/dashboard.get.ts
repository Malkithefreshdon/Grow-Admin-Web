import { mockDashboardMetrics, mockProgressionData } from '~/server/utils/mockData'

export default defineEventHandler(async (event) => {
    const query = getQuery(event)
    const period = query.period || '30d'

    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 400))

    // Return different data based on period (simulated)
    let progression = mockProgressionData
    if (period === '7d') {
        progression = mockProgressionData.slice(-2)
    } else if (period === '90d') {
        // Extend with more historical data for 90d view
        progression = [
            { date: '2024-09-01', value: 25, label: 'Sep 1' },
            { date: '2024-09-15', value: 30, label: 'Sep 15' },
            { date: '2024-10-01', value: 35, label: 'Oct 1' },
            { date: '2024-10-15', value: 40, label: 'Oct 15' },
            ...mockProgressionData,
        ]
    }

    return {
        metrics: mockDashboardMetrics,
        progression,
        period,
    }
})
