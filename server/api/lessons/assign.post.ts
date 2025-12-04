export default defineEventHandler(async (event) => {
    const body = await readBody(event)

    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 600))

    // Validate required fields
    if (!body.lessonId || !body.studentId) {
        throw createError({
            statusCode: 400,
            message: 'lessonId et studentId sont requis',
        })
    }

    // Simulate successful assignment
    return {
        success: true,
        assignment: {
            id: 'assign-' + Date.now(),
            lessonId: body.lessonId,
            studentId: body.studentId,
            assignedAt: new Date().toISOString(),
            dueDate: body.dueDate || null,
            status: 'pending',
        },
        message: 'Leçon assignée avec succès',
    }
})
