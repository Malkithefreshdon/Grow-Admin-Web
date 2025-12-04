<script setup lang="ts">
import { TrendingUp, Users, Target, Calendar } from 'lucide-vue-next'

definePageMeta({
  layout: 'default',
})

const { currentWorkspace } = useWorkspace()

// Fetch dashboard data for progression chart
const { data: analyticsData, pending } = await useFetch('/api/analytics/dashboard', {
  query: { period: '30d' },
})

const progression = computed(() => analyticsData.value?.progression || [])
const metrics = computed(() => analyticsData.value?.metrics || {
  activeStudents: 0,
  averageProgress: 0,
})
</script>

<template>
  <div class="w-full flex flex-col gap-6">
    <!-- Header -->
    <div>
      <h1 class="text-2xl md:text-3xl font-semibold tracking-tight">
        Progression
      </h1>
      <p class="text-base text-muted-foreground mt-2">
        <template v-if="currentWorkspace">
          Suivi de {{ currentWorkspace.name }}
        </template>
        <template v-else>
          Vue d'ensemble de la progression
        </template>
      </p>
    </div>

    <!-- Stats rapides -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <Card>
        <CardContent class="p-4 md:p-6">
          <div class="flex items-center gap-3">
            <div class="p-2.5 rounded-xl bg-primary/10">
              <Users class="h-5 w-5 text-primary" />
            </div>
            <div>
              <Skeleton v-if="pending" class="h-6 w-10" />
              <p v-else class="text-2xl font-bold">{{ metrics.activeStudents }}</p>
              <p class="text-xs text-muted-foreground">Élèves actifs</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent class="p-4 md:p-6">
          <div class="flex items-center gap-3">
            <div class="p-2.5 rounded-xl bg-green-500/10">
              <TrendingUp class="h-5 w-5 text-green-600" />
            </div>
            <div>
              <Skeleton v-if="pending" class="h-6 w-12" />
              <p v-else class="text-2xl font-bold">{{ metrics.averageProgress }}%</p>
              <p class="text-xs text-muted-foreground">Progression moy.</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent class="p-4 md:p-6">
          <div class="flex items-center gap-3">
            <div class="p-2.5 rounded-xl bg-primary/10">
              <Target class="h-5 w-5 text-primary" />
            </div>
            <div>
              <p class="text-2xl font-bold">85%</p>
              <p class="text-xs text-muted-foreground">Objectif</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent class="p-4 md:p-6">
          <div class="flex items-center gap-3">
            <div class="p-2.5 rounded-xl bg-orange-500/10">
              <Calendar class="h-5 w-5 text-orange-600" />
            </div>
            <div>
              <p class="text-2xl font-bold">30j</p>
              <p class="text-xs text-muted-foreground">Période</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>

    <!-- Graphique principal -->
    <Card>
      <CardHeader>
        <CardTitle class="text-base md:text-lg">Évolution de la progression</CardTitle>
        <CardDescription>Progression moyenne du groupe sur les 30 derniers jours</CardDescription>
      </CardHeader>
      <CardContent>
        <DashboardTotalVisitors time-range="30d" />
      </CardContent>
    </Card>

    <!-- Message d'info -->
    <Card class="border-primary/20 bg-primary/5">
      <CardContent class="p-4 md:p-6">
        <div class="flex items-start gap-3">
          <div class="p-2 rounded-lg bg-primary/10">
            <TrendingUp class="h-5 w-5 text-primary" />
          </div>
          <div>
            <h3 class="font-medium">Objectif en bonne voie</h3>
            <p class="text-sm text-muted-foreground mt-1">
              La progression moyenne est de {{ metrics.averageProgress }}%. 
              Continuez à assigner des leçons pour atteindre l'objectif de 85%.
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  </div>
</template>
