/**
 * Lesson Assignment API
 * Assigns a lesson to one or more students
 */

import { mockLessons, simulateDelay } from '~/server/utils/mockData'

interface AssignmentRequest {
    lessonId: string
    studentId: string
    studentIds?: string[] // Support batch assignment
    dueDate?: string
    priority?: 'low' | 'normal' | 'high'
}

export default defineEventHandler(async (event) => {
    await simulateDelay(400)

    try {
        const body = await readBody<AssignmentRequest>(event)

        // Validation
        if (!body.lessonId) {
            throw createError({
                statusCode: 400,
                statusMessage: 'ID de leçon requis',
            })
        }

        if (!body.studentId && (!body.studentIds || body.studentIds.length === 0)) {
            throw createError({
                statusCode: 400,
                statusMessage: 'Au moins un élève requis',
            })
        }

        // Verify lesson exists
        const lesson = mockLessons.find(l => l.id === body.lessonId)
        if (!lesson) {
            throw createError({
                statusCode: 404,
                statusMessage: 'Leçon introuvable',
            })
        }

        // Get all student IDs to assign
        const studentIds = body.studentIds || [body.studentId]

        // Create assignments (mock)
        const assignments = studentIds.map(studentId => ({
            id: `assignment-${Date.now()}-${studentId}`,
            lessonId: body.lessonId,
            studentId,
            assignedBy: 'current-user', // Would come from auth
            assignedAt: new Date().toISOString(),
            dueDate: body.dueDate || null,
            priority: body.priority || 'normal',
            progress: 0,
        }))

        return {
            success: true,
            message: `Leçon assignée à ${studentIds.length} élève${studentIds.length > 1 ? 's' : ''}`,
            assignments,
        }
    } catch (error: any) {
        if (error.statusCode) {
            throw error
        }

        throw createError({
            statusCode: 500,
            statusMessage: 'Erreur lors de l\'assignation',
        })
    }
})
