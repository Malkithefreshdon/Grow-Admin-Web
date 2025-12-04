<script setup lang="ts">
import { useSidebar } from '~/components/ui/sidebar'

const { isMobile } = useSidebar()
const { workspaces, currentWorkspace, selectWorkspace, fetchWorkspaces } = useWorkspace()
const router = useRouter()

// Fetch workspaces on mount
onMounted(async () => {
  if (workspaces.value.length === 0) {
    await fetchWorkspaces()
  }
})

const handleSelectWorkspace = async (workspaceId: string) => {
  await selectWorkspace(workspaceId)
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
            <div class="aspect-square size-8 flex items-center justify-center rounded-lg bg-gradient-to-br from-[#6D4BFF] to-[#4B2FCC] text-white">
              <Icon name="i-lucide-graduation-cap" class="size-4" />
            </div>
            <div class="grid flex-1 text-left text-sm leading-tight">
              <span class="truncate font-semibold">
                Grow Learning
              </span>
              <span class="truncate text-xs">
                {{ currentWorkspace?.name || 'Sélectionner un workspace' }}
              </span>
            </div>
            <Icon name="i-lucide-chevrons-up-down" class="ml-auto" />
          </SidebarMenuButton>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          class="min-w-56 w-[--radix-dropdown-menu-trigger-width] rounded-lg"
          align="start"
          :side="isMobile ? 'bottom' : 'right'"
        >
          <DropdownMenuLabel class="text-xs text-muted-foreground">
            Workspaces
          </DropdownMenuLabel>
          <DropdownMenuItem
            v-for="workspace in workspaces"
            :key="workspace.id"
            class="gap-2 p-2"
            :class="currentWorkspace?.id === workspace.id && 'bg-accent'"
            @click="handleSelectWorkspace(workspace.id)"
          >
            <div class="size-6 flex items-center justify-center border rounded-sm">
              <Icon
                :name="workspace.type === 'class' ? 'i-lucide-school' : workspace.type === 'tutoring' ? 'i-lucide-user' : 'i-lucide-home'"
                class="size-4 shrink-0"
              />
            </div>
            <div class="flex-1">
              <p class="text-sm font-medium">{{ workspace.name }}</p>
              <p class="text-xs text-muted-foreground">{{ workspace.studentCount }} élèves</p>
            </div>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem class="gap-2 p-2" @click="router.push('/workspaces')">
            <div class="size-6 flex items-center justify-center border rounded-md bg-background">
              <Icon name="i-lucide-plus" class="size-4" />
            </div>
            <div class="text-muted-foreground font-medium">
              Gérer les workspaces
            </div>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </SidebarMenuItem>
  </SidebarMenu>
</template>
