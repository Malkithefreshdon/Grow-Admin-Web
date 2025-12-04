<script setup lang="ts">
import { ChevronRight, ChevronDown, ArrowLeft } from 'lucide-vue-next'

definePageMeta({
  layout: 'default',
})

const route = useRoute()
const router = useRouter()
const studentId = computed(() => route.query.student as string | undefined)

const { data: treeData, pending } = await useFetch('/api/analytics/competency-tree', {
  query: { studentId },
})

const tree = computed(() => treeData.value?.tree)

// All nodes expanded by default
const expandedNodes = ref<Set<string>>(new Set(['root', 'algebra', 'geometry', 'functions', 'statistics']))

const toggleNode = (nodeId: string) => {
  if (expandedNodes.value.has(nodeId)) {
    expandedNodes.value.delete(nodeId)
  } else {
    expandedNodes.value.add(nodeId)
  }
}

const getStatusConfig = (status: string) => {
  switch (status) {
    case 'mastered':
      return { label: 'Acquis', class: 'bg-green-100 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-400 dark:border-green-800' }
    case 'in_progress':
      return { label: 'En cours', class: 'bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-800' }
    case 'weak':
      return { label: 'À renforcer', class: 'bg-red-100 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800' }
    case 'not_started':
      return { label: 'Non commencé', class: 'bg-gray-100 text-gray-600 border-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:border-gray-700' }
    default:
      return { label: 'Inconnu', class: 'bg-gray-100 text-gray-600' }
  }
}

const getProgressColor = (progress: number) => {
  if (progress >= 75) return 'bg-green-500'
  if (progress >= 50) return 'bg-amber-500'
  if (progress >= 25) return 'bg-orange-500'
  return 'bg-red-500'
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
          <h1 class="text-2xl font-semibold tracking-tight">Compétences</h1>
          <p class="text-muted-foreground mt-1">
            {{ studentId ? 'Progression individuelle' : 'Vue d\'ensemble du groupe' }}
          </p>
        </div>
      </div>
      
      <!-- Legend -->
      <div class="flex flex-wrap items-center gap-3 text-sm">
        <div class="flex items-center gap-1.5">
          <div class="w-3 h-3 rounded-full bg-green-500" />
          <span class="text-muted-foreground">Acquis</span>
        </div>
        <div class="flex items-center gap-1.5">
          <div class="w-3 h-3 rounded-full bg-amber-500" />
          <span class="text-muted-foreground">En cours</span>
        </div>
        <div class="flex items-center gap-1.5">
          <div class="w-3 h-3 rounded-full bg-red-500" />
          <span class="text-muted-foreground">À renforcer</span>
        </div>
        <div class="flex items-center gap-1.5">
          <div class="w-3 h-3 rounded-full bg-gray-400" />
          <span class="text-muted-foreground">Non commencé</span>
        </div>
      </div>
    </div>

    <!-- Loading -->
    <Card v-if="pending">
      <CardContent class="py-12 flex items-center justify-center">
        <Spinner class="h-8 w-8" />
      </CardContent>
    </Card>

    <!-- Tree -->
    <Card v-else-if="tree">
      <!-- Overall Progress Header -->
      <div class="p-5 border-b bg-muted/30">
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-4">
            <div class="p-3 rounded-lg bg-primary/10">
              <Icon name="i-lucide-graduation-cap" class="h-6 w-6 text-primary" />
            </div>
            <div>
              <h2 class="font-medium text-lg">{{ tree.name }}</h2>
              <p class="text-sm text-muted-foreground">{{ tree.description }}</p>
            </div>
          </div>
          <div class="text-right">
            <p class="text-3xl font-semibold">{{ tree.progress }}%</p>
            <p class="text-sm text-muted-foreground">Progression globale</p>
          </div>
        </div>
        <div class="mt-4 h-2 bg-muted rounded-full overflow-hidden">
          <div
            :class="['h-full rounded-full transition-all', getProgressColor(tree.progress)]"
            :style="{ width: `${tree.progress}%` }"
          />
        </div>
      </div>

      <!-- Competency Nodes -->
      <div class="divide-y">
        <div v-for="node in tree.children" :key="node.id" class="group">
          <!-- Parent Node -->
          <button
            class="w-full flex items-center gap-4 p-5 hover:bg-muted/50 transition-colors text-left"
            @click="toggleNode(node.id)"
          >
            <div class="flex-shrink-0">
              <ChevronDown
                v-if="expandedNodes.has(node.id)"
                class="h-5 w-5 text-muted-foreground"
              />
              <ChevronRight v-else class="h-5 w-5 text-muted-foreground" />
            </div>
            
            <div class="flex-1 min-w-0">
              <div class="flex items-center gap-3 mb-1">
                <span class="font-medium">{{ node.name }}</span>
                <span
                  :class="['px-2 py-0.5 text-xs font-medium rounded border', getStatusConfig(node.status).class]"
                >
                  {{ getStatusConfig(node.status).label }}
                </span>
              </div>
              <p class="text-sm text-muted-foreground">{{ node.description }}</p>
            </div>
            
            <div class="flex items-center gap-3 flex-shrink-0">
              <div class="w-24 h-2 bg-muted rounded-full overflow-hidden">
                <div
                  :class="['h-full rounded-full', getProgressColor(node.progress)]"
                  :style="{ width: `${node.progress}%` }"
                />
              </div>
              <span class="text-sm font-medium w-10 text-right">{{ node.progress }}%</span>
            </div>
          </button>

          <!-- Child Nodes -->
          <div v-if="expandedNodes.has(node.id) && node.children?.length" class="bg-muted/20">
            <div
              v-for="child in node.children"
              :key="child.id"
              class="flex items-center gap-4 p-4 pl-14 border-t border-muted hover:bg-muted/30 transition-colors"
            >
              <div class="w-1.5 h-1.5 rounded-full bg-muted-foreground" />
              
              <div class="flex-1 min-w-0">
                <div class="flex items-center gap-3">
                  <span class="text-sm font-medium">{{ child.name }}</span>
                  <span
                    :class="['px-2 py-0.5 text-xs font-medium rounded border', getStatusConfig(child.status).class]"
                  >
                    {{ getStatusConfig(child.status).label }}
                  </span>
                </div>
              </div>
              
              <div class="flex items-center gap-3 flex-shrink-0">
                <div class="w-20 h-1.5 bg-muted rounded-full overflow-hidden">
                  <div
                    :class="['h-full rounded-full', getProgressColor(child.progress)]"
                    :style="{ width: `${child.progress}%` }"
                  />
                </div>
                <span class="text-sm text-muted-foreground w-10 text-right">{{ child.progress }}%</span>
              </div>

              <Button
                v-if="child.status === 'weak'"
                variant="outline"
                size="sm"
                @click.stop="router.push(`/lessons?competency=${child.id}`)"
              >
                Voir les leçons
              </Button>
            </div>
          </div>
        </div>
      </div>
    </Card>
  </div>
</template>
