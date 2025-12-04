import { mockWorkspaces, mockStudents } from '~/server/utils/mockData'

export default defineEventHandler(async (event) => {
    const id = getRouterParam(event, 'id')

    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 300))

    const workspace = mockWorkspaces.find(ws => ws.id === id)

    if (!workspace) {
        throw createError({
            statusCode: 404,
            message: 'Workspace non trouvé',
        })
    }

    // Filter students based on workspace type
    // For demo, return different subsets based on workspace
    let students = mockStudents
    if (id === 'ws-2') {
        // Soutien Léo - only one student
        students = mockStudents.filter(s => s.id === 'st-1')
    }

    return {
        workspace,
        students,
        total: students.length,
    }
})
