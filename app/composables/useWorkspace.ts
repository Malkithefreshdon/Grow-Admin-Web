import type { Workspace, Student } from '~/types/grow'

const currentWorkspace = ref<Workspace | null>(null)
const workspaces = ref<Workspace[]>([])
const students = ref<Student[]>([])
const loading = ref(false)

export function useWorkspace() {

    const fetchWorkspaces = async () => {
        loading.value = true
        try {
            const response = await $fetch('/api/workspaces')
            workspaces.value = response.workspaces
            return response.workspaces
        } catch (error) {
            console.error('Failed to fetch workspaces:', error)
            return []
        } finally {
            loading.value = false
        }
    }

    const selectWorkspace = async (workspaceId: string) => {
        loading.value = true
        try {
            const response = await $fetch(`/api/workspaces/${workspaceId}`)
            currentWorkspace.value = response.workspace
            students.value = response.students

            // Store selection
            if (import.meta.client) {
                localStorage.setItem('grow-workspace', workspaceId)
            }

            return { workspace: response.workspace, students: response.students }
        } catch (error) {
            console.error('Failed to select workspace:', error)
            return null
        } finally {
            loading.value = false
        }
    }

    const createWorkspace = async (data: Partial<Workspace>) => {
        // Simulate workspace creation
        const newWorkspace: Workspace = {
            id: 'ws-' + Date.now(),
            name: data.name || 'Nouveau Workspace',
            type: data.type || 'class',
            description: data.description,
            studentCount: 0,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        }

        workspaces.value.push(newWorkspace)
        return newWorkspace
    }

    // Restore last selected workspace
    const restoreWorkspace = async () => {
        if (import.meta.client) {
            const storedId = localStorage.getItem('grow-workspace')
            if (storedId && !currentWorkspace.value) {
                await selectWorkspace(storedId)
            }
        }
    }

    return {
        currentWorkspace: computed(() => currentWorkspace.value),
        workspaces: computed(() => workspaces.value),
        students: computed(() => students.value),
        loading: computed(() => loading.value),
        fetchWorkspaces,
        selectWorkspace,
        createWorkspace,
        restoreWorkspace,
    }
}
