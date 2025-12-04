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

const progressionData = computed(() => analyticsData.value?.progression || [])

const timeRange = ref('30d')
const isDesktop = useMediaQuery('(min-width: 768px)')

watch(isDesktop, () => {
  timeRange.value = isDesktop.value ? '30d' : '7d'
}, { immediate: true })

// Restore workspace on mount
onMounted(() => {
  restoreWorkspace()
})
</script>

<template>
  <div class="w-full flex flex-col gap-4">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <div>
        <h2 class="text-2xl font-bold tracking-tight">
          Tableau de bord
        </h2>
        <p v-if="currentWorkspace" class="text-sm text-muted-foreground">
          {{ currentWorkspace.name }}
        </p>
      </div>
      <div class="flex items-center space-x-2">
        <BaseDateRangePicker />
        <Button variant="outline">
          <Icon name="i-lucide-download" class="mr-2 h-4 w-4" />
          Exporter
        </Button>
      </div>
    </div>

    <main class="@container/main flex flex-1 flex-col gap-4 md:gap-6">
      <!-- Key Metrics Cards -->
      <div class="grid grid-cols-1 gap-4 @xl/main:grid-cols-2 @5xl/main:grid-cols-4">
        <!-- Active Students -->
        <Card class="@container/card grow-card-gradient">
          <CardHeader>
            <CardDescription class="flex items-center gap-2">
              <Users class="h-4 w-4" />
              Élèves actifs
            </CardDescription>
            <CardTitle class="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
              <Skeleton v-if="pending" class="h-9 w-16" />
              <NumberFlow v-else :value="metrics.activeStudents" />
            </CardTitle>
            <CardAction>
              <Badge variant="outline" :class="metrics.trends.students >= 0 ? 'text-green-600' : 'text-red-600'">
                <TrendingUp v-if="metrics.trends.students >= 0" class="h-3 w-3 mr-1" />
                <TrendingDown v-else class="h-3 w-3 mr-1" />
                {{ metrics.trends.students >= 0 ? '+' : '' }}{{ metrics.trends.students }}%
              </Badge>
            </CardAction>
          </CardHeader>
          <CardFooter class="flex-col items-start gap-1.5 text-sm">
            <div class="line-clamp-1 flex gap-2 font-medium">
              Sur les 30 derniers jours
            </div>
          </CardFooter>
        </Card>

        <!-- Average Progress -->
        <Card class="@container/card grow-card-gradient">
          <CardHeader>
            <CardDescription class="flex items-center gap-2">
              <GraduationCap class="h-4 w-4" />
              Progression moyenne
            </CardDescription>
            <CardTitle class="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
              <Skeleton v-if="pending" class="h-9 w-20" />
              <NumberFlow v-else :value="metrics.averageProgress" suffix="%" />
            </CardTitle>
            <CardAction>
              <Badge variant="outline" class="text-green-600">
                <TrendingUp class="h-3 w-3 mr-1" />
                +{{ metrics.trends.progress }}%
              </Badge>
            </CardAction>
          </CardHeader>
          <CardFooter class="flex-col items-start gap-1.5 text-sm">
            <div class="line-clamp-1 flex gap-2 font-medium text-green-600">
              En bonne progression <TrendingUp class="size-4" />
            </div>
          </CardFooter>
        </Card>

        <!-- Lessons Completed -->
        <Card class="@container/card grow-card-gradient">
          <CardHeader>
            <CardDescription class="flex items-center gap-2">
              <BookOpen class="h-4 w-4" />
              Leçons complétées
            </CardDescription>
            <CardTitle class="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
              <Skeleton v-if="pending" class="h-9 w-16" />
              <NumberFlow v-else :value="metrics.lessonsCompleted" />
            </CardTitle>
            <CardAction>
              <Badge variant="outline" class="text-green-600">
                <TrendingUp class="h-3 w-3 mr-1" />
                +{{ metrics.trends.lessons }}%
              </Badge>
            </CardAction>
          </CardHeader>
          <CardFooter class="flex-col items-start gap-1.5 text-sm">
            <div class="line-clamp-1 flex gap-2 font-medium">
              Cette semaine
            </div>
          </CardFooter>
        </Card>

        <!-- Weaknesses Detected -->
        <Card class="@container/card grow-card-gradient">
          <CardHeader>
            <CardDescription class="flex items-center gap-2">
              <AlertTriangle class="h-4 w-4" />
              Lacunes détectées
            </CardDescription>
            <CardTitle class="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
              <Skeleton v-if="pending" class="h-9 w-12" />
              <NumberFlow v-else :value="metrics.weaknessesDetected" />
            </CardTitle>
            <CardAction>
              <Badge variant="outline" :class="metrics.trends.weaknesses <= 0 ? 'text-green-600' : 'text-red-600'">
                <TrendingDown v-if="metrics.trends.weaknesses <= 0" class="h-3 w-3 mr-1" />
                <TrendingUp v-else class="h-3 w-3 mr-1" />
                {{ metrics.trends.weaknesses }}%
              </Badge>
            </CardAction>
          </CardHeader>
          <CardFooter class="flex-col items-start gap-1.5 text-sm">
            <NuxtLink to="/analytics/weaknesses" class="line-clamp-1 flex gap-2 font-medium text-primary hover:underline">
              Voir le rapport détaillé
            </NuxtLink>
          </CardFooter>
        </Card>
      </div>

      <!-- Progression Chart -->
      <Card class="@container/card">
        <CardHeader>
          <CardTitle>Progression du groupe</CardTitle>
          <CardDescription>
            <span class="hidden @[540px]/card:block">
              Évolution de la progression moyenne sur la période
            </span>
            <span class="@[540px]/card:hidden">Progression</span>
          </CardDescription>
          <CardAction>
            <ToggleGroup
              v-model="timeRange"
              type="single"
              variant="outline"
              class="hidden *:data-[slot=toggle-group-item]:!px-4 @[767px]/card:flex"
            >
              <ToggleGroupItem value="90d">3 mois</ToggleGroupItem>
              <ToggleGroupItem value="30d">30 jours</ToggleGroupItem>
              <ToggleGroupItem value="7d">7 jours</ToggleGroupItem>
            </ToggleGroup>
            <Select v-model="timeRange">
              <SelectTrigger
                class="flex w-40 @[767px]/card:hidden"
                size="sm"
              >
                <SelectValue placeholder="Période" />
              </SelectTrigger>
              <SelectContent class="rounded-xl">
                <SelectItem value="90d" class="rounded-lg">3 mois</SelectItem>
                <SelectItem value="30d" class="rounded-lg">30 jours</SelectItem>
                <SelectItem value="7d" class="rounded-lg">7 jours</SelectItem>
              </SelectContent>
            </Select>
          </CardAction>
        </CardHeader>
        <CardContent>
          <DashboardTotalVisitors :time-range="timeRange" />
        </CardContent>
      </Card>

      <!-- Quick Actions -->
      <div class="grid grid-cols-1 gap-4 @xl/main:grid-cols-3">
        <Card class="cursor-pointer hover:border-primary transition-colors" @click="$router.push('/lessons')">
          <CardHeader>
            <CardTitle class="flex items-center gap-2 text-lg">
              <BookOpen class="h-5 w-5 text-primary" />
              Assigner une leçon
            </CardTitle>
            <CardDescription>
              Recommandez des leçons adaptées aux besoins des élèves
            </CardDescription>
          </CardHeader>
        </Card>

        <Card class="cursor-pointer hover:border-primary transition-colors" @click="$router.push('/analytics/weaknesses')">
          <CardHeader>
            <CardTitle class="flex items-center gap-2 text-lg">
              <AlertTriangle class="h-5 w-5 text-orange-500" />
              Rapport de faiblesses
            </CardTitle>
            <CardDescription>
              Identifiez les lacunes et intervenez rapidement
            </CardDescription>
          </CardHeader>
        </Card>

        <Card class="cursor-pointer hover:border-primary transition-colors" @click="$router.push('/invite')">
          <CardHeader>
            <CardTitle class="flex items-center gap-2 text-lg">
              <Users class="h-5 w-5 text-green-500" />
              Inviter un élève
            </CardTitle>
            <CardDescription>
              Ajoutez un nouvel élève à votre workspace
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    </main>
  </div>
</template>
