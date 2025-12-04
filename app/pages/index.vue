<script setup lang="ts">
import NumberFlow from '@number-flow/vue'
import { Users, BookOpen, AlertTriangle, GraduationCap, ArrowRight } from 'lucide-vue-next'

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
  <div class="w-full flex flex-col gap-6 md:gap-8">
    <!-- Header simplifié -->
    <div class="flex flex-col gap-2">
      <h1 class="text-2xl md:text-3xl font-semibold tracking-tight text-foreground">
        Bonjour 👋
      </h1>
      <p class="text-base md:text-lg text-muted-foreground">
        <template v-if="currentWorkspace">
          {{ currentWorkspace.name }} • {{ currentWorkspace.studentCount }} élève{{ currentWorkspace.studentCount > 1 ? 's' : '' }}
        </template>
        <template v-else>
          Sélectionnez un espace pour commencer
        </template>
      </p>
    </div>

    <!-- Métriques principales - 2 colonnes sur mobile, 4 sur desktop -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
      <!-- Élèves actifs -->
      <Card class="col-span-1">
        <CardContent class="p-4 md:p-6">
          <div class="flex items-center gap-3">
            <div class="p-2.5 md:p-3 rounded-xl bg-primary/10 shrink-0">
              <Users class="h-5 w-5 md:h-6 md:w-6 text-primary" />
            </div>
            <div class="min-w-0">
              <Skeleton v-if="pending" class="h-7 w-12" />
              <p v-else class="text-2xl md:text-3xl font-bold tabular-nums truncate">
                <NumberFlow :value="metrics.activeStudents" />
              </p>
              <p class="text-xs md:text-sm text-muted-foreground">Élèves actifs</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <!-- Progression moyenne -->
      <Card class="col-span-1">
        <CardContent class="p-4 md:p-6">
          <div class="flex items-center gap-3">
            <div class="p-2.5 md:p-3 rounded-xl bg-green-500/10 shrink-0">
              <GraduationCap class="h-5 w-5 md:h-6 md:w-6 text-green-600" />
            </div>
            <div class="min-w-0">
              <Skeleton v-if="pending" class="h-7 w-16" />
              <p v-else class="text-2xl md:text-3xl font-bold tabular-nums truncate">
                <NumberFlow :value="metrics.averageProgress" suffix="%" />
              </p>
              <p class="text-xs md:text-sm text-muted-foreground">Progression</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <!-- Leçons terminées -->
      <Card class="col-span-1">
        <CardContent class="p-4 md:p-6">
          <div class="flex items-center gap-3">
            <div class="p-2.5 md:p-3 rounded-xl bg-primary/10 shrink-0">
              <BookOpen class="h-5 w-5 md:h-6 md:w-6 text-primary" />
            </div>
            <div class="min-w-0">
              <Skeleton v-if="pending" class="h-7 w-12" />
              <p v-else class="text-2xl md:text-3xl font-bold tabular-nums truncate">
                <NumberFlow :value="metrics.lessonsCompleted" />
              </p>
              <p class="text-xs md:text-sm text-muted-foreground">Leçons</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <!-- Lacunes -->
      <Card class="col-span-1">
        <CardContent class="p-4 md:p-6">
          <div class="flex items-center gap-3">
            <div class="p-2.5 md:p-3 rounded-xl bg-orange-500/10 shrink-0">
              <AlertTriangle class="h-5 w-5 md:h-6 md:w-6 text-orange-600" />
            </div>
            <div class="min-w-0">
              <Skeleton v-if="pending" class="h-7 w-8" />
              <p v-else class="text-2xl md:text-3xl font-bold tabular-nums truncate">
                <NumberFlow :value="metrics.weaknessesDetected" />
              </p>
              <p class="text-xs md:text-sm text-muted-foreground">Lacunes</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>

    <!-- Graphique de progression -->
    <Card>
      <CardHeader class="pb-2 px-4 md:px-6">
        <CardTitle class="text-base md:text-lg font-medium">Évolution de la progression</CardTitle>
        <CardDescription class="text-sm">Progression moyenne sur les 30 derniers jours</CardDescription>
      </CardHeader>
      <CardContent class="px-4 md:px-6 pb-4 md:pb-6">
        <DashboardTotalVisitors time-range="30d" />
      </CardContent>
    </Card>

    <!-- Actions rapides - Design plus compact et distinct -->
    <div class="space-y-4">
      <h2 class="text-base md:text-lg font-medium">Actions rapides</h2>
      
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <!-- Voir les lacunes - Action principale -->
        <NuxtLink to="/analytics/weaknesses" class="group">
          <div class="flex items-center justify-between p-4 md:p-5 rounded-xl border border-orange-200 bg-orange-50/50 dark:border-orange-900/50 dark:bg-orange-950/20 hover:bg-orange-100/70 dark:hover:bg-orange-950/40 transition-colors">
            <div class="flex items-center gap-3">
              <div class="p-2 rounded-lg bg-orange-500/15">
                <AlertTriangle class="h-5 w-5 text-orange-600" />
              </div>
              <div>
                <h3 class="font-medium text-sm md:text-base">Voir les lacunes</h3>
                <p class="text-xs md:text-sm text-muted-foreground">{{ metrics.weaknessesDetected }} à traiter</p>
              </div>
            </div>
            <ArrowRight class="h-5 w-5 text-muted-foreground group-hover:text-foreground transition-colors" />
          </div>
        </NuxtLink>

        <!-- Assigner une leçon -->
        <NuxtLink to="/lessons" class="group">
          <div class="flex items-center justify-between p-4 md:p-5 rounded-xl border border-primary/20 bg-primary/5 hover:bg-primary/10 transition-colors">
            <div class="flex items-center gap-3">
              <div class="p-2 rounded-lg bg-primary/15">
                <BookOpen class="h-5 w-5 text-primary" />
              </div>
              <div>
                <h3 class="font-medium text-sm md:text-base">Assigner une leçon</h3>
                <p class="text-xs md:text-sm text-muted-foreground">Recommander du contenu</p>
              </div>
            </div>
            <ArrowRight class="h-5 w-5 text-muted-foreground group-hover:text-foreground transition-colors" />
          </div>
        </NuxtLink>
      </div>
    </div>
  </div>
</template>
