# Grow Learning - Dashboard Backend Specification

Ce document décrit les spécifications techniques pour le backend FastAPI du Dashboard Superviseur Grow Learning.

## Vue d'ensemble

Le dashboard permet aux superviseurs (Professeurs, Parents, Tuteurs) de :
- Gérer leurs espaces de travail et élèves
- Visualiser la progression et les compétences
- Identifier et traiter les lacunes
- Assigner des leçons personnalisées

---

## Stack Technique Requis

- **Framework** : FastAPI
- **Auth** : Keycloak (OAuth2/OIDC)
- **Base de données** : PostgreSQL (recommandé)
- **Format** : JSON REST API

---

## Authentification

### Keycloak Integration

Le frontend envoie un token JWT dans le header :
```
Authorization: Bearer <token>
```

Le backend doit :
1. Valider le token avec Keycloak
2. Extraire l'ID utilisateur et le rôle
3. Rejeter avec 401 si invalide

### Rôles utilisateur

| Rôle | Description |
|------|-------------|
| `professor` | Enseignant avec accès classe |
| `parent` | Parent avec accès enfants |
| `tutor` | Tuteur avec accès élèves assignés |
| `admin` | Administrateur plateforme |

---

## Endpoints API Requis

### Auth

```
POST /api/v1/auth/login
Body: { email: string, password: string }
Response: { user: User, token: string, refreshToken: string, expiresIn: number }

POST /api/v1/auth/logout
Headers: Authorization: Bearer <token>
Response: { success: true }

POST /api/v1/auth/refresh
Body: { refreshToken: string }
Response: { token: string, expiresIn: number }
```

---

### Workspaces

```
GET /api/v1/workspaces
Response: { workspaces: Workspace[], total: number }

GET /api/v1/workspaces/{id}
Response: { workspace: Workspace, students: Student[] }

POST /api/v1/workspaces
Body: { name: string, type: 'class'|'tutoring'|'family', description?: string }
Response: { workspace: Workspace }

PATCH /api/v1/workspaces/{id}
Body: Partial<Workspace>
Response: { workspace: Workspace }

DELETE /api/v1/workspaces/{id}
Response: { success: true }
```

---

### Analytics

```
GET /api/v1/analytics/dashboard?period=7d|30d|90d|1y
Response: {
  metrics: {
    activeStudents: number,
    averageProgress: number,
    lessonsCompleted: number,
    weaknessesDetected: number,
    trends: { students: number, progress: number, lessons: number, weaknesses: number }
  },
  progression: Array<{ date: string, value: number }>
}

GET /api/v1/analytics/competency-tree?studentId={id}
Response: { tree: CompetencyTree }

GET /api/v1/analytics/weaknesses?studentId={id}&severity=critical|moderate|low
Response: {
  weaknesses: Weakness[],
  total: number,
  bySeverity: { critical: number, moderate: number, low: number }
}
```

---

### Lessons

```
GET /api/v1/lessons?competency={id}&subject={subject}&level={level}
Response: { lessons: Lesson[], total: number }

POST /api/v1/lessons/assign
Body: { lessonId: string, studentId: string, dueDate?: string, priority?: 'low'|'normal'|'high' }
Response: { assignment: LessonAssignment }
```

---

### Invitations (Handshake)

```
POST /api/v1/invitations
Body: { studentEmail: string, studentName?: string, workspaceId: string, type: 'public'|'school' }
Response: { invitation: Invitation }

-- Si type='school' : ajout automatique
-- Si type='public' : envoi email avec lien de validation
```

---

## Modèles de Données

### User
```typescript
{
  id: string
  email: string
  name: string
  avatar?: string
  role: 'professor' | 'parent' | 'tutor' | 'admin'
  createdAt: string (ISO 8601)
  lastLogin?: string
}
```

### Workspace
```typescript
{
  id: string
  name: string
  description?: string
  type: 'class' | 'tutoring' | 'family'
  ownerId: string
  studentCount: number
  createdAt: string
  updatedAt: string
}
```

### Student
```typescript
{
  id: string
  userId: string
  name: string
  email: string
  avatar?: string
  grade: string // ex: "2nde B"
  status: 'active' | 'inactive' | 'pending'
  connectionType: 'public' | 'school'
  progress: number // 0-100
  lastActivity?: string
  workspaceId: string
  joinedAt: string
}
```

### CompetencyTree
```typescript
{
  id: string
  name: string
  description: string
  progress: number
  children: CompetencyNode[]
}

CompetencyNode {
  id: string
  name: string
  description?: string
  status: 'mastered' | 'in_progress' | 'weak' | 'not_started'
  progress: number
  children?: CompetencyNode[]
}
```

### Weakness
```typescript
{
  id: string
  competencyId: string
  competencyName: string
  studentId: string
  studentName: string
  severity: 'critical' | 'moderate' | 'low'
  description: string
  detectedAt: string
  recommendedLessons: string[] // lesson IDs
}
```

### Lesson
```typescript
{
  id: string
  title: string
  description: string
  subject: 'Mathématiques' | 'Français' | 'Sciences' | 'Histoire-Géo'
  level: '6ème' | '5ème' | '4ème' | '3ème' | '2nde' | '1ère' | 'Terminale'
  competencyIds: string[]
  duration: number // minutes
  createdAt: string
  updatedAt: string
}
```

### Invitation
```typescript
{
  id: string
  workspaceId: string
  studentEmail: string
  studentName?: string
  type: 'public' | 'school'
  status: 'pending' | 'accepted' | 'rejected' | 'expired'
  sentAt: string
  expiresAt: string
  acceptedAt?: string
}
```

---

## Codes d'Erreur

| Code | Description |
|------|-------------|
| 400 | Requête invalide (validation) |
| 401 | Non authentifié |
| 403 | Accès non autorisé |
| 404 | Ressource introuvable |
| 500 | Erreur serveur |

Format d'erreur :
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Email invalide",
    "details": { "email": ["Format incorrect"] }
  }
}
```

---

## Validation Requise

- **Email** : Format valide, unicité
- **Workspace name** : Min 2 caractères
- **Period** : `7d`, `30d`, `90d`, `1y` uniquement
- **Severity** : `critical`, `moderate`, `low` uniquement

---

## Mock Data de Référence

Voir le fichier `server/utils/mockData.ts` pour des exemples complets de données.

---

## Connexion Frontend

Le frontend utilise :
- `useFetch` de Nuxt pour les requêtes
- Headers `Authorization: Bearer <token>`
- Query params pour les filtres GET
- JSON body pour POST/PATCH

Configuration dans `app/config/api.ts` :
```typescript
baseUrl: 'http://localhost:8000/api/v1'
```
