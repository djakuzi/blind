<script setup lang="ts">
import { useStaticLocale } from '@/app/features/locale/composables/useStaticLocale';
import { useOrientationProvider } from '@/app/overlay/orientation/composables/useOrientationProvider';
import WidgetOrientation from '@/app/overlay/orientation/widgets/WidgetOrientation.vue';

const locale = useStaticLocale(['orientation']);
const orientation = useOrientationProvider();
</script>

<template>
  <WidgetOrientation
    :is-visible="orientation.isVisible.value"
    :title="locale.orientation.title"
    :description="locale.orientation.description"
  />
</template>
