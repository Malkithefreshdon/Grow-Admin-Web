<script setup lang="ts">
import { ChevronRight, ChevronDown, Circle } from 'lucide-vue-next'

definePageMeta({
  layout: 'default',
})

const route = useRoute()
const studentId = computed(() => route.query.student as string | undefined)

const { data: treeData, pending } = await useFetch('/api/analytics/competency-tree', {
  query: { studentId },
})

const tree = computed(() => treeData.value?.tree)

// Expanded state tracking
const expandedNodes = ref<Set<string>>(new Set(['root', 'algebra', 'geometry', 'functions', 'statistics']))

const toggleNode = (nodeId: string) => {
  if (expandedNodes.value.has(nodeId)) {
    expandedNodes.value.delete(nodeId)
  } else {
    expandedNodes.value.add(nodeId)
  }
}

const getStatusClass = (status: string) => {
  switch (status) {
    case 'mastered': return 'grow-status-mastered'
    case 'in_progress': return 'grow-status-in-progress'
    case 'weak': return 'grow-status-weak'
    case 'not_started': return 'grow-status-not-started'
    default: return 'grow-status-not-started'
  }
}

const getStatusLabel = (status: string) => {
  switch (status) {
    case 'mastered': return 'Maîtrisé'
    case 'in_progress': return 'En cours'
    case 'weak': return 'Lacune'
    case 'not_started': return 'Non commencé'
    default: return 'Inconnu'
  }
}

const getProgressColor = (progress: number) => {
  if (progress >= 75) return 'bg-green-500'
  if (progress >= 50) return 'bg-yellow-500'
  if (progress >= 25) return 'bg-orange-500'
  return 'bg-red-500'
}
</script>

<template>
  <div class="w-full flex flex-col gap-6">
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h2 class="text-2xl font-bold tracking-tight">Arbre de Compétences</h2>
        <p class="text-muted-foreground">
          {{ studentId ? 'Progression individuelle' : 'Progression moyenne du groupe' }}
        </p>
      </div>
      <div class="flex items-center gap-4 text-sm">
        <div class="flex items-center gap-2">
          <div class="w-3 h-3 rounded-full bg-green-500" />
          <span>Maîtrisé</span>
        </div>
        <div class="flex items-center gap-2">
          <div class="w-3 h-3 rounded-full bg-yellow-500" />
          <span>En cours</span>
        </div>
        <div class="flex items-center gap-2">
          <div class="w-3 h-3 rounded-full bg-red-500" />
          <span>Lacune</span>
        </div>
        <div class="flex items-center gap-2">
          <div class="w-3 h-3 rounded-full bg-gray-400" />
          <span>Non commencé</span>
        </div>
      </div>
    </div>

    <!-- Loading State -->
    <Card v-if="pending" class="p-8">
      <div class="flex items-center justify-center">
        <Spinner class="h-8 w-8" />
      </div>
    </Card>

    <!-- Tree Visualization -->
    <Card v-else-if="tree" class="overflow-hidden">
      <CardContent class="p-0">
        <div class="p-4 border-b bg-muted/30">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-3">
              <div class="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Icon name="i-lucide-graduation-cap" class="h-5 w-5 text-primary" />
              </div>
              <div>
                <h3 class="font-semibold">{{ tree.name }}</h3>
                <p class="text-sm text-muted-foreground">{{ tree.description }}</p>
              </div>
            </div>
            <div class="flex items-center gap-4">
              <div class="text-right">
                <p class="text-sm text-muted-foreground">Progression globale</p>
                <p class="text-2xl font-bold">{{ tree.progress }}%</p>
              </div>
              <div class="w-24 h-3 bg-muted rounded-full overflow-hidden">
                <div
                  :class="['h-full rounded-full transition-all', getProgressColor(tree.progress)]"
                  :style="{ width: `${tree.progress}%` }"
                />
              </div>
            </div>
          </div>
        </div>

        <!-- Tree Nodes -->
        <div class="divide-y">
          <template v-for="node in tree.children" :key="node.id">
            <!-- Parent Node -->
            <div class="group">
              <div
                class="flex items-center gap-3 p-4 hover:bg-muted/50 cursor-pointer transition-colors"
                @click="toggleNode(node.id)"
              >
                <button class="p-1 rounded hover:bg-muted">
                  <ChevronDown
                    v-if="expandedNodes.has(node.id)"
                    class="h-4 w-4 text-muted-foreground"
                  />
                  <ChevronRight v-else class="h-4 w-4 text-muted-foreground" />
                </button>
                
                <div
                  :class="['px-2 py-1 rounded text-xs font-medium', getStatusClass(node.status)]"
                >
                  {{ getStatusLabel(node.status) }}
                </div>
                
                <div class="flex-1">
                  <p class="font-medium">{{ node.name }}</p>
                  <p class="text-sm text-muted-foreground">{{ node.description }}</p>
                </div>
                
                <div class="flex items-center gap-3">
                  <div class="w-20 h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      :class="['h-full rounded-full', getProgressColor(node.progress)]"
                      :style="{ width: `${node.progress}%` }"
                    />
                  </div>
                  <span class="text-sm text-muted-foreground w-10 text-right">
                    {{ node.progress }}%
                  </span>
                </div>
              </div>

              <!-- Child Nodes -->
              <div v-if="expandedNodes.has(node.id) && node.children?.length" class="bg-muted/20">
                <div
                  v-for="child in node.children"
                  :key="child.id"
                  class="flex items-center gap-3 p-4 pl-14 hover:bg-muted/30 transition-colors border-t border-muted"
                >
                  <Circle class="h-2 w-2 text-muted-foreground" />
                  
                  <div
                    :class="['px-2 py-1 rounded text-xs font-medium', getStatusClass(child.status)]"
                  >
                    {{ getStatusLabel(child.status) }}
                  </div>
                  
                  <div class="flex-1">
                    <p class="font-medium text-sm">{{ child.name }}</p>
                  </div>
                  
                  <div class="flex items-center gap-3">
                    <div class="w-16 h-2 bg-muted rounded-full overflow-hidden">
                      <div
                        :class="['h-full rounded-full', getProgressColor(child.progress)]"
                        :style="{ width: `${child.progress}%` }"
                      />
                    </div>
                    <span class="text-sm text-muted-foreground w-10 text-right">
                      {{ child.progress }}%
                    </span>
                  </div>

                  <!-- Quick action for weak competencies -->
                  <Button
                    v-if="child.status === 'weak'"
                    variant="outline"
                    size="sm"
                    @click.stop="$router.push(`/lessons?competency=${child.id}`)"
                  >
                    Voir leçons
                  </Button>
                </div>
              </div>
            </div>
          </template>
        </div>
      </CardContent>
    </Card>
  </div>
</template>
