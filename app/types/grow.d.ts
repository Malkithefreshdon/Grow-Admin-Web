/**
 * Grow Learning - Type Definitions
 * All types used across the application
 */

// ============================================
// USER & AUTHENTICATION
// ============================================

export type UserRole = 'professor' | 'parent' | 'tutor' | 'admin'

export interface User {
  id: string
  email: string
  name: string
  avatar?: string
  role: UserRole
  createdAt: string
  lastLogin?: string
}

export interface AuthState {
  user: User | null
  token: string | null
  refreshToken: string | null
  expiresAt: number | null
  isAuthenticated: boolean
}

export interface LoginCredentials {
  email: string
  password: string
}

export interface LoginResponse {
  user: User
  token: string
  refreshToken: string
  expiresIn: number
}

// ============================================
// WORKSPACES & STUDENTS
// ============================================

export type WorkspaceType = 'class' | 'tutoring' | 'family'
export type StudentStatus = 'active' | 'inactive' | 'pending'
export type ConnectionType = 'public' | 'school'

export interface Workspace {
  id: string
  name: string
  description?: string
  type: WorkspaceType
  ownerId: string
  studentCount: number
  createdAt: string
  updatedAt: string
}

export interface Student {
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

// ============================================
// ANALYTICS & PROGRESSION
// ============================================

export type CompetencyStatus = 'mastered' | 'in_progress' | 'weak' | 'not_started'
export type WeaknessSeverity = 'critical' | 'moderate' | 'low'

export interface DashboardMetrics {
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

export interface ProgressionData {
  date: string
  value: number
}

export interface CompetencyNode {
  id: string
  name: string
  description?: string
  status: CompetencyStatus
  progress: number
  children?: CompetencyNode[]
}

export interface CompetencyTree {
  id: string
  name: string
  description: string
  progress: number
  children: CompetencyNode[]
}

export interface Weakness {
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

// ============================================
// LESSONS & CONTENT
// ============================================

export type LessonLevel = '6ème' | '5ème' | '4ème' | '3ème' | '2nde' | '1ère' | 'Terminale'
export type LessonSubject = 'Mathématiques' | 'Français' | 'Sciences' | 'Histoire-Géo'

export interface Lesson {
  id: string
  title: string
  description: string
  subject: LessonSubject
  level: LessonLevel
  competencyIds: string[]
  duration: number // minutes
  createdAt: string
  updatedAt: string
}

export interface LessonAssignment {
  id: string
  lessonId: string
  studentId: string
  assignedBy: string
  assignedAt: string
  completedAt?: string
  progress: number
}

// ============================================
// INVITATIONS
// ============================================

export type InvitationType = 'public' | 'school'
export type InvitationStatus = 'pending' | 'accepted' | 'rejected' | 'expired'

export interface Invitation {
  id: string
  workspaceId: string
  studentEmail: string
  studentName?: string
  type: InvitationType
  status: InvitationStatus
  sentAt: string
  expiresAt: string
  acceptedAt?: string
}

// ============================================
// UPLOADED CONTENT
// ============================================

export type ContentStatus = 'uploading' | 'processing' | 'ready' | 'error'

export interface UploadedContent {
  id: string
  filename: string
  originalName: string
  status: ContentStatus
  lessonId?: string
  uploadedBy: string
  uploadedAt: string
  processedAt?: string
  metadata?: {
    sections: number
    exercises: number
    competencies: string[]
  }
}

// ============================================
// API RESPONSES
// ============================================

export interface ApiResponse<T> {
  data: T
  success: boolean
  message?: string
}

export interface ApiError {
  code: string
  message: string
  details?: Record<string, string[]>
}

export interface PaginatedResponse<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}
