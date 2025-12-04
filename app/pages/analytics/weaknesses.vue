<script setup lang="ts">
import { AlertTriangle, AlertCircle, Info, BookOpen, ArrowLeft, Filter } from 'lucide-vue-next'

definePageMeta({
  layout: 'default',
})

const route = useRoute()
const router = useRouter()

const selectedStudent = ref(route.query.student as string || '')
const selectedSeverity = ref('')

const { data: weaknessesData, pending } = await useFetch('/api/analytics/weaknesses', {
  query: computed(() => ({
    studentId: selectedStudent.value && selectedStudent.value !== '__all__' ? selectedStudent.value : undefined,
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
        label: 'Prioritaire',
        class: 'bg-red-100 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-400',
        cardClass: 'border-l-red-500',
      }
    case 'moderate':
      return {
        icon: AlertCircle,
        label: 'À surveiller',
        class: 'bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-400',
        cardClass: 'border-l-amber-500',
      }
    case 'low':
      return {
        icon: Info,
        label: 'Mineur',
        class: 'bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-400',
        cardClass: 'border-l-blue-500',
      }
    default:
      return {
        icon: Info,
        label: 'Inconnu',
        class: 'bg-gray-100 text-gray-600',
        cardClass: 'border-l-gray-400',
      }
  }
}

const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
  })
}

const clearFilters = () => {
  selectedStudent.value = '__all__'
  selectedSeverity.value = ''
}
</script>

<template>
  <div class="w-full flex flex-col gap-6">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div class="flex items-center gap-4">
        <Button variant="ghost" size="icon" @click="router.back()">
          <ArrowLeft class="h-5 w-5" />
        </Button>
        <div>
          <h1 class="text-2xl font-semibold tracking-tight">Lacunes détectées</h1>
          <p class="text-muted-foreground mt-1">
            Points nécessitant votre attention
          </p>
        </div>
      </div>
    </div>

    <!-- Summary Cards -->
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <Card
        class="cursor-pointer transition-all hover:shadow-sm"
        :class="selectedSeverity === 'critical' && 'ring-2 ring-red-500'"
        @click="selectedSeverity = selectedSeverity === 'critical' ? '' : 'critical'"
      >
        <CardContent class="pt-6">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-3xl font-semibold text-red-600">{{ stats.critical }}</p>
              <p class="text-sm text-muted-foreground mt-1">Prioritaires</p>
            </div>
            <div class="p-3 rounded-lg bg-red-100 dark:bg-red-900/30">
              <AlertTriangle class="h-6 w-6 text-red-600" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card
        class="cursor-pointer transition-all hover:shadow-sm"
        :class="selectedSeverity === 'moderate' && 'ring-2 ring-amber-500'"
        @click="selectedSeverity = selectedSeverity === 'moderate' ? '' : 'moderate'"
      >
        <CardContent class="pt-6">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-3xl font-semibold text-amber-600">{{ stats.moderate }}</p>
              <p class="text-sm text-muted-foreground mt-1">À surveiller</p>
            </div>
            <div class="p-3 rounded-lg bg-amber-100 dark:bg-amber-900/30">
              <AlertCircle class="h-6 w-6 text-amber-600" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card
        class="cursor-pointer transition-all hover:shadow-sm"
        :class="selectedSeverity === 'low' && 'ring-2 ring-blue-500'"
        @click="selectedSeverity = selectedSeverity === 'low' ? '' : 'low'"
      >
        <CardContent class="pt-6">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-3xl font-semibold text-blue-600">{{ stats.low }}</p>
              <p class="text-sm text-muted-foreground mt-1">Mineurs</p>
            </div>
            <div class="p-3 rounded-lg bg-blue-100 dark:bg-blue-900/30">
              <Info class="h-6 w-6 text-blue-600" />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>

    <!-- Filters -->
    <div class="flex flex-wrap items-center gap-3">
      <div class="flex items-center gap-2 text-sm text-muted-foreground">
        <Filter class="h-4 w-4" />
        <span>Filtrer par :</span>
      </div>
      
      <Select v-model="selectedStudent">
        <SelectTrigger class="w-48">
          <SelectValue placeholder="Tous les élèves" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="__all__">Tous les élèves</SelectItem>
          <SelectItem v-for="student in students" :key="student.id" :value="student.id">
            {{ student.name }}
          </SelectItem>
        </SelectContent>
      </Select>

      <Button
        v-if="(selectedStudent && selectedStudent !== '__all__') || selectedSeverity"
        variant="ghost"
        size="sm"
        @click="clearFilters"
      >
        Effacer les filtres
      </Button>
    </div>

    <!-- Loading -->
    <div v-if="pending" class="space-y-4">
      <Card v-for="i in 3" :key="i">
        <CardContent class="pt-6">
          <Skeleton class="h-6 w-3/4 mb-3" />
          <Skeleton class="h-4 w-1/2" />
        </CardContent>
      </Card>
    </div>

    <!-- Empty State -->
    <Card v-else-if="weaknesses.length === 0" class="py-12">
      <CardContent class="flex flex-col items-center text-center">
        <div class="p-4 rounded-full bg-green-100 dark:bg-green-900/30 mb-4">
          <Icon name="i-lucide-check-circle" class="h-8 w-8 text-green-600" />
        </div>
        <h3 class="text-lg font-medium mb-2">Aucune lacune détectée</h3>
        <p class="text-muted-foreground max-w-sm">
          {{ selectedStudent || selectedSeverity 
            ? 'Aucun résultat pour ces critères.' 
            : 'Tous vos élèves progressent bien. Continuez ainsi !' 
          }}
        </p>
      </CardContent>
    </Card>

    <!-- Weaknesses List -->
    <div v-else class="space-y-4">
      <Card
        v-for="weakness in weaknesses"
        :key="weakness.id"
        :class="['border-l-4', getSeverityConfig(weakness.severity).cardClass]"
      >
        <CardContent class="pt-6">
          <div class="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
            <div class="flex-1">
              <div class="flex flex-wrap items-center gap-2 mb-2">
                <span
                  :class="['px-2 py-1 text-xs font-medium rounded border', getSeverityConfig(weakness.severity).class]"
                >
                  {{ getSeverityConfig(weakness.severity).label }}
                </span>
                <span class="text-sm text-muted-foreground">
                  Détecté le {{ formatDate(weakness.detectedAt) }}
                </span>
              </div>

              <h3 class="font-medium text-lg mb-2">{{ weakness.competencyName }}</h3>
              <p class="text-muted-foreground mb-4">{{ weakness.description }}</p>

              <div class="flex items-center gap-2">
                <Avatar class="h-6 w-6">
                  <AvatarFallback class="text-xs">
                    {{ weakness.studentName?.split(' ').map((n: string) => n[0]).join('') }}
                  </AvatarFallback>
                </Avatar>
                <span class="text-sm">{{ weakness.studentName }}</span>
              </div>
            </div>

            <div class="flex flex-col gap-2 sm:items-end">
              <Button
                @click="router.push(`/lessons?competency=${weakness.competencyId}`)"
              >
                <BookOpen class="h-4 w-4 mr-2" />
                Voir les leçons
              </Button>
              <Button
                variant="outline"
                size="sm"
                @click="router.push(`/analytics/competencies?student=${weakness.studentId}`)"
              >
                Voir toutes les compétences
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  </div>
</template>
