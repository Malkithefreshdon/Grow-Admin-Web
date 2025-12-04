<script setup lang="ts">
import { ArrowLeft, Users, TrendingUp, AlertTriangle, MoreHorizontal } from 'lucide-vue-next'

definePageMeta({
  layout: 'default',
})

const route = useRoute()
const router = useRouter()
const workspaceId = route.params.id as string

const { data: workspaceData, pending } = await useFetch(`/api/workspaces/${workspaceId}`)

const workspace = computed(() => workspaceData.value?.workspace)
const students = computed(() => workspaceData.value?.students || [])

// Stats
const activeCount = computed(() => students.value.filter((s: any) => s.status === 'active').length)
const avgProgress = computed(() => {
  if (students.value.length === 0) return 0
  return Math.round(students.value.reduce((acc: number, s: any) => acc + s.progress, 0) / students.value.length)
})

const getStatusConfig = (status: string) => {
  switch (status) {
    case 'active': return { label: 'Actif', class: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' }
    case 'inactive': return { label: 'Inactif', class: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400' }
    case 'pending': return { label: 'En attente', class: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' }
    default: return { label: status, class: 'bg-gray-100 text-gray-600' }
  }
}

const getProgressColor = (progress: number) => {
  if (progress >= 75) return 'bg-green-500'
  if (progress >= 50) return 'bg-amber-500'
  if (progress >= 25) return 'bg-orange-500'
  return 'bg-red-500'
}

const formatLastActivity = (date: string) => {
  if (!date) return 'Jamais'
  const now = new Date()
  const activity = new Date(date)
  const diffDays = Math.floor((now.getTime() - activity.getTime()) / (1000 * 60 * 60 * 24))
  
  if (diffDays === 0) return "Aujourd'hui"
  if (diffDays === 1) return 'Hier'
  if (diffDays < 7) return `Il y a ${diffDays} jours`
  return activity.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })
}
</script>

<template>
  <div class="w-full flex flex-col gap-6">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
      <div class="flex items-start gap-4">
        <Button variant="ghost" size="icon" class="mt-1" @click="router.push('/workspaces')">
          <ArrowLeft class="h-5 w-5" />
        </Button>
        <div>
          <Skeleton v-if="pending" class="h-8 w-48 mb-2" />
          <h1 v-else class="text-2xl font-semibold tracking-tight">
            {{ workspace?.name }}
          </h1>
          <Skeleton v-if="pending" class="h-4 w-64" />
          <p v-else class="text-muted-foreground mt-1">
            {{ workspace?.description || 'Aucune description' }}
          </p>
        </div>
      </div>
      <div class="flex items-center gap-2 ml-12 sm:ml-0">
        <Button variant="outline" @click="router.push('/invite')">
          <Users class="h-4 w-4 mr-2" />
          Ajouter un élève
        </Button>
        <Button @click="router.push('/analytics/competencies')">
          <TrendingUp class="h-4 w-4 mr-2" />
          Compétences
        </Button>
      </div>
    </div>

    <!-- Stats -->
    <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
      <Card>
        <CardContent class="pt-6">
          <p class="text-2xl font-semibold">{{ students.length }}</p>
          <p class="text-sm text-muted-foreground">Total élèves</p>
        </CardContent>
      </Card>
      <Card>
        <CardContent class="pt-6">
          <p class="text-2xl font-semibold">{{ activeCount }}</p>
          <p class="text-sm text-muted-foreground">Actifs</p>
        </CardContent>
      </Card>
      <Card>
        <CardContent class="pt-6">
          <p class="text-2xl font-semibold">{{ avgProgress }}%</p>
          <p class="text-sm text-muted-foreground">Progression moy.</p>
        </CardContent>
      </Card>
      <Card>
        <CardContent class="pt-6">
          <p class="text-2xl font-semibold">{{ students.filter((s: any) => s.status === 'pending').length }}</p>
          <p class="text-sm text-muted-foreground">En attente</p>
        </CardContent>
      </Card>
    </div>

    <!-- Students Table -->
    <Card>
      <CardHeader>
        <CardTitle class="text-lg">Élèves</CardTitle>
      </CardHeader>
      <CardContent class="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Élève</TableHead>
              <TableHead>Statut</TableHead>
              <TableHead>Progression</TableHead>
              <TableHead>Dernière activité</TableHead>
              <TableHead class="w-12"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow v-if="pending">
              <TableCell colspan="5" class="py-8 text-center">
                <Spinner class="h-6 w-6 mx-auto" />
              </TableCell>
            </TableRow>
            <TableRow v-else-if="students.length === 0">
              <TableCell colspan="5" class="py-8 text-center text-muted-foreground">
                Aucun élève dans cet espace
              </TableCell>
            </TableRow>
            <TableRow
              v-for="student in students"
              :key="student.id"
              class="hover:bg-muted/50"
            >
              <TableCell>
                <div class="flex items-center gap-3">
                  <Avatar class="h-9 w-9">
                    <AvatarImage :src="student.avatar" />
                    <AvatarFallback>{{ student.name.split(' ').map((n: string) => n[0]).join('') }}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p class="font-medium">{{ student.name }}</p>
                    <p class="text-sm text-muted-foreground">{{ student.grade }}</p>
                  </div>
                </div>
              </TableCell>
              <TableCell>
                <span :class="['px-2 py-1 text-xs font-medium rounded', getStatusConfig(student.status).class]">
                  {{ getStatusConfig(student.status).label }}
                </span>
              </TableCell>
              <TableCell>
                <div class="flex items-center gap-3">
                  <div class="w-20 h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      :class="['h-full rounded-full', getProgressColor(student.progress)]"
                      :style="{ width: `${student.progress}%` }"
                    />
                  </div>
                  <span class="text-sm text-muted-foreground w-10">{{ student.progress }}%</span>
                </div>
              </TableCell>
              <TableCell>
                <span class="text-sm text-muted-foreground">
                  {{ formatLastActivity(student.lastActivity) }}
                </span>
              </TableCell>
              <TableCell>
                <DropdownMenu>
                  <DropdownMenuTrigger as-child>
                    <Button variant="ghost" size="icon">
                      <MoreHorizontal class="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem @click="router.push(`/analytics/competencies?student=${student.id}`)">
                      Voir les compétences
                    </DropdownMenuItem>
                    <DropdownMenuItem @click="router.push(`/analytics/weaknesses?student=${student.id}`)">
                      Voir les lacunes
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem @click="router.push(`/lessons`)">
                      Assigner une leçon
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  </div>
</template>
