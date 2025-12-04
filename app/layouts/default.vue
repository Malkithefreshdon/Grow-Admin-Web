<script setup lang="ts">
</script>

<template>
  <SidebarProvider>
    <LayoutAppSidebar />
    <SidebarInset>
      <LayoutHeader />
      <div class="flex flex-col flex-1">
        <!-- Padding responsive et largeur max pour lisibilité -->
        <div class="@container/main p-4 md:p-6 lg:p-8 grow">
          <div class="mx-auto max-w-7xl">
            <slot />
          </div>
        </div>
      </div>
    </SidebarInset>
  </SidebarProvider>
</template>

<style scoped>

</style>
