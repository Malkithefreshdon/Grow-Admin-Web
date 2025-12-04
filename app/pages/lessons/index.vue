<script setup lang="ts">
import { BookOpen, Clock, Search, ArrowLeft, UserPlus, Check } from 'lucide-vue-next'
import { toast } from 'vue-sonner'

definePageMeta({
  layout: 'default',
})

const route = useRoute()
const router = useRouter()
const competencyFilter = ref(route.query.competency as string || '')
const searchQuery = ref('')

const { data: lessonsData, pending } = await useFetch('/api/lessons', {
  query: computed(() => ({
    competency: competencyFilter.value && competencyFilter.value !== '__all__' ? competencyFilter.value : undefined,
  })),
})

const lessons = computed(() => {
  let result = lessonsData.value?.lessons || []
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter((l: any) => 
      l.title.toLowerCase().includes(query) ||
      l.description.toLowerCase().includes(query)
    )
  }
  return result
})

// Assignment dialog
const showAssignDialog = ref(false)
const selectedLesson = ref<any>(null)
const assignLoading = ref(false)

// Fetch students
const { data: workspaceData } = await useFetch('/api/workspaces/ws-1')
const students = computed(() => workspaceData.value?.students || [])
const selectedStudents = ref<string[]>([])

const openAssignDialog = (lesson: any) => {
  selectedLesson.value = lesson
  selectedStudents.value = []
  showAssignDialog.value = true
}

const toggleStudent = (studentId: string) => {
  if (selectedStudents.value.includes(studentId)) {
    selectedStudents.value = selectedStudents.value.filter(id => id !== studentId)
  } else {
    selectedStudents.value.push(studentId)
  }
}

const handleAssign = async () => {
  if (selectedStudents.value.length === 0) return

  assignLoading.value = true

  try {
    for (const studentId of selectedStudents.value) {
      await $fetch('/api/lessons/assign', {
        method: 'POST',
        body: {
          lessonId: selectedLesson.value.id,
          studentId,
        },
      })
    }

    toast.success('Leçon assignée', {
      description: `Assignée à ${selectedStudents.value.length} élève${selectedStudents.value.length > 1 ? 's' : ''}`,
    })

    showAssignDialog.value = false
  } catch (error: any) {
    toast.error('Une erreur est survenue')
  } finally {
    assignLoading.value = false
  }
}

const competencyLabels: Record<string, string> = {
  factorisation: 'Factorisation',
  vectors: 'Vecteurs',
  variations: 'Variations',
  equations: 'Équations',
  probability: 'Probabilités',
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
          <h1 class="text-2xl font-semibold tracking-tight">Leçons</h1>
          <p class="text-muted-foreground mt-1">
            {{ competencyFilter ? `Leçons pour : ${competencyLabels[competencyFilter] || competencyFilter}` : 'Toutes les leçons disponibles' }}
          </p>
        </div>
      </div>
    </div>

    <!-- Search -->
    <div class="flex flex-wrap gap-3">
      <div class="relative flex-1 min-w-64">
        <Search class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          v-model="searchQuery"
          placeholder="Rechercher une leçon..."
          class="pl-10"
        />
      </div>
      
      <Select v-model="competencyFilter">
        <SelectTrigger class="w-48">
          <SelectValue placeholder="Toutes les compétences" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="__all__">Toutes les compétences</SelectItem>
          <SelectItem value="factorisation">Factorisation</SelectItem>
          <SelectItem value="vectors">Vecteurs</SelectItem>
          <SelectItem value="variations">Variations</SelectItem>
          <SelectItem value="equations">Équations</SelectItem>
          <SelectItem value="probability">Probabilités</SelectItem>
        </SelectContent>
      </Select>

      <Button
        v-if="competencyFilter || searchQuery"
        variant="ghost"
        @click="competencyFilter = ''; searchQuery = ''"
      >
        Effacer
      </Button>
    </div>

    <!-- Loading -->
    <div v-if="pending" class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <Card v-for="i in 6" :key="i">
        <CardContent class="pt-6">
          <Skeleton class="h-24 w-full mb-4 rounded-lg" />
          <Skeleton class="h-5 w-3/4 mb-2" />
          <Skeleton class="h-4 w-1/2" />
        </CardContent>
      </Card>
    </div>

    <!-- Empty State -->
    <Card v-else-if="lessons.length === 0" class="py-12">
      <CardContent class="flex flex-col items-center text-center">
        <div class="p-4 rounded-full bg-muted mb-4">
          <BookOpen class="h-8 w-8 text-muted-foreground" />
        </div>
        <h3 class="text-lg font-medium mb-2">Aucune leçon trouvée</h3>
        <p class="text-muted-foreground max-w-sm">
          Modifiez vos critères de recherche pour trouver des leçons.
        </p>
      </CardContent>
    </Card>

    <!-- Lessons Grid -->
    <div v-else class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <Card
        v-for="lesson in lessons"
        :key="lesson.id"
        class="overflow-hidden hover:shadow-md transition-shadow"
      >
        <!-- Visual Header -->
        <div class="h-24 bg-gradient-to-br from-primary/10 to-primary/5 flex items-center justify-center border-b">
          <BookOpen class="h-10 w-10 text-primary/40" />
        </div>

        <CardContent class="pt-4">
          <div class="flex items-center gap-2 mb-2">
            <Badge variant="secondary">{{ lesson.level }}</Badge>
            <div class="flex items-center gap-1 text-sm text-muted-foreground">
              <Clock class="h-3.5 w-3.5" />
              <span>{{ lesson.duration }} min</span>
            </div>
          </div>
          
          <h3 class="font-medium mb-2 line-clamp-2">{{ lesson.title }}</h3>
          <p class="text-sm text-muted-foreground line-clamp-2 mb-4">
            {{ lesson.description }}
          </p>
        </CardContent>

        <CardFooter class="pt-0">
          <Button class="w-full" @click="openAssignDialog(lesson)">
            <UserPlus class="h-4 w-4 mr-2" />
            Assigner
          </Button>
        </CardFooter>
      </Card>
    </div>

    <!-- Assignment Dialog -->
    <Dialog v-model:open="showAssignDialog">
      <DialogContent class="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Assigner la leçon</DialogTitle>
          <DialogDescription>
            {{ selectedLesson?.title }}
          </DialogDescription>
        </DialogHeader>

        <div class="py-4">
          <p class="text-sm font-medium mb-3">Sélectionnez les élèves</p>
          <div class="space-y-2 max-h-64 overflow-y-auto">
            <button
              v-for="student in students"
              :key="student.id"
              type="button"
              class="w-full flex items-center gap-3 p-3 rounded-lg border hover:bg-accent transition-colors text-left"
              :class="selectedStudents.includes(student.id) && 'border-primary bg-primary/5'"
              @click="toggleStudent(student.id)"
            >
              <div
                class="w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0"
                :class="selectedStudents.includes(student.id) ? 'bg-primary border-primary' : 'border-muted-foreground/30'"
              >
                <Check v-if="selectedStudents.includes(student.id)" class="h-3 w-3 text-white" />
              </div>
              <Avatar class="h-8 w-8">
                <AvatarImage :src="student.avatar" />
                <AvatarFallback>{{ student.name.split(' ').map((n: string) => n[0]).join('') }}</AvatarFallback>
              </Avatar>
              <div class="flex-1 min-w-0">
                <p class="text-sm font-medium truncate">{{ student.name }}</p>
                <p class="text-xs text-muted-foreground">{{ student.grade }}</p>
              </div>
            </button>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" @click="showAssignDialog = false">
            Annuler
          </Button>
          <Button
            :disabled="assignLoading || selectedStudents.length === 0"
            @click="handleAssign"
          >
            <Spinner v-if="assignLoading" class="mr-2 h-4 w-4" />
            Assigner ({{ selectedStudents.length }})
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
