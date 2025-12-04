/**
 * Auth Logout API
 * Invalidates the current session
 */

import { simulateDelay } from '~/server/utils/mockData'

export default defineEventHandler(async (event) => {
    await simulateDelay(200)

    // In production, this would:
    // 1. Invalidate the token in Keycloak
    // 2. Clear any server-side session data
    // 3. Log the logout event

    return {
        success: true,
        message: 'Déconnexion réussie',
    }
})
