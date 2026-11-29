<script setup lang="ts">
import AppFlex from '@/app/shared/components/atoms/block/AppFlex.vue';
import AppPosition from '@/app/shared/components/atoms/layer/AppPosition.vue';
import AppIcon from '@/app/shared/components/elements/media/AppIcon.vue';
import AppTitle from '@/app/shared/components/elements/typography/AppTitle.vue';
import AppText from '@/app/shared/components/elements/typography/AppText.vue';

interface Props {
  isVisible: boolean;
  title: string;
  description: string;
}

defineProps<Props>();
</script>

<template>
  <Teleport to="body">
    <AppPosition
      :is-show="isVisible"
      class="widget-orientation"
      data-app-orientation-root
      role="dialog"
      aria-modal="true"
      :aria-label="title"
      tabindex="-1"
      type="fixed"
      layer="blocking"
      :position="{
        top: 0,
        right: 0,
        bottom: 0,
        left: 0,
      }"
    >
      <AppFlex class="widget-orientation__content" direction="column" align="center" :gap="8" width="100%" max-width="140rem">
        <AppIcon group="orientation" icon="rotateDevice" width="42rem" height="42rem" />
        <AppTitle :text="title" color="text-primary" font-size="xxl" />
        <AppText :text="description" color="text-secondary" font-size="2xl" />
      </AppFlex>
    </AppPosition>
  </Teleport>
</template>

<style scoped>
.widget-orientation {
  display: grid;
  place-items: center;
  padding: var(--app-safe-area-top) var(--app-safe-area-right) var(--app-safe-area-bottom) var(--app-safe-area-left);
  overflow: auto;
  overscroll-behavior: contain;
  background: var(--app-color-background);
}

.widget-orientation__content {
  text-align: center;
  overflow-wrap: anywhere;
}
</style>
