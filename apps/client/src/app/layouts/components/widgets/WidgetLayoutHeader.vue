<script setup lang="ts">
import { useLocale } from '@/app/features/locale/composables/useLocale';
import { useHeaderActions } from '@/app/layouts/composables/common/useHeaderActions';
import { useLayoutHeader } from '@/app/layouts/composables/common/useLayoutHeader';
import AppFlex from '@/app/shared/components/atoms/block/AppFlex.vue';
import AppButton from '@/app/shared/components/ui/button/AppButton.vue';
import AppLogo from '@/app/shared/components/ui/logo/AppLogo.vue';

const commonLocale = useLocale((locale) => locale.common);
const { actions } = useHeaderActions();
const { hasLayoutBack, hasLayoutExit, hasLayoutLogo } = useLayoutHeader();

const emit = defineEmits<{
  exit: [];
  back: [];
}>();
</script>

<template>
  <header class="layout-header">
    <AppFlex align="center" justify="between" :gap="4" width="100%">
      <AppFlex align="center" :gap="4">
        <Transition name="layout-header-logo">
          <AppLogo v-if="hasLayoutLogo" size="small" />
        </Transition>
      </AppFlex>

      <AppFlex align="center" :gap="3">
        <TransitionGroup name="layout-header-action" tag="div" class="layout-header__actions">
          <template v-for="action in actions" :key="`action:${action.key}`">
            <AppButton
              v-if="!action.icon"
              variant="secondary"
              size="small"
              v-bind="action.optionsButton"
              :options-text="{ text: action.text }"
              @click="action.onClick"
            />
            <AppButton
              v-else
              variant="secondary"
              :options-icon="action.icon"
              size="small"
              :aria-label="action.text"
              @click="action.onClick"
            />
          </template>
          <AppButton
            v-if="hasLayoutExit"
            key="navigation:exit"
            variant="danger"
            :options-icon="{ group: 'exit', icon: 'exit' }"
            size="small"
            :aria-label="commonLocale.navigation.exit"
            @click="emit('exit')"
          />

          <AppButton
            v-else-if="hasLayoutBack"
            key="navigation:back"
            variant="danger"
            :options-icon="{ group: 'back', icon: 'backArrow' }"
            size="small"
            :aria-label="commonLocale.navigation.back"
            @click="emit('back')"
          />
        </TransitionGroup>
      </AppFlex>
    </AppFlex>
  </header>
</template>

<style scoped>
.layout-header {
  --cp-layout-header-control-size: 6.5rem;

  display: flex;
  align-items: center;
  width: 100%;
  padding: var(--app-safe-area-vertical) var(--app-safe-area-horizontal) var(--app-space-5);
}

.layout-header__actions {
  display: flex;
  flex: 0 1 auto;
  align-items: center;
  justify-content: flex-end;
  min-width: 0;
  gap: var(--app-space-3);
}

.layout-header :deep(.layout-header-logo-enter-active),
.layout-header :deep(.layout-header-logo-leave-active),
.layout-header__actions :deep(.layout-header-action-enter-active),
.layout-header__actions :deep(.layout-header-action-leave-active) {
  transition: opacity var(--app-motion-duration-fast) var(--app-motion-ease-default);
}

.layout-header :deep(.layout-header-logo-enter-from),
.layout-header :deep(.layout-header-logo-leave-to),
.layout-header__actions :deep(.layout-header-action-enter-from),
.layout-header__actions :deep(.layout-header-action-leave-to) {
  opacity: 0;
}

@media (prefers-reduced-motion: reduce) {
  .layout-header :deep(.layout-header-logo-enter-active),
  .layout-header :deep(.layout-header-logo-leave-active),
  .layout-header__actions :deep(.layout-header-action-enter-active),
  .layout-header__actions :deep(.layout-header-action-leave-active) {
    transition: none;
  }
}
</style>
