// Grow Learning - Type Definitions

// ============ Authentication ============
export interface User {
  id: string
  email: string
  name: string
  avatar?: string
  role: 'professor' | 'parent' | 'tutor'
}

export interface AuthState {
  user: User | null
  isAuthenticated: boolean
  token: string | null
}

// ============ Workspaces ============
export interface Workspace {
  id: string
  name: string
  type: 'class' | 'tutoring' | 'family'
  description?: string
  studentCount: number
  createdAt: string
  updatedAt: string
}

export interface Student {
  id: string
  name: string
  email?: string
  avatar?: string
  grade: string
  progress: number // 0-100
  lastActivity: string
  status: 'active' | 'inactive' | 'pending'
  connectionType: 'public' | 'school'
}

// ============ Analytics ============
export interface ProgressionData {
  date: string
  value: number
  label?: string
}

export interface CompetencyNode {
  id: string
  name: string
  description?: string
  status: 'mastered' | 'in_progress' | 'weak' | 'not_started'
  progress: number // 0-100
  children?: CompetencyNode[]
}

export interface Weakness {
  id: string
  competencyId: string
  competencyName: string
  studentId?: string
  studentName?: string
  severity: 'critical' | 'moderate' | 'low'
  description: string
  recommendedLessons: string[]
  detectedAt: string
}

export interface DashboardMetrics {
  activeStudents: number
  averageProgress: number
  lessonsCompleted: number
  weaknessesDetected: number
  trends: {
    students: number // percentage change
    progress: number
    lessons: number
    weaknesses: number
  }
}

// ============ Lessons ============
export interface Lesson {
  id: string
  title: string
  subject: string
  level: string
  competencies: string[]
  duration: number // minutes
  description: string
  thumbnail?: string
  isAssigned?: boolean
}

export interface LessonAssignment {
  lessonId: string
  studentId: string
  assignedAt: string
  dueDate?: string
  status: 'pending' | 'in_progress' | 'completed'
}

// ============ Content Upload ============
export interface UploadedContent {
  id: string
  filename: string
  status: 'uploading' | 'processing' | 'ready' | 'error'
  progress: number
  createdAt: string
  convertedLesson?: Lesson
}

// ============ Handshake / Invitation ============
export interface Invitation {
  id: string
  studentEmail: string
  studentName?: string
  workspaceId: string
  type: 'public' | 'school'
  status: 'pending' | 'accepted' | 'rejected' | 'expired'
  sentAt: string
  expiresAt: string
}
