import { mockWeaknesses } from '~/server/utils/mockData'

export default defineEventHandler(async (event) => {
    const query = getQuery(event)
    const studentId = query.studentId
    const severity = query.severity

    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 300))

    let weaknesses = mockWeaknesses

    // Filter by student if specified
    if (studentId) {
        weaknesses = weaknesses.filter(w => w.studentId === studentId)
    }

    // Filter by severity if specified
    if (severity) {
        weaknesses = weaknesses.filter(w => w.severity === severity)
    }

    // Sort by severity (critical first)
    const severityOrder = { critical: 0, moderate: 1, low: 2 }
    weaknesses.sort((a, b) => severityOrder[a.severity] - severityOrder[b.severity])

    return {
        weaknesses,
        total: weaknesses.length,
        bySeverity: {
            critical: mockWeaknesses.filter(w => w.severity === 'critical').length,
            moderate: mockWeaknesses.filter(w => w.severity === 'moderate').length,
            low: mockWeaknesses.filter(w => w.severity === 'low').length,
        },
    }
})
