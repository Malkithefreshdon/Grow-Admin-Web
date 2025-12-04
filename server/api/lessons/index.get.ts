import { mockLessons } from '~/server/utils/mockData'

export default defineEventHandler(async (event) => {
    const query = getQuery(event)
    const subject = query.subject
    const level = query.level
    const competency = query.competency

    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 250))

    let lessons = mockLessons

    // Apply filters
    if (subject) {
        lessons = lessons.filter(l => l.subject === subject)
    }
    if (level) {
        lessons = lessons.filter(l => l.level === level)
    }
    if (competency) {
        lessons = lessons.filter(l => l.competencies.includes(competency as string))
    }

    return {
        lessons,
        total: lessons.length,
        filters: {
            subjects: [...new Set(mockLessons.map(l => l.subject))],
            levels: [...new Set(mockLessons.map(l => l.level))],
        },
    }
})
