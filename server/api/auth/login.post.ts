import { mockUser } from '~/server/utils/mockData'

export default defineEventHandler(async (event) => {
    const body = await readBody(event)

    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500))

    // Simple mock authentication - accepts any email/password
    if (!body.email || !body.password) {
        throw createError({
            statusCode: 400,
            message: 'Email et mot de passe requis',
        })
    }

    // Simulate Keycloak token response
    return {
        success: true,
        user: {
            ...mockUser,
            email: body.email,
        },
        token: 'mock-jwt-token-' + Date.now(),
        expiresIn: 3600,
    }
})
