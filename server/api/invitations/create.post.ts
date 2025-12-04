export default defineEventHandler(async (event) => {
    const body = await readBody(event)

    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 400))

    // Validate required fields
    if (!body.studentEmail || !body.workspaceId) {
        throw createError({
            statusCode: 400,
            message: 'Email de l\'élève et workspaceId requis',
        })
    }

    // Simulate invitation creation
    const isSchoolInvite = body.type === 'school'

    return {
        success: true,
        invitation: {
            id: 'inv-' + Date.now(),
            studentEmail: body.studentEmail,
            studentName: body.studentName || null,
            workspaceId: body.workspaceId,
            type: body.type || 'public',
            status: isSchoolInvite ? 'accepted' : 'pending',
            sentAt: new Date().toISOString(),
            expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        },
        message: isSchoolInvite
            ? 'Élève connecté automatiquement via la licence école'
            : 'Invitation envoyée - en attente de validation par l\'élève',
    }
})
