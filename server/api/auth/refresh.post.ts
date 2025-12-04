/**
 * Auth Refresh API
 * Refreshes the authentication token
 */

import { simulateDelay, mockUser } from '~/server/utils/mockData'

interface RefreshRequest {
    refreshToken: string
}

export default defineEventHandler(async (event) => {
    await simulateDelay(300)

    try {
        const body = await readBody<RefreshRequest>(event)

        if (!body.refreshToken) {
            throw createError({
                statusCode: 400,
                statusMessage: 'Refresh token requis',
            })
        }

        // In production, validate and exchange refresh token with Keycloak
        // For mock, just return a new token
        const newToken = `mock_token_${Date.now()}_${Math.random().toString(36).substring(7)}`

        return {
            success: true,
            token: newToken,
            expiresIn: 3600,
        }
    } catch (error: any) {
        if (error.statusCode) {
            throw error
        }

        throw createError({
            statusCode: 401,
            statusMessage: 'Token de rafraîchissement invalide',
        })
    }
})
