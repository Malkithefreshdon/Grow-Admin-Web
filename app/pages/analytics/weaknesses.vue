<script setup lang="ts">
import { AlertTriangle, AlertCircle, Info, BookOpen, User, Filter } from 'lucide-vue-next'

definePageMeta({
  layout: 'default',
})

const route = useRoute()
const router = useRouter()

const selectedStudent = ref(route.query.student as string || '')
const selectedSeverity = ref('')

const { data: weaknessesData, pending, refresh } = await useFetch('/api/analytics/weaknesses', {
  query: computed(() => ({
    studentId: selectedStudent.value || undefined,
    severity: selectedSeverity.value || undefined,
  })),
})

const weaknesses = computed(() => weaknessesData.value?.weaknesses || [])
const stats = computed(() => weaknessesData.value?.bySeverity || { critical: 0, moderate: 0, low: 0 })

// Fetch students for filter
const { data: workspaceData } = await useFetch('/api/workspaces/ws-1')
const students = computed(() => workspaceData.value?.students || [])

const getSeverityConfig = (severity: string) => {
  switch (severity) {
    case 'critical':
      return {
        icon: AlertTriangle,
        class: 'text-red-600 bg-red-100 dark:bg-red-900/30',
        label: 'Critique',
        badgeVariant: 'destructive' as const,
      }
    case 'moderate':
      return {
        icon: AlertCircle,
        class: 'text-orange-600 bg-orange-100 dark:bg-orange-900/30',
        label: 'Modéré',
        badgeVariant: 'default' as const,
      }
    case 'low':
      return {
        icon: Info,
        class: 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900/30',
        label: 'Faible',
        badgeVariant: 'secondary' as const,
      }
    default:
      return {
        icon: Info,
        class: 'text-gray-600 bg-gray-100',
        label: 'Inconnu',
        badgeVariant: 'outline' as const,
      }
  }
}

const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}

const clearFilters = () => {
  selectedStudent.value = ''
  selectedSeverity.value = ''
}
</script>

<template>
  <div class="w-full flex flex-col gap-6">
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h2 class="text-2xl font-bold tracking-tight flex items-center gap-2">
          <AlertTriangle class="h-6 w-6 text-orange-500" />
          Rapport de Faiblesses
        </h2>
        <p class="text-muted-foreground">
          Lacunes détectées et recommandations d'intervention
        </p>
      </div>
    </div>

    <!-- Stats Cards -->
    <div class="grid gap-4 md:grid-cols-3">
      <Card
        class="cursor-pointer transition-all hover:border-red-500"
        :class="selectedSeverity === 'critical' && 'border-red-500 bg-red-50 dark:bg-red-950/20'"
        @click="selectedSeverity = selectedSeverity === 'critical' ? '' : 'critical'"
      >
        <CardHeader class="pb-2">
          <CardDescription class="flex items-center gap-2">
            <AlertTriangle class="h-4 w-4 text-red-500" />
            Critiques
          </CardDescription>
          <CardTitle class="text-3xl text-red-600">{{ stats.critical }}</CardTitle>
        </CardHeader>
        <CardContent>
          <p class="text-sm text-muted-foreground">Nécessitent une intervention immédiate</p>
        </CardContent>
      </Card>

      <Card
        class="cursor-pointer transition-all hover:border-orange-500"
        :class="selectedSeverity === 'moderate' && 'border-orange-500 bg-orange-50 dark:bg-orange-950/20'"
        @click="selectedSeverity = selectedSeverity === 'moderate' ? '' : 'moderate'"
      >
        <CardHeader class="pb-2">
          <CardDescription class="flex items-center gap-2">
            <AlertCircle class="h-4 w-4 text-orange-500" />
            Modérées
          </CardDescription>
          <CardTitle class="text-3xl text-orange-600">{{ stats.moderate }}</CardTitle>
        </CardHeader>
        <CardContent>
          <p class="text-sm text-muted-foreground">À surveiller et renforcer</p>
        </CardContent>
      </Card>

      <Card
        class="cursor-pointer transition-all hover:border-yellow-500"
        :class="selectedSeverity === 'low' && 'border-yellow-500 bg-yellow-50 dark:bg-yellow-950/20'"
        @click="selectedSeverity = selectedSeverity === 'low' ? '' : 'low'"
      >
        <CardHeader class="pb-2">
          <CardDescription class="flex items-center gap-2">
            <Info class="h-4 w-4 text-yellow-500" />
            Faibles
          </CardDescription>
          <CardTitle class="text-3xl text-yellow-600">{{ stats.low }}</CardTitle>
        </CardHeader>
        <CardContent>
          <p class="text-sm text-muted-foreground">Points d'attention mineurs</p>
        </CardContent>
      </Card>
    </div>

    <!-- Filters -->
    <Card>
      <CardContent class="pt-6">
        <div class="flex flex-wrap items-center gap-4">
          <div class="flex items-center gap-2">
            <Filter class="h-4 w-4 text-muted-foreground" />
            <span class="text-sm font-medium">Filtres</span>
          </div>
          
          <Select v-model="selectedStudent">
            <SelectTrigger class="w-48">
              <User class="h-4 w-4 mr-2" />
              <SelectValue placeholder="Tous les élèves" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">Tous les élèves</SelectItem>
              <SelectItem v-for="student in students" :key="student.id" :value="student.id">
                {{ student.name }}
              </SelectItem>
            </SelectContent>
          </Select>

          <Button
            v-if="selectedStudent || selectedSeverity"
            variant="ghost"
            size="sm"
            @click="clearFilters"
          >
            Effacer les filtres
          </Button>
        </div>
      </CardContent>
    </Card>

    <!-- Weaknesses List -->
    <div v-if="pending" class="space-y-4">
      <Card v-for="i in 3" :key="i" class="p-6">
        <Skeleton class="h-6 w-3/4 mb-4" />
        <Skeleton class="h-4 w-1/2" />
      </Card>
    </div>

    <div v-else-if="weaknesses.length === 0" class="text-center py-12">
      <div class="h-16 w-16 rounded-full bg-green-100 dark:bg-green-900 flex items-center justify-center mx-auto mb-4">
        <Icon name="i-lucide-check-circle" class="h-8 w-8 text-green-600" />
      </div>
      <h3 class="text-lg font-semibold mb-2">Aucune faiblesse détectée</h3>
      <p class="text-muted-foreground">
        {{ selectedStudent || selectedSeverity ? 'Aucun résultat pour ces filtres' : 'Tous les élèves progressent bien !' }}
      </p>
    </div>

    <div v-else class="space-y-4">
      <Card v-for="weakness in weaknesses" :key="weakness.id" class="overflow-hidden">
        <div class="flex">
          <!-- Severity Indicator -->
          <div :class="['w-2 flex-shrink-0', getSeverityConfig(weakness.severity).class]" />
          
          <div class="flex-1 p-6">
            <div class="flex flex-wrap items-start justify-between gap-4">
              <div class="flex-1">
                <div class="flex items-center gap-3 mb-2">
                  <Badge :variant="getSeverityConfig(weakness.severity).badgeVariant">
                    <component
                      :is="getSeverityConfig(weakness.severity).icon"
                      class="h-3 w-3 mr-1"
                    />
                    {{ getSeverityConfig(weakness.severity).label }}
                  </Badge>
                  <span class="text-sm text-muted-foreground">
                    Détecté le {{ formatDate(weakness.detectedAt) }}
                  </span>
                </div>

                <h3 class="text-lg font-semibold mb-1">{{ weakness.competencyName }}</h3>
                <p class="text-muted-foreground mb-4">{{ weakness.description }}</p>

                <div class="flex items-center gap-2 text-sm">
                  <Avatar class="h-6 w-6">
                    <AvatarFallback class="text-xs">
                      {{ weakness.studentName?.split(' ').map(n => n[0]).join('') }}
                    </AvatarFallback>
                  </Avatar>
                  <span class="text-muted-foreground">{{ weakness.studentName }}</span>
                </div>
              </div>

              <div class="flex flex-col gap-2">
                <Button
                  variant="default"
                  size="sm"
                  @click="router.push(`/lessons?competency=${weakness.competencyId}`)"
                >
                  <BookOpen class="h-4 w-4 mr-2" />
                  Voir les leçons recommandées
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  @click="router.push(`/analytics/competencies?student=${weakness.studentId}`)"
                >
                  Voir l'arbre de compétences
                </Button>
              </div>
            </div>

            <div v-if="weakness.recommendedLessons.length" class="mt-4 pt-4 border-t">
              <p class="text-sm font-medium mb-2">
                {{ weakness.recommendedLessons.length }} leçon(s) recommandée(s)
              </p>
            </div>
          </div>
        </div>
      </Card>
    </div>
  </div>
</template>
