<script setup lang="ts">
import { useSidebar } from '~/components/ui/sidebar'

const { isMobile } = useSidebar()
const router = useRouter()
const { workspaces, currentWorkspace, selectWorkspace, fetchWorkspaces } = useWorkspace()

// Fetch workspaces on mount
onMounted(async () => {
  if (workspaces.value.length === 0) {
    await fetchWorkspaces()
  }
})

const handleSelectWorkspace = async (workspaceId: string) => {
  await selectWorkspace(workspaceId)
}

const getWorkspaceIcon = (type: string) => {
  switch (type) {
    case 'class': return 'i-lucide-school'
    case 'tutoring': return 'i-lucide-user'
    case 'family': return 'i-lucide-home'
    default: return 'i-lucide-folder'
  }
}
</script>

<template>
  <SidebarMenu>
    <SidebarMenuItem>
      <DropdownMenu>
        <DropdownMenuTrigger as-child>
          <SidebarMenuButton
            size="lg"
            class="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
          >
            <div class="aspect-square size-8 flex items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Icon name="i-lucide-graduation-cap" class="size-4" />
            </div>
            <div class="grid flex-1 text-left text-sm leading-tight">
              <span class="truncate font-medium">
                Grow Learning
              </span>
              <span class="truncate text-xs text-muted-foreground">
                {{ currentWorkspace?.name || 'Sélectionner un espace' }}
              </span>
            </div>
            <Icon name="i-lucide-chevrons-up-down" class="ml-auto size-4 text-muted-foreground" />
          </SidebarMenuButton>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          class="min-w-56 w-[--radix-dropdown-menu-trigger-width] rounded-lg"
          align="start"
          :side="isMobile ? 'bottom' : 'right'"
        >
          <DropdownMenuLabel class="text-xs text-muted-foreground font-normal">
            Mes espaces
          </DropdownMenuLabel>
          <DropdownMenuItem
            v-for="workspace in workspaces"
            :key="workspace.id"
            class="gap-3 p-2"
            :class="currentWorkspace?.id === workspace.id && 'bg-accent'"
            @click="handleSelectWorkspace(workspace.id)"
          >
            <div class="size-7 flex items-center justify-center rounded bg-muted">
              <Icon :name="getWorkspaceIcon(workspace.type)" class="size-4 text-muted-foreground" />
            </div>
            <div class="flex-1 min-w-0">
              <p class="text-sm font-medium truncate">{{ workspace.name }}</p>
              <p class="text-xs text-muted-foreground">{{ workspace.studentCount }} élève{{ workspace.studentCount > 1 ? 's' : '' }}</p>
            </div>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem class="gap-3 p-2" @click="router.push('/workspaces')">
            <div class="size-7 flex items-center justify-center rounded border border-dashed">
              <Icon name="i-lucide-plus" class="size-4 text-muted-foreground" />
            </div>
            <span class="text-sm text-muted-foreground">Gérer les espaces</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </SidebarMenuItem>
  </SidebarMenu>
</template>
