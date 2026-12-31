import { computed, toValue } from 'vue';
import type { MaybeRefOrGetter } from 'vue';
import type { iGameMode } from '@/app/domain/game/models/GameMode.model';
import type { iGameModeOption } from '@/app/domain/game/models/GameModeOption.model';
import type { Locale } from '@/app/shared/types/locale';
import type { iAppSegmentedCardOption } from '@/app/shared/components/ui/control/AppSegmentedCard.vue';
import { useGameModeStore } from '@/app/stores/gameMode/gameMode.store';

export function useMatchPlayerOptions(
  mode: MaybeRefOrGetter<iGameMode>,
  selectedPlayerOptionKey: MaybeRefOrGetter<string>,
  localePlayers: MaybeRefOrGetter<Locale['game']['playerOptions']>,
) {
  const gameModeStore = useGameModeStore();

  function resolvePlayerOption(key: string): iGameModeOption | null {
    if (!toValue(mode).keyOptions.includes(key)) {
      return null;
    }

    return gameModeStore.options?.[key] ?? null;
  }

  const resolvedPlayerOptions = computed(() =>
    toValue(mode)
      .keyOptions.map(resolvePlayerOption)
      .filter((option): option is iGameModeOption => option !== null),
  );

  const selectedPlayerOption = computed(
    () => resolvePlayerOption(toValue(selectedPlayerOptionKey)) ?? resolvedPlayerOptions.value[0] ?? null,
  );

  const playerOptions = computed<iAppSegmentedCardOption[]>(() => {
    const labels = toValue(localePlayers);

    return resolvedPlayerOptions.value.map((option) => {
      const label = labels[option.key];

      if (!label) throw new Error(`Missing player option label: ${option.key}`);

      return { value: option.key, label, image: option.icon };
    });
  });

  return {
    resolvePlayerOption,
    resolvedPlayerOptions,
    selectedPlayerOption,
    playerOptions,
  };
}
