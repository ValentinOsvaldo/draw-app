<script setup lang="ts">
const colorMode = useColorMode()

const isDark = computed(() => colorMode.value === 'dark')

const toggleColorMode = () => {
  colorMode.preference = colorMode.value === 'dark' ? 'light' : 'dark'
}
</script>

<template>
  <div class="h-screen w-screen flex flex-col">
    <!-- Dark Mode Toggle -->
    <div class="fixed top-4 right-4 z-50">
      <ClientOnly>
        <UButton
          :icon="isDark ? 'i-lucide-moon' : 'i-lucide-sun'"
          color="neutral"
          variant="soft"
          size="lg"
          @click="toggleColorMode"
        />
      </ClientOnly>
    </div>

    <!-- Page Content -->
    <slot />
  </div>
</template>
