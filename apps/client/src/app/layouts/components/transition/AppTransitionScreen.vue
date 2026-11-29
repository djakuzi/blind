<script setup lang="ts">
const emit = defineEmits<{
  beforeEnter: [];
}>();
</script>

<template>
  <div class="app-transition-screen">
    <Transition name="app-transition-screen-view" mode="out-in" @before-enter="emit('beforeEnter')">
      <slot />
    </Transition>
  </div>
</template>

<style>
.app-transition-screen {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  width: 100%;
  min-width: 0;
  min-height: 0;
  perspective: 1000px;
  perspective-origin: center;
}

.app-transition-screen > * {
  flex: 1 1 auto;
  width: 100%;
  min-width: 0;
  min-height: 0;
}

.app-transition-screen-view-enter-active,
.app-transition-screen-view-leave-active {
  transform-origin: center;
  backface-visibility: hidden;
  transition:
    opacity 230ms var(--app-motion-ease-default),
    transform 230ms var(--app-motion-ease-enter);
  will-change: opacity, transform;
}

.app-transition-screen-view-enter-from {
  opacity: 0;
  transform: translateZ(70px) scale(1.05);
}

.app-transition-screen-view-enter-to {
  opacity: 1;
  transform: translateZ(0) scale(1);
}

.app-transition-screen-view-leave-from {
  opacity: 1;
  transform: translateZ(0) scale(1);
}

.app-transition-screen-view-leave-to {
  opacity: 0;
  transform: translateZ(-90px) scale(0.94);
}

@media (prefers-reduced-motion: reduce) {
  .app-transition-screen-view-enter-active,
  .app-transition-screen-view-leave-active {
    transition: none;
  }

  .app-transition-screen-view-enter-from,
  .app-transition-screen-view-enter-to,
  .app-transition-screen-view-leave-from,
  .app-transition-screen-view-leave-to {
    opacity: 1;
    transform: none;
  }
}
</style>
