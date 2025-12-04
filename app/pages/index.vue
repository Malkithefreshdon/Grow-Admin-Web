<script setup lang="ts">
import NumberFlow from '@number-flow/vue'
import { TrendingDown, TrendingUp, Users, BookOpen, AlertTriangle, GraduationCap } from 'lucide-vue-next'

definePageMeta({
  layout: 'default',
})

const { currentWorkspace, restoreWorkspace } = useWorkspace()

// Fetch analytics data
const { data: analyticsData, pending } = await useFetch('/api/analytics/dashboard', {
  query: { period: '30d' },
})

const metrics = computed(() => analyticsData.value?.metrics || {
  activeStudents: 0,
  averageProgress: 0,
  lessonsCompleted: 0,
  weaknessesDetected: 0,
  trends: { students: 0, progress: 0, lessons: 0, weaknesses: 0 },
})

const timeRange = ref('30d')

// Restore workspace on mount
onMounted(() => {
  restoreWorkspace()
})

// Format trend for display
const formatTrend = (value: number) => {
  const prefix = value >= 0 ? '+' : ''
  return `${prefix}${value}%`
}
</script>

<template>
  <div class="w-full flex flex-col gap-6">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div>
        <h1 class="text-2xl font-semibold tracking-tight text-foreground">
          Tableau de bord
        </h1>
        <p class="text-sm text-muted-foreground mt-1">
          <template v-if="currentWorkspace">
            {{ currentWorkspace.name }} • {{ currentWorkspace.studentCount }} élève{{ currentWorkspace.studentCount > 1 ? 's' : '' }}
          </template>
          <template v-else>
            Sélectionnez un workspace pour commencer
          </template>
        </p>
      </div>
      <div class="flex items-center gap-3">
        <Select v-model="timeRange">
          <SelectTrigger class="w-[140px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="7d">7 derniers jours</SelectItem>
            <SelectItem value="30d">30 derniers jours</SelectItem>
            <SelectItem value="90d">3 derniers mois</SelectItem>
          </SelectContent>
        </Select>
        <Button variant="outline" size="sm">
          <Icon name="i-lucide-download" class="h-4 w-4 mr-2" />
          Exporter
        </Button>
      </div>
    </div>

    <!-- Metrics Grid -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <!-- Active Students -->
      <Card>
        <CardContent class="pt-6">
          <div class="flex items-center justify-between">
            <div class="p-2 rounded-lg bg-primary/10">
              <Users class="h-5 w-5 text-primary" />
            </div>
            <Badge 
              variant="outline" 
              :class="metrics.trends.students >= 0 ? 'text-green-600 border-green-200' : 'text-red-600 border-red-200'"
            >
              {{ formatTrend(metrics.trends.students) }}
            </Badge>
          </div>
          <div class="mt-4">
            <Skeleton v-if="pending" class="h-8 w-16" />
            <p v-else class="text-3xl font-semibold tabular-nums">
              <NumberFlow :value="metrics.activeStudents" />
            </p>
            <p class="text-sm text-muted-foreground mt-1">Élèves actifs</p>
          </div>
        </CardContent>
      </Card>

      <!-- Average Progress -->
      <Card>
        <CardContent class="pt-6">
          <div class="flex items-center justify-between">
            <div class="p-2 rounded-lg bg-green-500/10">
              <GraduationCap class="h-5 w-5 text-green-600" />
            </div>
            <Badge variant="outline" class="text-green-600 border-green-200">
              {{ formatTrend(metrics.trends.progress) }}
            </Badge>
          </div>
          <div class="mt-4">
            <Skeleton v-if="pending" class="h-8 w-20" />
            <p v-else class="text-3xl font-semibold tabular-nums">
              <NumberFlow :value="metrics.averageProgress" suffix="%" />
            </p>
            <p class="text-sm text-muted-foreground mt-1">Progression moyenne</p>
          </div>
        </CardContent>
      </Card>

      <!-- Lessons Completed -->
      <Card>
        <CardContent class="pt-6">
          <div class="flex items-center justify-between">
            <div class="p-2 rounded-lg bg-blue-500/10">
              <BookOpen class="h-5 w-5 text-blue-600" />
            </div>
            <Badge variant="outline" class="text-green-600 border-green-200">
              {{ formatTrend(metrics.trends.lessons) }}
            </Badge>
          </div>
          <div class="mt-4">
            <Skeleton v-if="pending" class="h-8 w-16" />
            <p v-else class="text-3xl font-semibold tabular-nums">
              <NumberFlow :value="metrics.lessonsCompleted" />
            </p>
            <p class="text-sm text-muted-foreground mt-1">Leçons terminées</p>
          </div>
        </CardContent>
      </Card>

      <!-- Weaknesses -->
      <Card>
        <CardContent class="pt-6">
          <div class="flex items-center justify-between">
            <div class="p-2 rounded-lg bg-orange-500/10">
              <AlertTriangle class="h-5 w-5 text-orange-600" />
            </div>
            <Badge 
              variant="outline" 
              :class="metrics.trends.weaknesses <= 0 ? 'text-green-600 border-green-200' : 'text-orange-600 border-orange-200'"
            >
              {{ formatTrend(metrics.trends.weaknesses) }}
            </Badge>
          </div>
          <div class="mt-4">
            <Skeleton v-if="pending" class="h-8 w-12" />
            <p v-else class="text-3xl font-semibold tabular-nums">
              <NumberFlow :value="metrics.weaknessesDetected" />
            </p>
            <p class="text-sm text-muted-foreground mt-1">Lacunes détectées</p>
          </div>
        </CardContent>
      </Card>
    </div>

    <!-- Chart Section -->
    <Card>
      <CardHeader class="pb-2">
        <div class="flex items-center justify-between">
          <div>
            <CardTitle class="text-lg font-medium">Évolution de la progression</CardTitle>
            <CardDescription>Progression moyenne du groupe sur la période sélectionnée</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <DashboardTotalVisitors :time-range="timeRange" />
      </CardContent>
    </Card>

    <!-- Quick Actions -->
    <div>
      <h2 class="text-lg font-medium mb-4">Actions rapides</h2>
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <NuxtLink to="/lessons">
          <Card class="h-full hover:border-primary/50 transition-colors cursor-pointer">
            <CardContent class="pt-6">
              <div class="flex items-start gap-4">
                <div class="p-3 rounded-lg bg-primary/10">
                  <BookOpen class="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 class="font-medium">Assigner une leçon</h3>
                  <p class="text-sm text-muted-foreground mt-1">
                    Recommandez du contenu adapté aux besoins de vos élèves
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </NuxtLink>

        <NuxtLink to="/analytics/weaknesses">
          <Card class="h-full hover:border-orange-500/50 transition-colors cursor-pointer">
            <CardContent class="pt-6">
              <div class="flex items-start gap-4">
                <div class="p-3 rounded-lg bg-orange-500/10">
                  <AlertTriangle class="h-6 w-6 text-orange-600" />
                </div>
                <div>
                  <h3 class="font-medium">Voir les lacunes</h3>
                  <p class="text-sm text-muted-foreground mt-1">
                    Identifiez les difficultés et intervenez rapidement
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </NuxtLink>

        <NuxtLink to="/invite">
          <Card class="h-full hover:border-green-500/50 transition-colors cursor-pointer">
            <CardContent class="pt-6">
              <div class="flex items-start gap-4">
                <div class="p-3 rounded-lg bg-green-500/10">
                  <Users class="h-6 w-6 text-green-600" />
                </div>
                <div>
                  <h3 class="font-medium">Ajouter un élève</h3>
                  <p class="text-sm text-muted-foreground mt-1">
                    Invitez un nouvel élève à rejoindre votre espace
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </NuxtLink>
      </div>
    </div>
  </div>
</template>
