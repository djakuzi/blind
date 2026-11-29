<script setup lang="ts">
import AppFlex from '@/app/shared/components/atoms/block/AppFlex.vue';
import AppIcon from '@/app/shared/components/elements/media/AppIcon.vue';
import AppTitle from '@/app/shared/components/elements/typography/AppTitle.vue';
import AppText from '@/app/shared/components/elements/typography/AppText.vue';

interface Props {
  title: string;
  description: string;
}

defineProps<Props>();
</script>

<template>
  <AppFlex class="widget-orientation" direction="column" align="center" :gap="8" width="100%" max-width="140rem">
    <AppIcon group="orientation" icon="rotateDevice" width="42rem" height="42rem" />
    <AppTitle :text="title" color="text-primary" font-size="xxl" />
    <AppText :text="description" color="text-secondary" font-size="2xl" />
  </AppFlex>
</template>

<style scoped>
.widget-orientation {
  text-align: center;
  overflow-wrap: anywhere;
}
</style>
