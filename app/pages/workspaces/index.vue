<script setup lang="ts">
import { Plus, Users, Folder, ChevronRight } from 'lucide-vue-next'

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
  { value: 'class', label: 'Classe', description: 'Pour une classe scolaire', icon: 'i-lucide-school' },
  { value: 'tutoring', label: 'Tutorat', description: 'Pour un accompagnement personnalisé', icon: 'i-lucide-user' },
  { value: 'family', label: 'Famille', description: 'Pour un suivi familial', icon: 'i-lucide-home' },
]

const handleSelectWorkspace = async (id: string) => {
  await selectWorkspace(id)
  router.push(`/workspaces/${id}`)
}

const handleCreateWorkspace = async () => {
  showCreateDialog.value = false
  newWorkspace.value = { name: '', type: 'class', description: '' }
}

const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

const getTypeLabel = (type: string) => {
  const t = workspaceTypes.find(wt => wt.value === type)
  return t?.label || type
}
</script>

<template>
  <div class="w-full flex flex-col gap-6">
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div>
        <h1 class="text-2xl font-semibold tracking-tight">Mes espaces</h1>
        <p class="text-muted-foreground mt-1">
          Sélectionnez un espace pour voir les élèves et leur progression
        </p>
      </div>
      <Dialog v-model:open="showCreateDialog">
        <DialogTrigger as-child>
          <Button>
            <Plus class="mr-2 h-4 w-4" />
            Nouvel espace
          </Button>
        </DialogTrigger>
        <DialogContent class="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Créer un nouvel espace</DialogTitle>
            <DialogDescription>
              Un espace vous permet de regrouper des élèves et de suivre leur progression.
            </DialogDescription>
          </DialogHeader>
          <div class="grid gap-5 py-4">
            <div class="grid gap-2">
              <Label for="name">Nom de l'espace <span class="text-destructive">*</span></Label>
              <Input
                id="name"
                v-model="newWorkspace.name"
                placeholder="Ex : Classe de 2nde B"
              />
            </div>
            
            <div class="grid gap-3">
              <Label>Type d'espace</Label>
              <RadioGroup v-model="newWorkspace.type" class="grid gap-2">
                <div v-for="type in workspaceTypes" :key="type.value">
                  <RadioGroupItem :value="type.value" :id="type.value" class="peer sr-only" />
                  <Label
                    :for="type.value"
                    class="flex items-center gap-4 p-4 rounded-lg border cursor-pointer hover:bg-accent transition-colors peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/5"
                  >
                    <div class="p-2 rounded-lg bg-muted">
                      <Icon :name="type.icon" class="h-5 w-5 text-muted-foreground" />
                    </div>
                    <div class="flex-1">
                      <p class="font-medium">{{ type.label }}</p>
                      <p class="text-sm text-muted-foreground">{{ type.description }}</p>
                    </div>
                  </Label>
                </div>
              </RadioGroup>
            </div>
            
            <div class="grid gap-2">
              <Label for="description">Description (optionnel)</Label>
              <Textarea
                id="description"
                v-model="newWorkspace.description"
                placeholder="Décrivez cet espace..."
                rows="2"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" @click="showCreateDialog = false">
              Annuler
            </Button>
            <Button @click="handleCreateWorkspace" :disabled="!newWorkspace.name.trim()">
              Créer l'espace
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      <Card v-for="i in 3" :key="i">
        <CardContent class="pt-6">
          <Skeleton class="h-6 w-3/4 mb-4" />
          <Skeleton class="h-4 w-1/2 mb-2" />
          <Skeleton class="h-4 w-1/3" />
        </CardContent>
      </Card>
    </div>

    <!-- Empty State -->
    <Card v-else-if="workspaces.length === 0" class="py-12">
      <CardContent class="flex flex-col items-center text-center">
        <div class="p-4 rounded-full bg-muted mb-4">
          <Folder class="h-8 w-8 text-muted-foreground" />
        </div>
        <h3 class="text-lg font-medium mb-2">Aucun espace créé</h3>
        <p class="text-muted-foreground mb-6 max-w-sm">
          Créez votre premier espace pour commencer à suivre vos élèves.
        </p>
        <Button @click="showCreateDialog = true">
          <Plus class="mr-2 h-4 w-4" />
          Créer un espace
        </Button>
      </CardContent>
    </Card>

    <!-- Workspaces List -->
    <div v-else class="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      <Card
        v-for="workspace in workspaces"
        :key="workspace.id"
        class="cursor-pointer hover:border-primary/50 transition-all group"
        @click="handleSelectWorkspace(workspace.id)"
      >
        <CardContent class="pt-6">
          <div class="flex items-start justify-between mb-4">
            <div class="flex items-center gap-3">
              <div class="p-2 rounded-lg bg-primary/10">
                <Icon
                  :name="workspace.type === 'class' ? 'i-lucide-school' : workspace.type === 'tutoring' ? 'i-lucide-user' : 'i-lucide-home'"
                  class="h-5 w-5 text-primary"
                />
              </div>
              <Badge variant="secondary">{{ getTypeLabel(workspace.type) }}</Badge>
            </div>
            <ChevronRight class="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
          </div>
          
          <h3 class="font-medium text-lg mb-1">{{ workspace.name }}</h3>
          <p v-if="workspace.description" class="text-sm text-muted-foreground mb-4 line-clamp-2">
            {{ workspace.description }}
          </p>
          
          <div class="flex items-center gap-4 text-sm text-muted-foreground pt-4 border-t">
            <div class="flex items-center gap-1.5">
              <Users class="h-4 w-4" />
              <span>{{ workspace.studentCount }} élève{{ workspace.studentCount > 1 ? 's' : '' }}</span>
            </div>
            <span class="text-xs">•</span>
            <span class="text-xs">Modifié le {{ formatDate(workspace.updatedAt) }}</span>
          </div>
        </CardContent>
      </Card>
    </div>
  </div>
</template>
