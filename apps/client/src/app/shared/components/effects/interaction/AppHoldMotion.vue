<script setup lang="ts">
import { computed, inject } from 'vue';
import { usePrefersReducedMotion } from '@/app/shared/composables/system/usePrefersReducedMotion';
import { FILL_CONTEXT } from '@/app/shared/context/fill/fill.context';

export interface PropsAppHoldMotion {
  isActive?: boolean;
}

const props = withDefaults(defineProps<PropsAppHoldMotion>(), {
  isActive: false,
});

const hold = inject(FILL_CONTEXT, null);
const prefersReducedMotion = usePrefersReducedMotion();

const motionStyle = computed(() => {
  if (!props.isActive || prefersReducedMotion.value) {
    return undefined;
  }

  const progress = hold?.progressRatio.value ?? 0;
  const phase = progress * Math.PI * 11;
  const amplitude = Math.min(1, progress * 5) * (0.025 + 0.075 * progress);
  const kickProgress = Math.min(1, progress / 0.23);
  const kick = Math.sin(kickProgress * Math.PI) * (1 - kickProgress);
  const x = Math.sin(phase) * amplitude;
  const y = Math.sin(phase * 1.45) * amplitude * 0.65 - kick * 0.16;
  const rotation = Math.sin(phase * 0.84) * amplitude * 7 - kick * 0.8;
  const scale = 1 + progress * 0.025 + kick * 0.018;

  return {
    '--cp-hold-motion-transform': `translate3d(${x}rem, ${y}rem, 0) rotate(${rotation}deg) scale(${scale})`,
  };
});
</script>

<template>
  <div class="app-hold-motion" :class="{ 'app-hold-motion--active': isActive }">
    <div class="app-hold-motion__content" :style="motionStyle">
      <slot />
    </div>
  </div>
</template>

<style scoped>
.app-hold-motion__content {
  transform: var(--cp-hold-motion-transform, none);
  transition: transform var(--app-motion-duration-fast) var(--app-motion-ease-default);
}

.app-hold-motion--active .app-hold-motion__content {
  transition: none;
  will-change: transform;
}

@media (prefers-reduced-motion: reduce) {
  .app-hold-motion__content {
    transform: none;
    transition: none;
  }

  .app-hold-motion--active .app-hold-motion__content {
    will-change: auto;
  }
}
</style>
