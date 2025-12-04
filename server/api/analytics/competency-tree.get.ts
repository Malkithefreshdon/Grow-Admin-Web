import { mockCompetencyTree } from '~/server/utils/mockData'

export default defineEventHandler(async (event) => {
    const query = getQuery(event)
    const studentId = query.studentId

    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 350))

    // For demo, modify progress slightly per student
    const tree = JSON.parse(JSON.stringify(mockCompetencyTree))

    if (studentId === 'st-2') {
        // Emma - better progress
        tree.progress = 85
        tree.children[0].progress = 90
        tree.children[0].children[2].status = 'in_progress'
        tree.children[0].children[2].progress = 70
    } else if (studentId === 'st-3') {
        // Lucas - struggling
        tree.progress = 45
        tree.children[0].progress = 35
        tree.children[0].children[2].status = 'weak'
        tree.children[0].children[2].progress = 15
    }

    return {
        tree,
        studentId: studentId || null,
    }
})
