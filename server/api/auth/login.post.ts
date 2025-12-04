/**
 * Auth Login API
 * Simulates Keycloak authentication
 */

import { mockUsers, simulateDelay } from '~/server/utils/mockData'

interface LoginRequest {
    email: string
    password: string
}

export default defineEventHandler(async (event) => {
    // Simulate network delay
    await simulateDelay(500)

    try {
        const body = await readBody<LoginRequest>(event)

        // Input validation
        if (!body.email || !body.password) {
            throw createError({
                statusCode: 400,
                statusMessage: 'Email et mot de passe requis',
            })
        }

        // Email format validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
        if (!emailRegex.test(body.email)) {
            throw createError({
                statusCode: 400,
                statusMessage: 'Format d\'email invalide',
            })
        }

        // In mock mode, accept any credentials and return demo user
        // In production, this would validate against Keycloak
        const user = Object.values(mockUsers).find(u => u.email === body.email) || mockUsers['user-1']

        // Generate mock tokens (in production, these come from Keycloak)
        const token = `mock_token_${Date.now()}_${Math.random().toString(36).substring(7)}`
        const refreshToken = `mock_refresh_${Date.now()}_${Math.random().toString(36).substring(7)}`

        return {
            success: true,
            user: {
                ...user,
                // Update last login
                lastLogin: new Date().toISOString(),
            },
            token,
            refreshToken,
            expiresIn: 3600, // 1 hour
        }
    } catch (error: any) {
        if (error.statusCode) {
            throw error
        }

        throw createError({
            statusCode: 500,
            statusMessage: 'Erreur lors de la connexion',
        })
    }
})
