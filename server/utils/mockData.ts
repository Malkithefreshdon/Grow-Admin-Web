/**
 * Mock Data for Grow Learning Dashboard
 * Comprehensive data for testing all features
 */

// ============================================
// TYPE DEFINITIONS (inline to avoid import issues)
// ============================================

type UserRole = 'professor' | 'parent' | 'tutor' | 'admin'
type WorkspaceType = 'class' | 'tutoring' | 'family'
type StudentStatus = 'active' | 'inactive' | 'pending'
type ConnectionType = 'public' | 'school'
type CompetencyStatus = 'mastered' | 'in_progress' | 'weak' | 'not_started'
type WeaknessSeverity = 'critical' | 'moderate' | 'low'

interface User {
    id: string
    email: string
    name: string
    avatar?: string
    role: UserRole
    createdAt: string
    lastLogin?: string
}

interface Workspace {
    id: string
    name: string
    description?: string
    type: WorkspaceType
    ownerId: string
    studentCount: number
    createdAt: string
    updatedAt: string
}

interface Student {
    id: string
    userId: string
    name: string
    email: string
    avatar?: string
    grade: string
    status: StudentStatus
    connectionType: ConnectionType
    progress: number
    lastActivity?: string
    workspaceId: string
    joinedAt: string
}

interface CompetencyNode {
    id: string
    name: string
    description?: string
    status?: CompetencyStatus
    progress: number
    children?: CompetencyNode[]
}

interface CompetencyTree {
    id: string
    name: string
    description: string
    progress: number
    children: CompetencyNode[]
}

interface Weakness {
    id: string
    competencyId: string
    competencyName: string
    studentId: string
    studentName: string
    severity: WeaknessSeverity
    description: string
    detectedAt: string
    recommendedLessons: string[]
}

interface Lesson {
    id: string
    title: string
    description: string
    subject: string
    level: string
    competencyIds: string[]
    duration: number
    createdAt: string
    updatedAt: string
}

interface DashboardMetrics {
    activeStudents: number
    averageProgress: number
    lessonsCompleted: number
    weaknessesDetected: number
    trends: {
        students: number
        progress: number
        lessons: number
        weaknesses: number
    }
}

interface ProgressionData {
    date: string
    value: number
}

// ============================================
// USER DATA
// ============================================

export const mockUsers: Record<string, User> = {
    'user-1': {
        id: 'user-1',
        email: 'prof.dupont@education.fr',
        name: 'Marie Dupont',
        avatar: '/avatars/avatartion.png',
        role: 'professor',
        createdAt: '2024-01-15T10:00:00Z',
        lastLogin: '2024-12-04T08:30:00Z',
    },
    'user-2': {
        id: 'user-2',
        email: 'parent.martin@email.fr',
        name: 'Jean Martin',
        role: 'parent',
        createdAt: '2024-03-20T14:00:00Z',
        lastLogin: '2024-12-03T19:45:00Z',
    },
    'user-3': {
        id: 'user-3',
        email: 'tuteur.leroy@tutoring.fr',
        name: 'Sophie Leroy',
        role: 'tutor',
        createdAt: '2024-02-10T09:00:00Z',
        lastLogin: '2024-12-04T10:15:00Z',
    },
}

export const mockUser = mockUsers['user-1']

// ============================================
// WORKSPACES
// ============================================

export const mockWorkspaces: Workspace[] = [
    {
        id: 'ws-1',
        name: 'Classe de 2nde B',
        description: 'Lycée Victor Hugo - Année 2024-2025',
        type: 'class',
        ownerId: 'user-1',
        studentCount: 28,
        createdAt: '2024-09-01T08:00:00Z',
        updatedAt: '2024-12-01T14:30:00Z',
    },
    {
        id: 'ws-2',
        name: 'Groupe Tutorat Maths',
        description: 'Accompagnement personnalisé - Niveau Seconde',
        type: 'tutoring',
        ownerId: 'user-1',
        studentCount: 5,
        createdAt: '2024-10-15T10:00:00Z',
        updatedAt: '2024-11-28T16:45:00Z',
    },
    {
        id: 'ws-3',
        name: 'Famille Martin',
        description: 'Suivi des enfants Martin',
        type: 'family',
        ownerId: 'user-2',
        studentCount: 2,
        createdAt: '2024-09-10T15:00:00Z',
        updatedAt: '2024-11-30T18:20:00Z',
    },
]

// ============================================
// STUDENTS
// ============================================

export const mockStudents: Record<string, Student[]> = {
    'ws-1': [
        {
            id: 'student-1',
            userId: 'u-s1',
            name: 'Lucas Bernard',
            email: 'lucas.b@student.fr',
            grade: '2nde B',
            status: 'active',
            connectionType: 'school',
            progress: 72,
            lastActivity: '2024-12-04T09:15:00Z',
            workspaceId: 'ws-1',
            joinedAt: '2024-09-01T08:00:00Z',
        },
        {
            id: 'student-2',
            userId: 'u-s2',
            name: 'Emma Petit',
            email: 'emma.p@student.fr',
            grade: '2nde B',
            status: 'active',
            connectionType: 'school',
            progress: 85,
            lastActivity: '2024-12-04T10:30:00Z',
            workspaceId: 'ws-1',
            joinedAt: '2024-09-01T08:00:00Z',
        },
        {
            id: 'student-3',
            userId: 'u-s3',
            name: 'Thomas Roux',
            email: 'thomas.r@student.fr',
            grade: '2nde B',
            status: 'active',
            connectionType: 'school',
            progress: 58,
            lastActivity: '2024-12-03T16:45:00Z',
            workspaceId: 'ws-1',
            joinedAt: '2024-09-01T08:00:00Z',
        },
        {
            id: 'student-4',
            userId: 'u-s4',
            name: 'Léa Moreau',
            email: 'lea.m@student.fr',
            grade: '2nde B',
            status: 'inactive',
            connectionType: 'school',
            progress: 45,
            lastActivity: '2024-11-28T14:20:00Z',
            workspaceId: 'ws-1',
            joinedAt: '2024-09-01T08:00:00Z',
        },
        {
            id: 'student-5',
            userId: 'u-s5',
            name: 'Hugo Dubois',
            email: 'hugo.d@student.fr',
            grade: '2nde B',
            status: 'pending',
            connectionType: 'public',
            progress: 0,
            workspaceId: 'ws-1',
            joinedAt: '2024-12-02T09:00:00Z',
        },
    ],
    'ws-2': [
        {
            id: 'student-6',
            userId: 'u-s6',
            name: 'Chloé Simon',
            email: 'chloe.s@student.fr',
            grade: '2nde',
            status: 'active',
            connectionType: 'public',
            progress: 62,
            lastActivity: '2024-12-04T11:00:00Z',
            workspaceId: 'ws-2',
            joinedAt: '2024-10-16T10:00:00Z',
        },
        {
            id: 'student-7',
            userId: 'u-s7',
            name: 'Nathan Laurent',
            email: 'nathan.l@student.fr',
            grade: '2nde',
            status: 'active',
            connectionType: 'public',
            progress: 78,
            lastActivity: '2024-12-03T17:30:00Z',
            workspaceId: 'ws-2',
            joinedAt: '2024-10-18T14:00:00Z',
        },
    ],
}

// ============================================
// COMPETENCY TREE
// ============================================

export const mockCompetencyTree: CompetencyTree = {
    id: 'root',
    name: 'Mathématiques 2nde',
    description: 'Programme officiel de mathématiques niveau Seconde',
    progress: 65,
    children: [
        {
            id: 'algebra',
            name: 'Algèbre',
            description: 'Calcul littéral et équations',
            status: 'in_progress',
            progress: 70,
            children: [
                { id: 'factorisation', name: 'Factorisation', status: 'mastered', progress: 92 },
                { id: 'identites', name: 'Identités remarquables', status: 'mastered', progress: 88 },
                { id: 'equations-1', name: 'Équations du 1er degré', status: 'in_progress', progress: 75 },
                { id: 'inequations', name: 'Inéquations', status: 'weak', progress: 35 },
            ],
        },
        {
            id: 'geometry',
            name: 'Géométrie',
            description: 'Géométrie plane et repérage',
            status: 'in_progress',
            progress: 60,
            children: [
                { id: 'vectors', name: 'Vecteurs', status: 'in_progress', progress: 65 },
                { id: 'reperage', name: 'Repérage dans le plan', status: 'mastered', progress: 82 },
                { id: 'droites', name: 'Équations de droites', status: 'weak', progress: 28 },
            ],
        },
        {
            id: 'functions',
            name: 'Fonctions',
            description: 'Étude de fonctions',
            status: 'in_progress',
            progress: 55,
            children: [
                { id: 'generalites', name: 'Généralités sur les fonctions', status: 'in_progress', progress: 70 },
                { id: 'variations', name: 'Variations et extremums', status: 'in_progress', progress: 55 },
                { id: 'affines', name: 'Fonctions affines', status: 'not_started', progress: 0 },
            ],
        },
        {
            id: 'statistics',
            name: 'Statistiques et Probabilités',
            description: 'Analyse de données et probabilités',
            status: 'in_progress',
            progress: 68,
            children: [
                { id: 'stats-desc', name: 'Statistiques descriptives', status: 'mastered', progress: 90 },
                { id: 'probability', name: 'Probabilités', status: 'in_progress', progress: 60 },
                { id: 'echantillonnage', name: 'Échantillonnage', status: 'not_started', progress: 0 },
            ],
        },
    ],
}

// ============================================
// WEAKNESSES
// ============================================

export const mockWeaknesses: Weakness[] = [
    {
        id: 'w-1',
        competencyId: 'inequations',
        competencyName: 'Inéquations',
        studentId: 'student-1',
        studentName: 'Lucas Bernard',
        severity: 'critical',
        description: 'Difficultés persistantes avec la résolution d\'inéquations et l\'inversion du sens lors de la multiplication par un négatif.',
        detectedAt: '2024-12-01T10:00:00Z',
        recommendedLessons: ['lesson-4', 'lesson-5'],
    },
    {
        id: 'w-2',
        competencyId: 'droites',
        competencyName: 'Équations de droites',
        studentId: 'student-3',
        studentName: 'Thomas Roux',
        severity: 'critical',
        description: 'Confusion entre coefficient directeur et ordonnée à l\'origine. Difficulté à passer de la forme générale à la forme réduite.',
        detectedAt: '2024-11-28T14:30:00Z',
        recommendedLessons: ['lesson-6'],
    },
    {
        id: 'w-3',
        competencyId: 'vectors',
        competencyName: 'Vecteurs',
        studentId: 'student-4',
        studentName: 'Léa Moreau',
        severity: 'moderate',
        description: 'Compréhension partielle des opérations sur les vecteurs. La somme de vecteurs et la multiplication par un scalaire nécessitent un renforcement.',
        detectedAt: '2024-11-25T09:15:00Z',
        recommendedLessons: ['lesson-7'],
    },
    {
        id: 'w-4',
        competencyId: 'variations',
        competencyName: 'Variations et extremums',
        studentId: 'student-1',
        studentName: 'Lucas Bernard',
        severity: 'moderate',
        description: 'Difficultés à interpréter graphiquement les variations d\'une fonction et à identifier les extremums locaux.',
        detectedAt: '2024-11-30T11:00:00Z',
        recommendedLessons: ['lesson-8'],
    },
    {
        id: 'w-5',
        competencyId: 'probability',
        competencyName: 'Probabilités',
        studentId: 'student-6',
        studentName: 'Chloé Simon',
        severity: 'low',
        description: 'Quelques erreurs dans le calcul de probabilités conditionnelles. Les concepts de base sont acquis.',
        detectedAt: '2024-12-02T15:45:00Z',
        recommendedLessons: ['lesson-9'],
    },
]

// ============================================
// LESSONS
// ============================================

export const mockLessons: Lesson[] = [
    {
        id: 'lesson-1',
        title: 'Introduction à la factorisation',
        description: 'Découverte des techniques de factorisation avec des exemples progressifs et des exercices interactifs.',
        subject: 'Mathématiques',
        level: '2nde',
        competencyIds: ['factorisation'],
        duration: 25,
        createdAt: '2024-09-10T08:00:00Z',
        updatedAt: '2024-09-10T08:00:00Z',
    },
    {
        id: 'lesson-2',
        title: 'Les identités remarquables',
        description: 'Maîtrise des trois identités remarquables : (a+b)², (a-b)² et (a+b)(a-b).',
        subject: 'Mathématiques',
        level: '2nde',
        competencyIds: ['identites', 'factorisation'],
        duration: 30,
        createdAt: '2024-09-15T08:00:00Z',
        updatedAt: '2024-09-15T08:00:00Z',
    },
    {
        id: 'lesson-3',
        title: 'Résolution d\'équations du premier degré',
        description: 'Méthode systématique pour résoudre les équations ax + b = c avec applications concrètes.',
        subject: 'Mathématiques',
        level: '2nde',
        competencyIds: ['equations-1'],
        duration: 35,
        createdAt: '2024-09-20T08:00:00Z',
        updatedAt: '2024-09-20T08:00:00Z',
    },
    {
        id: 'lesson-4',
        title: 'Introduction aux inéquations',
        description: 'Comprendre et résoudre les inéquations simples. Focus sur l\'inversion du sens de l\'inégalité.',
        subject: 'Mathématiques',
        level: '2nde',
        competencyIds: ['inequations'],
        duration: 40,
        createdAt: '2024-10-01T08:00:00Z',
        updatedAt: '2024-10-01T08:00:00Z',
    },
    {
        id: 'lesson-5',
        title: 'Inéquations : cas particuliers',
        description: 'Résolution d\'inéquations avec valeurs absolues et inéquations produits.',
        subject: 'Mathématiques',
        level: '2nde',
        competencyIds: ['inequations'],
        duration: 45,
        createdAt: '2024-10-10T08:00:00Z',
        updatedAt: '2024-10-10T08:00:00Z',
    },
    {
        id: 'lesson-6',
        title: 'Équations de droites dans le plan',
        description: 'Formes d\'équations de droites, passage entre formes, et applications géométriques.',
        subject: 'Mathématiques',
        level: '2nde',
        competencyIds: ['droites', 'reperage'],
        duration: 50,
        createdAt: '2024-10-20T08:00:00Z',
        updatedAt: '2024-10-20T08:00:00Z',
    },
    {
        id: 'lesson-7',
        title: 'Opérations sur les vecteurs',
        description: 'Somme de vecteurs, multiplication par un scalaire, et applications.',
        subject: 'Mathématiques',
        level: '2nde',
        competencyIds: ['vectors'],
        duration: 35,
        createdAt: '2024-11-01T08:00:00Z',
        updatedAt: '2024-11-01T08:00:00Z',
    },
    {
        id: 'lesson-8',
        title: 'Étude des variations d\'une fonction',
        description: 'Lecture graphique des variations, tableaux de variations, et extremums.',
        subject: 'Mathématiques',
        level: '2nde',
        competencyIds: ['variations', 'generalites'],
        duration: 40,
        createdAt: '2024-11-10T08:00:00Z',
        updatedAt: '2024-11-10T08:00:00Z',
    },
    {
        id: 'lesson-9',
        title: 'Probabilités conditionnelles',
        description: 'Calcul de probabilités conditionnelles avec arbres et tableaux.',
        subject: 'Mathématiques',
        level: '2nde',
        competencyIds: ['probability'],
        duration: 45,
        createdAt: '2024-11-20T08:00:00Z',
        updatedAt: '2024-11-20T08:00:00Z',
    },
]

// ============================================
// DASHBOARD METRICS
// ============================================

export const mockDashboardMetrics: DashboardMetrics = {
    activeStudents: 24,
    averageProgress: 65,
    lessonsCompleted: 156,
    weaknessesDetected: 8,
    trends: {
        students: 2,
        progress: 5,
        lessons: 12,
        weaknesses: -3,
    },
}

// ============================================
// PROGRESSION DATA
// ============================================

export const mockProgressionData: ProgressionData[] = [
    { date: '2024-11-04', value: 52 },
    { date: '2024-11-11', value: 55 },
    { date: '2024-11-18', value: 58 },
    { date: '2024-11-25', value: 61 },
    { date: '2024-12-02', value: 65 },
]

// ============================================
// HELPER FUNCTIONS
// ============================================

/**
 * Simulate API delay for realistic testing
 */
export const simulateDelay = (_ms: number = 0): Promise<void> => {
    // Délai désactivé pour performance maximale
    return Promise.resolve()
}

/**
 * Get students for a workspace
 */
export const getStudentsForWorkspace = (workspaceId: string): Student[] => {
    return mockStudents[workspaceId] || []
}

/**
 * Get workspace by ID
 */
export const getWorkspaceById = (id: string): Workspace | undefined => {
    return mockWorkspaces.find(w => w.id === id)
}

/**
 * Get weaknesses filtered by criteria
 */
export const getFilteredWeaknesses = (
    studentId?: string,
    severity?: string
): Weakness[] => {
    let result = [...mockWeaknesses]

    if (studentId) {
        result = result.filter(w => w.studentId === studentId)
    }

    if (severity) {
        result = result.filter(w => w.severity === severity)
    }

    return result
}

/**
 * Get lessons filtered by competency
 */
export const getFilteredLessons = (competencyId?: string): Lesson[] => {
    if (!competencyId) return mockLessons

    return mockLessons.filter(l => l.competencyIds.includes(competencyId))
}
