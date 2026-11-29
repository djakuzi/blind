<script setup lang="ts">
import { ref, watch } from 'vue';
import { useLocale } from '@/app/features/locale/composables/useLocale';
import { useHeaderActions } from '@/app/layouts/composables/common/useHeaderActions';
import { useLayoutHeader } from '@/app/layouts/composables/common/useLayoutHeader';
import AppFlex from '@/app/shared/components/atoms/block/AppFlex.vue';
import AppButton from '@/app/shared/components/ui/button/AppButton.vue';
import AppLogo from '@/app/shared/components/ui/logo/AppLogo.vue';

interface Props {
  actionsKey: string | symbol | undefined;
}

defineProps<Props>();

const commonLocale = useLocale((locale) => locale.common);
const { actions } = useHeaderActions();
const { hasLayoutBack, hasLayoutExit, hasLayoutLogo } = useLayoutHeader();

const emit = defineEmits<{
  exit: [];
  back: [];
}>();

const actionArea = ref<HTMLElement | null>(null);
const actionPositions = new WeakMap<HTMLElement, { right: number; top: number; width: number; height: number }>();

function captureActionPositions() {
  const group = actionArea.value?.querySelector<HTMLElement>('.layout-header__actions');
  if (!group) return;

  const groupRect = group.getBoundingClientRect();
  for (const element of group.querySelectorAll<HTMLElement>('.layout-header__action')) {
    if (element.inert) continue;

    const rect = element.getBoundingClientRect();
    actionPositions.set(element, {
      right: groupRect.right - rect.right,
      top: rect.top - groupRect.top,
      width: rect.width,
      height: rect.height,
    });
  }
}

// Capture geometry before the TransitionGroup patches its children.
watch([actions, hasLayoutBack, hasLayoutExit], captureActionPositions, { flush: 'pre' });

function deactivateLeavingGroup(element: Element) {
  if (element instanceof HTMLElement) element.inert = true;
}

function handleActionBeforeLeave(element: Element) {
  if (!(element instanceof HTMLElement)) return;

  element.inert = true;
  const position = actionPositions.get(element);
  if (!position) return;

  Object.assign(element.style, {
    position: 'absolute',
    right: `${position.right}px`,
    top: `${position.top}px`,
    width: `${position.width}px`,
    height: `${position.height}px`,
    transform: 'none',
  });
}
</script>

<template>
  <header class="layout-header">
    <AppFlex align="center" justify="between" :gap="4" width="100%">
      <AppFlex align="center" :gap="4">
        <Transition name="layout-header-logo">
          <AppLogo v-if="hasLayoutLogo" size="small" />
        </Transition>
      </AppFlex>

      <div ref="actionArea" class="layout-header__action-area">
        <Transition name="layout-header-action-set" mode="out-in" @before-leave="deactivateLeavingGroup">
          <div v-if="actionsKey !== undefined" :key="actionsKey" class="layout-header__action-set">
            <TransitionGroup
              name="layout-header-action"
              tag="div"
              class="layout-header__actions"
              @before-leave="handleActionBeforeLeave"
            >
              <div
                v-for="action in actions"
                :key="`action:${action.key}`"
                class="layout-header__action"
                :class="{ 'layout-header__action--icon': action.icon }"
              >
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
              </div>

              <div v-if="hasLayoutExit" key="navigation:exit" class="layout-header__action layout-header__action--icon">
                <AppButton
                  variant="danger"
                  :options-icon="{ group: 'exit', icon: 'exit' }"
                  size="small"
                  :aria-label="commonLocale.navigation.exit"
                  @click="emit('exit')"
                />
              </div>

              <div v-else-if="hasLayoutBack" key="navigation:back" class="layout-header__action layout-header__action--icon">
                <AppButton
                  variant="danger"
                  :options-icon="{ group: 'back', icon: 'backArrow' }"
                  size="small"
                  :aria-label="commonLocale.navigation.back"
                  @click="emit('back')"
                />
              </div>
            </TransitionGroup>
          </div>
        </Transition>
      </div>
    </AppFlex>
  </header>
</template>

<style scoped>
.layout-header {
  --cp-layout-header-control-size: calc(var(--app-font-size-lg) + var(--app-padding-4) * 2 + var(--app-border-width-medium) * 2);

  display: flex;
  align-items: center;
  width: 100%;
  padding: var(--app-safe-area-vertical) var(--app-safe-area-horizontal) var(--app-space-5);
}

.layout-header__action-area {
  display: flex;
  flex: 1 1 0;
  align-items: center;
  justify-content: flex-end;
  min-width: 0;
  min-height: var(--cp-layout-header-control-size);
}

.layout-header__action-set {
  width: 100%;
  min-width: 0;
}

.layout-header__actions {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  min-width: 0;
  min-height: var(--cp-layout-header-control-size);
  gap: var(--app-space-3);
}

.layout-header__action {
  display: flex;
  flex: 0 1 auto;
  min-width: 0;
}

.layout-header__action--icon {
  flex-shrink: 0;
}

.layout-header-action-set-enter-active {
  transition: opacity var(--app-motion-duration-medium) var(--app-motion-ease-default);
}

.layout-header-action-set-leave-active {
  transition: opacity var(--app-motion-duration-fast) var(--app-motion-ease-default);
  pointer-events: none;
}

.layout-header-action-set-enter-from,
.layout-header-action-set-leave-to {
  opacity: 0;
}

.layout-header__actions :deep(.layout-header-action-move) {
  transition: transform var(--app-motion-duration-medium) var(--app-motion-ease-enter);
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
  .layout-header-action-set-enter-active,
  .layout-header-action-set-leave-active,
  .layout-header__actions :deep(.layout-header-action-move),
  .layout-header :deep(.layout-header-logo-enter-active),
  .layout-header :deep(.layout-header-logo-leave-active),
  .layout-header__actions :deep(.layout-header-action-enter-active),
  .layout-header__actions :deep(.layout-header-action-leave-active) {
    transition: none;
  }
}
</style>
