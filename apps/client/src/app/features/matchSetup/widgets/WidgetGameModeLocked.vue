<script setup lang="ts">
import { computed } from 'vue';
import type { iGameMode } from '@/app/domain/game/models/GameMode.model';
import type { Locale } from '@/app/shared/types/locale';
import AppFlex from '@/app/shared/components/atoms/block/AppFlex.vue';
import AppText from '@/app/shared/components/elements/typography/AppText.vue';
import AppTitle from '@/app/shared/components/elements/typography/AppTitle.vue';

export interface PropsWidgetGameModeLocked {
  mode: iGameMode;
  localeMode: Locale['game']['modes'][iGameMode['key']];
}

const props = defineProps<PropsWidgetGameModeLocked>();

const locked = computed(() => {
  if (!props.localeMode.locked) throw new Error(`Missing locked mode text: ${props.mode.key}`);

  return props.localeMode.locked;
});
</script>

<template>
  <AppFlex class="widget-game-mode-locked" direction="column" align="center" justify="center" width="100%" :gap="4" role="status">
    <AppTitle :text="locked.title" tag="h3" color="error-text" font-size="xl" font-weight="medium" />

    <AppText
      class="widget-game-mode-locked__description"
      :text="locked.description"
      color="text-secondary"
      font-size="md"
      font-weight="medium"
      :uppercase="true"
      :ellipsis="true"
      :max-lines="2"
    />
  </AppFlex>
</template>

<style scoped>
.widget-game-mode-locked {
  min-width: 0;
  text-align: center;
}

.widget-game-mode-locked__description {
  max-width: min(70rem, 90%);
}
</style>
