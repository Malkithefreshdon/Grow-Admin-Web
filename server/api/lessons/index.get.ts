/**
 * Lessons List API
 * Returns available lessons with optional filtering
 */

import { mockLessons, getFilteredLessons, simulateDelay } from '~/server/utils/mockData'

export default defineEventHandler(async (event) => {
    await simulateDelay(300)

    try {
        const query = getQuery(event)
        const competency = query.competency as string | undefined
        const subject = query.subject as string | undefined
        const level = query.level as string | undefined

        let lessons = competency ? getFilteredLessons(competency) : [...mockLessons]

        // Additional filters
        if (subject) {
            lessons = lessons.filter(l => l.subject === subject)
        }

        if (level) {
            lessons = lessons.filter(l => l.level === level)
        }

        return {
            success: true,
            lessons,
            total: lessons.length,
        }
    } catch (error: any) {
        throw createError({
            statusCode: 500,
            statusMessage: 'Erreur lors du chargement des leçons',
        })
    }
})
