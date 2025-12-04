<script setup lang="ts">
// Rediriger /analytics vers /analytics/progression
definePageMeta({
  layout: 'default',
})

const router = useRouter()

onMounted(() => {
  router.replace('/analytics/progression')
})
</script>

<template>
  <div class="flex items-center justify-center min-h-[50vh]">
    <div class="text-center">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4" />
      <p class="text-muted-foreground">Redirection...</p>
    </div>
  </div>
</template>
