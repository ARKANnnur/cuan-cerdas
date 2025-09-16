<script lang="ts" setup>
import exp from '@/components/exp.vue';
</script>
<template>
  <ClientOnly>
    <template #default><exp /></template>
    <template #fallback><div>Loading...</div></template>
  </ClientOnly>
</template>
