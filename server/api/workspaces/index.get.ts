import { mockWorkspaces } from '~/server/utils/mockData'

export default defineEventHandler(async () => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 300))

    return {
        workspaces: mockWorkspaces,
        total: mockWorkspaces.length,
    }
})
