<script setup lang="ts">
import type { NavMenu } from '~/types/nav'
import { navMenu, navMenuBottom } from '@/constants/menus'

const { metaSymbol } = useShortcuts()

const openCommand = ref(false)
const router = useRouter()

defineShortcuts({
  Meta_K: () => openCommand.value = true,
})

// Flatten all navigation items for search
const allNavItems = computed(() => {
  const items: { title: string; link: string; icon?: string }[] = []
  
  navMenu.forEach((nav: NavMenu) => {
    nav.items.forEach((item: any) => {
      if (item.link) {
        items.push({ title: item.title, link: item.link, icon: item.icon })
      }
      if (item.children) {
        item.children.forEach((child: any) => {
          if (child.link) {
            items.push({ title: child.title, link: child.link, icon: child.icon })
          }
        })
      }
    })
  })
  
  navMenuBottom.forEach((item: any) => {
    if (item.link) {
      items.push({ title: item.title, link: item.link, icon: item.icon })
    }
  })
  
  return items
})

function handleSelectLink(link: string) {
  router.push(link)
  openCommand.value = false
}
</script>

<template>
  <SidebarMenuButton as-child tooltip="Rechercher">
    <Button variant="outline" size="sm" class="text-xs" @click="openCommand = !openCommand">
      <Icon name="i-lucide-search" />
      <span class="font-normal group-data-[collapsible=icon]:hidden">Rechercher</span>
      <div class="ml-auto flex items-center space-x-0.5 group-data-[collapsible=icon]:hidden">
        <Kbd>{{ metaSymbol }}</Kbd>
        <Kbd>K</Kbd>
      </div>
    </Button>
  </SidebarMenuButton>

  <CommandDialog v-model:open="openCommand">
    <CommandInput placeholder="Rechercher une page..." />
    <CommandList>
      <CommandEmpty>Aucun résultat.</CommandEmpty>
      <CommandGroup heading="Navigation">
        <CommandItem
          v-for="nav in allNavItems"
          :key="nav.link"
          :value="nav.title"
          class="gap-2"
          @select="handleSelectLink(nav.link)"
        >
          <Icon v-if="nav.icon" :name="nav.icon" class="h-4 w-4" />
          {{ nav.title }}
        </CommandItem>
      </CommandGroup>
    </CommandList>
  </CommandDialog>
</template>

<style scoped>

</style>
