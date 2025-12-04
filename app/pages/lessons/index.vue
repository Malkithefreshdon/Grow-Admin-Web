<script setup lang="ts">
import { BookOpen, Clock, Search, Filter, UserPlus } from 'lucide-vue-next'
import { toast } from 'vue-sonner'

definePageMeta({
  layout: 'default',
})

const route = useRoute()
const competencyFilter = ref(route.query.competency as string || '')
const searchQuery = ref('')

const { data: lessonsData, pending } = await useFetch('/api/lessons', {
  query: computed(() => ({
    competency: competencyFilter.value || undefined,
  })),
})

const lessons = computed(() => {
  let result = lessonsData.value?.lessons || []
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(l => 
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

// Fetch students for assignment
const { data: workspaceData } = await useFetch('/api/workspaces/ws-1')
const students = computed(() => workspaceData.value?.students || [])

const selectedStudents = ref<string[]>([])

const openAssignDialog = (lesson: any) => {
  selectedLesson.value = lesson
  selectedStudents.value = []
  showAssignDialog.value = true
}

const handleAssign = async () => {
  if (selectedStudents.value.length === 0) {
    toast.error('Sélectionnez au moins un élève')
    return
  }

  assignLoading.value = true

  try {
    // Simulate assigning to multiple students
    for (const studentId of selectedStudents.value) {
      await $fetch('/api/lessons/assign', {
        method: 'POST',
        body: {
          lessonId: selectedLesson.value.id,
          studentId,
        },
      })
    }

    toast.success('Leçon assignée avec succès', {
      description: `Assignée à ${selectedStudents.value.length} élève(s)`,
    })

    showAssignDialog.value = false
  } catch (error: any) {
    toast.error(error.message || 'Erreur lors de l\'assignation')
  } finally {
    assignLoading.value = false
  }
}
</script>

<template>
  <div class="w-full flex flex-col gap-6">
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h2 class="text-2xl font-bold tracking-tight flex items-center gap-2">
          <BookOpen class="h-6 w-6 text-primary" />
          Catalogue de Leçons
        </h2>
        <p class="text-muted-foreground">
          Explorez et assignez des leçons adaptées aux besoins des élèves
        </p>
      </div>
    </div>

    <!-- Search and Filters -->
    <Card>
      <CardContent class="pt-6">
        <div class="flex flex-wrap gap-4">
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
              <Filter class="h-4 w-4 mr-2" />
              <SelectValue placeholder="Compétence" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">Toutes les compétences</SelectItem>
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
      </CardContent>
    </Card>

    <!-- Lessons Grid -->
    <div v-if="pending" class="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      <Card v-for="i in 6" :key="i" class="p-6">
        <Skeleton class="h-32 w-full mb-4 rounded-lg" />
        <Skeleton class="h-6 w-3/4 mb-2" />
        <Skeleton class="h-4 w-1/2" />
      </Card>
    </div>

    <div v-else-if="lessons.length === 0" class="text-center py-12">
      <BookOpen class="h-12 w-12 text-muted-foreground mx-auto mb-4" />
      <h3 class="text-lg font-semibold mb-2">Aucune leçon trouvée</h3>
      <p class="text-muted-foreground">
        Essayez de modifier vos critères de recherche
      </p>
    </div>

    <div v-else class="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      <Card
        v-for="lesson in lessons"
        :key="lesson.id"
        class="overflow-hidden hover:shadow-lg transition-shadow group"
      >
        <!-- Thumbnail -->
        <div class="h-32 bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
          <BookOpen class="h-12 w-12 text-primary/60" />
        </div>

        <CardHeader class="pb-2">
          <div class="flex items-start justify-between gap-2">
            <CardTitle class="text-lg line-clamp-2">{{ lesson.title }}</CardTitle>
          </div>
          <div class="flex items-center gap-2 text-sm text-muted-foreground">
            <Badge variant="secondary">{{ lesson.subject }}</Badge>
            <Badge variant="outline">{{ lesson.level }}</Badge>
          </div>
        </CardHeader>

        <CardContent class="pb-2">
          <p class="text-sm text-muted-foreground line-clamp-2 mb-3">
            {{ lesson.description }}
          </p>
          <div class="flex items-center gap-4 text-sm text-muted-foreground">
            <div class="flex items-center gap-1">
              <Clock class="h-4 w-4" />
              <span>{{ lesson.duration }} min</span>
            </div>
          </div>
        </CardContent>

        <CardFooter class="pt-2">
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
          <Label class="mb-3 block">Sélectionnez les élèves</Label>
          <div class="space-y-2 max-h-64 overflow-y-auto">
            <div
              v-for="student in students"
              :key="student.id"
              class="flex items-center space-x-3 p-2 rounded-lg hover:bg-muted cursor-pointer"
              @click="selectedStudents.includes(student.id) 
                ? selectedStudents = selectedStudents.filter(id => id !== student.id)
                : selectedStudents.push(student.id)"
            >
              <Checkbox
                :checked="selectedStudents.includes(student.id)"
                @update:checked="(val) => val 
                  ? selectedStudents.push(student.id)
                  : selectedStudents = selectedStudents.filter(id => id !== student.id)"
              />
              <Avatar class="h-8 w-8">
                <AvatarImage :src="student.avatar" />
                <AvatarFallback>{{ student.name.split(' ').map((n: string) => n[0]).join('') }}</AvatarFallback>
              </Avatar>
              <div class="flex-1">
                <p class="text-sm font-medium">{{ student.name }}</p>
                <p class="text-xs text-muted-foreground">{{ student.grade }}</p>
              </div>
              <Badge v-if="student.status === 'pending'" variant="secondary">En attente</Badge>
            </div>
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
            Assigner à {{ selectedStudents.length }} élève(s)
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
