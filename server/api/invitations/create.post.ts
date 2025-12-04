/**
 * Invitations Create API
 * Creates student invitations (Handshake)
 */

import { mockWorkspaces, simulateDelay } from '~/server/utils/mockData'

interface InvitationRequest {
    studentEmail: string
    studentName?: string
    workspaceId: string
    type: 'public' | 'school'
}

export default defineEventHandler(async (event) => {
    await simulateDelay(400)

    try {
        const body = await readBody<InvitationRequest>(event)

        // Validation
        if (!body.studentEmail) {
            throw createError({
                statusCode: 400,
                statusMessage: 'Email de l\'élève requis',
            })
        }

        // Email format validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
        if (!emailRegex.test(body.studentEmail)) {
            throw createError({
                statusCode: 400,
                statusMessage: 'Format d\'email invalide',
            })
        }

        if (!body.workspaceId) {
            throw createError({
                statusCode: 400,
                statusMessage: 'Espace de destination requis',
            })
        }

        // Verify workspace exists
        const workspace = mockWorkspaces.find(w => w.id === body.workspaceId)
        if (!workspace) {
            throw createError({
                statusCode: 404,
                statusMessage: 'Espace introuvable',
            })
        }

        // Create invitation (mock)
        const invitation = {
            id: `inv-${Date.now()}`,
            workspaceId: body.workspaceId,
            studentEmail: body.studentEmail,
            studentName: body.studentName || null,
            type: body.type || 'public',
            status: body.type === 'school' ? 'accepted' : 'pending',
            sentAt: new Date().toISOString(),
            expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days
        }

        // Different messages based on type
        const message = body.type === 'school'
            ? 'Élève ajouté automatiquement via la licence établissement'
            : 'Invitation envoyée par email'

        return {
            success: true,
            message,
            invitation,
        }
    } catch (error: any) {
        if (error.statusCode) {
            throw error
        }

        throw createError({
            statusCode: 500,
            statusMessage: 'Erreur lors de l\'envoi de l\'invitation',
        })
    }
})
