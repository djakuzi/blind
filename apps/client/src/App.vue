<script setup lang="ts">
import { RouterView } from 'vue-router';
import ProviderOnlineEntry from '@/app/providers/ProviderOnlineEntry.vue';
import ProviderSessionJoin from '@/app/providers/ProviderSessionJoin.vue';
import ProviderDialog from '@/app/providers/ProviderDialog.vue';
import ProviderOrientation from '@/app/providers/ProviderOrientation.vue';
import ProviderLoaderApp from '@/app/providers/ProviderLoaderApp.vue';
import ProviderCursor from '@/app/providers/ProviderCursor.vue';
import '@/app/shared/styles/index.css';
import { useSetupLifecycle } from '@/core/app/setup/lifecycle/useSetupLifecycle';
import { PlatformRuntime } from '@/core/platform';

const setup = useSetupLifecycle();
const isMobileDevice = PlatformRuntime.isMobileDevice();
</script>

<template>
  <ProviderCursor>
    <RouterView v-if="setup.isReady.value" key="app-router" />
    <ProviderSessionJoin v-if="setup.isReady.value" />
    <ProviderOnlineEntry v-if="setup.isReady.value" />
    <ProviderDialog v-if="setup.isReady.value" />
    <ProviderLoaderApp />
    <ProviderOrientation v-if="isMobileDevice" />
  </ProviderCursor>
</template>
