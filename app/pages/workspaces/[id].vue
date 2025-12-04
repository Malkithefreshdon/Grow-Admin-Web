<script setup lang="ts">
import { ArrowLeft, Users, TrendingUp, AlertTriangle, Mail, MoreVertical } from 'lucide-vue-next'

definePageMeta({
  layout: 'default',
})

const route = useRoute()
const router = useRouter()
const workspaceId = route.params.id as string

const { data: workspaceData, pending } = await useFetch(`/api/workspaces/${workspaceId}`)

const workspace = computed(() => workspaceData.value?.workspace)
const students = computed(() => workspaceData.value?.students || [])

const getStatusColor = (status: string) => {
  switch (status) {
    case 'active': return 'bg-green-500'
    case 'inactive': return 'bg-gray-400'
    case 'pending': return 'bg-yellow-500'
    default: return 'bg-gray-400'
  }
}

const getProgressColor = (progress: number) => {
  if (progress >= 75) return 'bg-green-500'
  if (progress >= 50) return 'bg-yellow-500'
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
    <div class="flex flex-wrap items-center gap-4">
      <Button variant="ghost" size="icon" @click="router.push('/workspaces')">
        <ArrowLeft class="h-5 w-5" />
      </Button>
      <div class="flex-1">
        <Skeleton v-if="pending" class="h-8 w-48 mb-2" />
        <h2 v-else class="text-2xl font-bold tracking-tight">
          {{ workspace?.name }}
        </h2>
        <Skeleton v-if="pending" class="h-4 w-64" />
        <p v-else class="text-muted-foreground">
          {{ workspace?.description || 'Aucune description' }}
        </p>
      </div>
      <div class="flex items-center gap-2">
        <Button variant="outline" @click="router.push('/invite')">
          <Users class="mr-2 h-4 w-4" />
          Inviter un élève
        </Button>
        <Button @click="router.push('/analytics/competencies')">
          <TrendingUp class="mr-2 h-4 w-4" />
          Voir les compétences
        </Button>
      </div>
    </div>

    <!-- Stats Cards -->
    <div class="grid gap-4 md:grid-cols-4">
      <Card>
        <CardHeader class="pb-2">
          <CardDescription>Élèves</CardDescription>
          <CardTitle class="text-3xl">{{ students.length }}</CardTitle>
        </CardHeader>
      </Card>
      <Card>
        <CardHeader class="pb-2">
          <CardDescription>Progression moyenne</CardDescription>
          <CardTitle class="text-3xl">
            {{ Math.round(students.reduce((acc, s) => acc + s.progress, 0) / (students.length || 1)) }}%
          </CardTitle>
        </CardHeader>
      </Card>
      <Card>
        <CardHeader class="pb-2">
          <CardDescription>Actifs aujourd'hui</CardDescription>
          <CardTitle class="text-3xl">
            {{ students.filter(s => s.status === 'active').length }}
          </CardTitle>
        </CardHeader>
      </Card>
      <Card>
        <CardHeader class="pb-2">
          <CardDescription>En attente</CardDescription>
          <CardTitle class="text-3xl">
            {{ students.filter(s => s.status === 'pending').length }}
          </CardTitle>
        </CardHeader>
      </Card>
    </div>

    <!-- Students Table -->
    <Card>
      <CardHeader>
        <CardTitle>Élèves</CardTitle>
        <CardDescription>
          Liste des élèves dans ce workspace
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Élève</TableHead>
              <TableHead>Statut</TableHead>
              <TableHead>Progression</TableHead>
              <TableHead>Dernière activité</TableHead>
              <TableHead>Connexion</TableHead>
              <TableHead class="w-12"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow v-if="pending">
              <TableCell colspan="6">
                <div class="flex items-center justify-center py-8">
                  <Spinner class="h-6 w-6" />
                </div>
              </TableCell>
            </TableRow>
            <TableRow v-else-if="students.length === 0">
              <TableCell colspan="6" class="text-center py-8 text-muted-foreground">
                Aucun élève dans ce workspace
              </TableCell>
            </TableRow>
            <TableRow v-for="student in students" :key="student.id" class="cursor-pointer hover:bg-muted/50">
              <TableCell>
                <div class="flex items-center gap-3">
                  <Avatar>
                    <AvatarImage :src="student.avatar" />
                    <AvatarFallback>{{ student.name.split(' ').map(n => n[0]).join('') }}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p class="font-medium">{{ student.name }}</p>
                    <p class="text-sm text-muted-foreground">{{ student.grade }}</p>
                  </div>
                </div>
              </TableCell>
              <TableCell>
                <div class="flex items-center gap-2">
                  <div :class="['h-2 w-2 rounded-full', getStatusColor(student.status)]" />
                  <span class="capitalize">
                    {{ student.status === 'active' ? 'Actif' : student.status === 'pending' ? 'En attente' : 'Inactif' }}
                  </span>
                </div>
              </TableCell>
              <TableCell>
                <div class="flex items-center gap-2">
                  <div class="w-24 h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      :class="['h-full rounded-full transition-all', getProgressColor(student.progress)]"
                      :style="{ width: `${student.progress}%` }"
                    />
                  </div>
                  <span class="text-sm text-muted-foreground">{{ student.progress }}%</span>
                </div>
              </TableCell>
              <TableCell>
                <span class="text-sm text-muted-foreground">
                  {{ formatLastActivity(student.lastActivity) }}
                </span>
              </TableCell>
              <TableCell>
                <Badge :variant="student.connectionType === 'school' ? 'default' : 'secondary'">
                  {{ student.connectionType === 'school' ? 'École' : 'Public' }}
                </Badge>
              </TableCell>
              <TableCell>
                <DropdownMenu>
                  <DropdownMenuTrigger as-child>
                    <Button variant="ghost" size="icon">
                      <MoreVertical class="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem @click="router.push(`/analytics/competencies?student=${student.id}`)">
                      <TrendingUp class="mr-2 h-4 w-4" />
                      Voir les compétences
                    </DropdownMenuItem>
                    <DropdownMenuItem @click="router.push(`/analytics/weaknesses?student=${student.id}`)">
                      <AlertTriangle class="mr-2 h-4 w-4" />
                      Rapport de faiblesses
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem>
                      <Mail class="mr-2 h-4 w-4" />
                      Contacter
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
