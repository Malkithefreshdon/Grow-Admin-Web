/**
 * Workspace Composable
 * Manages workspace state and operations
 */

import type { Workspace, Student } from '~/types/grow'

const WORKSPACE_STORAGE_KEY = 'grow_current_workspace'

export const useWorkspace = () => {
    // State
    const workspaces = useState<Workspace[]>('workspaces', () => [])
    const currentWorkspace = useState<Workspace | null>('current_workspace', () => null)
    const students = useState<Student[]>('workspace_students', () => [])
    const loading = useState<boolean>('workspace_loading', () => false)
    const error = useState<string | null>('workspace_error', () => null)

    const { getAuthHeader } = useAuth()

    /**
     * Fetch all workspaces for current user
     */
    const fetchWorkspaces = async (): Promise<void> => {
        loading.value = true
        error.value = null

        try {
            const response = await $fetch('/api/workspaces', {
                headers: getAuthHeader(),
            })

            workspaces.value = response.workspaces || []

            // Restore previously selected workspace
            restoreWorkspace()
        } catch (e: any) {
            error.value = e.message || 'Erreur lors du chargement des espaces'
            console.error('Failed to fetch workspaces:', e)
        } finally {
            loading.value = false
        }
    }

    /**
     * Select a workspace and load its students
     */
    const selectWorkspace = async (workspaceId: string): Promise<void> => {
        const workspace = workspaces.value.find(w => w.id === workspaceId)

        if (!workspace) {
            error.value = 'Espace introuvable'
            return
        }

        currentWorkspace.value = workspace
        persistWorkspaceSelection(workspaceId)

        // Load students for this workspace
        await fetchStudents(workspaceId)
    }

    /**
     * Fetch students for a workspace
     */
    const fetchStudents = async (workspaceId: string): Promise<void> => {
        loading.value = true

        try {
            const response = await $fetch(`/api/workspaces/${workspaceId}`, {
                headers: getAuthHeader(),
            })

            students.value = response.students || []
        } catch (e: any) {
            error.value = e.message || 'Erreur lors du chargement des élèves'
            console.error('Failed to fetch students:', e)
        } finally {
            loading.value = false
        }
    }

    /**
     * Create a new workspace
     */
    const createWorkspace = async (data: {
        name: string
        type: 'class' | 'tutoring' | 'family'
        description?: string
    }): Promise<Workspace | null> => {
        loading.value = true
        error.value = null

        try {
            // Validate input
            if (!data.name || data.name.trim().length < 2) {
                throw new Error('Le nom doit contenir au moins 2 caractères')
            }

            const response = await $fetch('/api/workspaces', {
                method: 'POST',
                headers: getAuthHeader(),
                body: data,
            })

            if (response.workspace) {
                workspaces.value = [...workspaces.value, response.workspace]
                return response.workspace
            }

            throw new Error(response.message || 'Échec de la création')
        } catch (e: any) {
            error.value = e.message || 'Erreur lors de la création'
            return null
        } finally {
            loading.value = false
        }
    }

    /**
     * Update workspace details
     */
    const updateWorkspace = async (
        workspaceId: string,
        data: Partial<Workspace>
    ): Promise<boolean> => {
        loading.value = true
        error.value = null

        try {
            const response = await $fetch(`/api/workspaces/${workspaceId}`, {
                method: 'PATCH',
                headers: getAuthHeader(),
                body: data,
            })

            if (response.success && response.workspace) {
                // Update in list
                const index = workspaces.value.findIndex(w => w.id === workspaceId)
                if (index !== -1) {
                    workspaces.value[index] = response.workspace
                }

                // Update current if same
                if (currentWorkspace.value?.id === workspaceId) {
                    currentWorkspace.value = response.workspace
                }

                return true
            }

            return false
        } catch (e: any) {
            error.value = e.message || 'Erreur lors de la mise à jour'
            return false
        } finally {
            loading.value = false
        }
    }

    /**
     * Persist workspace selection
     */
    const persistWorkspaceSelection = (workspaceId: string): void => {
        if (import.meta.client) {
            try {
                localStorage.setItem(WORKSPACE_STORAGE_KEY, workspaceId)
            } catch (e) {
                console.error('Failed to persist workspace selection:', e)
            }
        }
    }

    /**
     * Restore workspace selection from storage
     */
    const restoreWorkspace = (): void => {
        if (import.meta.client && workspaces.value.length > 0) {
            try {
                const storedId = localStorage.getItem(WORKSPACE_STORAGE_KEY)

                if (storedId) {
                    const workspace = workspaces.value.find(w => w.id === storedId)
                    if (workspace) {
                        currentWorkspace.value = workspace
                        return
                    }
                }

                // Default to first workspace
                if (!currentWorkspace.value && workspaces.value.length > 0) {
                    currentWorkspace.value = workspaces.value[0]
                    persistWorkspaceSelection(workspaces.value[0].id)
                }
            } catch (e) {
                console.error('Failed to restore workspace:', e)
            }
        }
    }

    /**
     * Get a student by ID from current workspace
     */
    const getStudent = (studentId: string): Student | undefined => {
        return students.value.find(s => s.id === studentId)
    }

    /**
     * Clear workspace selection
     */
    const clearWorkspace = (): void => {
        currentWorkspace.value = null
        students.value = []

        if (import.meta.client) {
            try {
                localStorage.removeItem(WORKSPACE_STORAGE_KEY)
            } catch (e) {
                console.error('Failed to clear workspace storage:', e)
            }
        }
    }

    return {
        // State
        workspaces: readonly(workspaces),
        currentWorkspace: readonly(currentWorkspace),
        students: readonly(students),
        loading: readonly(loading),
        error: readonly(error),

        // Methods
        fetchWorkspaces,
        selectWorkspace,
        fetchStudents,
        createWorkspace,
        updateWorkspace,
        restoreWorkspace,
        getStudent,
        clearWorkspace,
    }
}
