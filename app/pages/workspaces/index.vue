<script setup lang="ts">
import { Plus, Users, Folder, Clock, ChevronRight } from 'lucide-vue-next'

definePageMeta({
  layout: 'default',
})

const { workspaces, fetchWorkspaces, selectWorkspace, loading } = useWorkspace()
const router = useRouter()

// Fetch workspaces on mount
await fetchWorkspaces()

// Dialog state for creating workspace
const showCreateDialog = ref(false)
const newWorkspace = ref({
  name: '',
  type: 'class' as 'class' | 'tutoring' | 'family',
  description: '',
})

const workspaceTypes = [
  { value: 'class', label: 'Classe', icon: 'i-lucide-school' },
  { value: 'tutoring', label: 'Tutorat', icon: 'i-lucide-user' },
  { value: 'family', label: 'Famille', icon: 'i-lucide-home' },
]

const handleSelectWorkspace = async (id: string) => {
  await selectWorkspace(id)
  router.push(`/workspaces/${id}`)
}

const handleCreateWorkspace = async () => {
  // In real implementation, this would call the API
  showCreateDialog.value = false
  newWorkspace.value = { name: '', type: 'class', description: '' }
}

const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}
</script>

<template>
  <div class="w-full flex flex-col gap-6">
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h2 class="text-2xl font-bold tracking-tight">Workspaces</h2>
        <p class="text-muted-foreground">
          Gérez vos classes, groupes de tutorat et élèves
        </p>
      </div>
      <Dialog v-model:open="showCreateDialog">
        <DialogTrigger as-child>
          <Button>
            <Plus class="mr-2 h-4 w-4" />
            Nouveau Workspace
          </Button>
        </DialogTrigger>
        <DialogContent class="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Créer un nouveau workspace</DialogTitle>
            <DialogDescription>
              Créez un espace pour suivre vos élèves
            </DialogDescription>
          </DialogHeader>
          <div class="grid gap-4 py-4">
            <div class="grid gap-2">
              <Label for="name">Nom du workspace</Label>
              <Input
                id="name"
                v-model="newWorkspace.name"
                placeholder="Ex: Classe 2nde B"
              />
            </div>
            <div class="grid gap-2">
              <Label>Type</Label>
              <RadioGroup v-model="newWorkspace.type" class="grid grid-cols-3 gap-2">
                <div v-for="type in workspaceTypes" :key="type.value">
                  <RadioGroupItem
                    :value="type.value"
                    :id="type.value"
                    class="peer sr-only"
                  />
                  <Label
                    :for="type.value"
                    class="flex flex-col items-center justify-center rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary cursor-pointer"
                  >
                    <Icon :name="type.icon" class="h-5 w-5 mb-2" />
                    <span class="text-sm">{{ type.label }}</span>
                  </Label>
                </div>
              </RadioGroup>
            </div>
            <div class="grid gap-2">
              <Label for="description">Description (optionnel)</Label>
              <Textarea
                id="description"
                v-model="newWorkspace.description"
                placeholder="Décrivez ce workspace..."
                rows="3"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" @click="showCreateDialog = false">
              Annuler
            </Button>
            <Button @click="handleCreateWorkspace" :disabled="!newWorkspace.name">
              Créer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>

    <!-- Workspaces Grid -->
    <div v-if="loading" class="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      <Card v-for="i in 3" :key="i" class="p-6">
        <Skeleton class="h-6 w-3/4 mb-4" />
        <Skeleton class="h-4 w-1/2 mb-2" />
        <Skeleton class="h-4 w-1/3" />
      </Card>
    </div>

    <div v-else-if="workspaces.length === 0" class="flex flex-col items-center justify-center py-12 text-center">
      <Folder class="h-12 w-12 text-muted-foreground mb-4" />
      <h3 class="text-lg font-semibold">Aucun workspace</h3>
      <p class="text-muted-foreground mb-4">
        Créez votre premier workspace pour commencer
      </p>
      <Button @click="showCreateDialog = true">
        <Plus class="mr-2 h-4 w-4" />
        Créer un workspace
      </Button>
    </div>

    <div v-else class="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      <Card
        v-for="workspace in workspaces"
        :key="workspace.id"
        class="cursor-pointer hover:border-primary hover:shadow-md transition-all group"
        @click="handleSelectWorkspace(workspace.id)"
      >
        <CardHeader class="pb-3">
          <div class="flex items-start justify-between">
            <div class="flex items-center gap-3">
              <div class="p-2 rounded-lg bg-primary/10">
                <Icon
                  :name="workspace.type === 'class' ? 'i-lucide-school' : workspace.type === 'tutoring' ? 'i-lucide-user' : 'i-lucide-home'"
                  class="h-5 w-5 text-primary"
                />
              </div>
              <div>
                <CardTitle class="text-lg">{{ workspace.name }}</CardTitle>
                <Badge variant="secondary" class="mt-1">
                  {{ workspace.type === 'class' ? 'Classe' : workspace.type === 'tutoring' ? 'Tutorat' : 'Famille' }}
                </Badge>
              </div>
            </div>
            <ChevronRight class="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
          </div>
        </CardHeader>
        <CardContent>
          <p v-if="workspace.description" class="text-sm text-muted-foreground mb-4 line-clamp-2">
            {{ workspace.description }}
          </p>
          <div class="flex items-center gap-4 text-sm text-muted-foreground">
            <div class="flex items-center gap-1">
              <Users class="h-4 w-4" />
              <span>{{ workspace.studentCount }} élève{{ workspace.studentCount > 1 ? 's' : '' }}</span>
            </div>
            <div class="flex items-center gap-1">
              <Clock class="h-4 w-4" />
              <span>{{ formatDate(workspace.updatedAt) }}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  </div>
</template>
