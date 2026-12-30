import type { iPlatformSubscription } from '../../../type';
import { HelperAudio } from '../helpers/audio.helper';
import type {
  iAudioAdapter,
  iAudioLoopOptions,
  iAudioLoopVolumeOptions,
  iAudioOutput,
  iAudioPlayOptions,
  tAudioOutputCallback,
  iAudioPreloadResource,
  iAudioResource,
  tAudioCompleteCallback,
} from '../type';

type tAudioDataLoader = (src: string) => Promise<ArrayBuffer>;

interface iWebAudioResource {
  buffer: AudioBuffer;
}

interface iWebAudioLoopSource {
  source: AudioBufferSourceNode;
  gain: GainNode;
}

export function createWebAudioEngine(loadAudioData: tAudioDataLoader): iAudioAdapter {
  let audioContext: AudioContext | undefined;
  let masterGain: GainNode | undefined;
  let onOutput: tAudioOutputCallback | undefined;
  let stopWatchingOutput: (() => void) | undefined;

  function watchOutput(context: AudioContext, callback: tAudioOutputCallback) {
    const devices = navigator.mediaDevices;
    let revision = 0;

    async function refresh() {
      const request = ++revision;
      const sink = 'sinkId' in context ? context.sinkId : '';
      if (typeof sink !== 'string') {
        callback({ outputDevice: null, outputRoute: 'none' });
        return;
      }

      let outputDevice: string | null = null;
      try {
        const list = await devices?.enumerateDevices();
        const device = list?.find((item) => item.kind === 'audiooutput' && item.deviceId === (sink || 'default'));
        outputDevice = device?.label || null;
      } catch {
        // Device labels may be unavailable without media permissions.
      }

      if (request === revision) callback({ outputDevice, outputRoute: sink ? 'selected' : 'default' });
    }

    context.addEventListener('sinkchange', refresh);
    devices?.addEventListener('devicechange', refresh);
    void refresh();

    return () => {
      revision++;
      context.removeEventListener('sinkchange', refresh);
      devices?.removeEventListener('devicechange', refresh);
    };
  }

  const resources = new Map<string, iWebAudioResource>();
  const activeSources = new Map<string, Set<AudioBufferSourceNode>>();
  const loopSources = new Map<string, iWebAudioLoopSource>();
  const completeCallbacks = new Set<tAudioCompleteCallback>();

  function getAudioContext() {
    if (audioContext && audioContext.state !== 'closed') {
      return audioContext;
    }

    if (typeof AudioContext === 'undefined') {
      throw new Error('Web Audio API is not available');
    }

    try {
      audioContext = new AudioContext({
        latencyHint: 'interactive',
      });
    } catch {
      audioContext = new AudioContext();
    }

    stopWatchingOutput?.();
    if (onOutput) stopWatchingOutput = watchOutput(audioContext, onOutput);

    masterGain = audioContext.createGain();
    masterGain.connect(audioContext.destination);

    return audioContext;
  }

  function readOutputLatencyMs() {
    if (audioContext?.state !== 'running') return null;

    const latency = audioContext.outputLatency;
    return Number.isFinite(latency) && latency > 0 ? latency * 1000 : null;
  }

  function getMasterGain() {
    getAudioContext();

    if (!masterGain) {
      throw new Error('Web Audio master gain is not available');
    }

    return masterGain;
  }

  function getResource(audio: iAudioResource) {
    const resource = resources.get(audio.id);

    if (!resource) {
      throw new Error(`Audio resource is not preloaded: ${audio.id}`);
    }

    return resource;
  }

  function stopSource(source: AudioBufferSourceNode) {
    try {
      source.stop();
    } catch {
      return;
    }
  }

  function stopActiveSources(id: string) {
    const sources = activeSources.get(id);

    if (!sources) {
      return;
    }

    activeSources.delete(id);

    for (const source of sources) {
      stopSource(source);
    }
  }

  function stopLoopSource(id: string) {
    const loop = loopSources.get(id);

    if (!loop) {
      return;
    }

    loopSources.delete(id);
    stopSource(loop.source);
  }

  async function createSource(audio: iAudioResource, options: iAudioPlayOptions, isLoop: boolean, diagnostics?: iAudioOutput) {
    const startedAt = diagnostics ? performance.now() : 0;
    let resumeMs = 0;
    const resource = getResource(audio);
    const context = getAudioContext();

    if (context.state === 'suspended') {
      const resumeStartedAt = diagnostics ? performance.now() : 0;
      await context.resume();
      if (diagnostics) resumeMs = performance.now() - resumeStartedAt;
    }

    if (context.state !== 'running') {
      throw new Error('Web Audio context is not running');
    }

    const source = context.createBufferSource();
    const gain = context.createGain();

    source.buffer = resource.buffer;
    source.loop = isLoop;

    const volume = HelperAudio.normalizeVolume(audio.volume) * HelperAudio.normalizeVolume(options.volume);
    const offset = Math.min(HelperAudio.normalizeTime(options.time), resource.buffer.duration);
    const delay = HelperAudio.normalizeTime(options.delay);

    gain.gain.setValueAtTime(volume, context.currentTime);
    source.connect(gain);
    gain.connect(getMasterGain());

    source.addEventListener(
      'ended',
      () => {
        if (isLoop) {
          if (loopSources.get(audio.id)?.source === source) {
            loopSources.delete(audio.id);
          }
        } else {
          const sources = activeSources.get(audio.id);

          sources?.delete(source);

          if (sources?.size === 0) {
            activeSources.delete(audio.id);
          }

          for (const callback of completeCallbacks) {
            callback(audio.id);
          }
        }

        source.disconnect();
        gain.disconnect();
      },
      { once: true },
    );

    if (isLoop) {
      loopSources.set(audio.id, {
        source,
        gain,
      });
    } else {
      const sources = activeSources.get(audio.id) ?? new Set<AudioBufferSourceNode>();

      sources.add(source);
      activeSources.set(audio.id, sources);
    }

    source.start(context.currentTime + delay, offset);

    if (diagnostics) {
      console.debug(`[Audio] ${audio.id}`, {
        engine: 'WebAudio',
        ...diagnostics,
        isLoop,
        preparationMs: performance.now() - startedAt - resumeMs,
        resumeMs,
        scheduledDelayMs: delay * 1000,
        contextState: context.state,
        sampleRate: context.sampleRate,
        baseLatencyMs: context.baseLatency == null ? null : context.baseLatency * 1000,
        outputLatencyMs: readOutputLatencyMs(),
      });
    }
  }

  return {
    async getOutputLatency() {
      return { value: readOutputLatencyMs() };
    },

    subscribeOutput(callback) {
      onOutput = callback;
      if (audioContext) stopWatchingOutput = watchOutput(audioContext, callback);

      return {
        unsubscribe() {
          stopWatchingOutput?.();
          stopWatchingOutput = undefined;
          onOutput = undefined;
        },
      };
    },

    async activate() {
      const context = getAudioContext();

      if (context.state === 'suspended') {
        await context.resume();
      }

      return {
        isHandled: context.state === 'running',
      };
    },

    async preloadResource(audio: iAudioPreloadResource) {
      const context = getAudioContext();
      const data = await loadAudioData(audio.src);
      const buffer = await context.decodeAudioData(data);

      resources.set(audio.id, {
        buffer,
      });
    },

    playResource(audio, options, diagnostics) {
      return createSource(audio, options, false, diagnostics);
    },

    startLoop(audio, options: iAudioLoopOptions, diagnostics) {
      if (loopSources.has(audio.id)) {
        return Promise.resolve();
      }

      return createSource(audio, options, true, diagnostics);
    },

    async setLoopVolume(audio: iAudioResource, options: iAudioLoopVolumeOptions) {
      const loop = loopSources.get(audio.id);

      if (!loop) {
        return;
      }

      const context = getAudioContext();
      const volume = HelperAudio.normalizeVolume(audio.volume) * HelperAudio.normalizeVolume(options.volume);
      const duration = HelperAudio.normalizeTime(options.duration);
      const now = context.currentTime;

      loop.gain.gain.cancelScheduledValues(now);
      loop.gain.gain.setValueAtTime(loop.gain.gain.value, now);

      if (duration > 0) {
        loop.gain.gain.linearRampToValueAtTime(volume, now + duration);
        return;
      }

      loop.gain.gain.setValueAtTime(volume, now);
    },

    async stopResource(assetId) {
      stopActiveSources(assetId);
      stopLoopSource(assetId);
    },

    async subscribeComplete(callback: tAudioCompleteCallback): Promise<iPlatformSubscription> {
      completeCallbacks.add(callback);

      return {
        unsubscribe() {
          completeCallbacks.delete(callback);
        },
      };
    },

    async destroy() {
      for (const id of [...activeSources.keys()]) {
        stopActiveSources(id);
      }

      for (const id of [...loopSources.keys()]) {
        stopLoopSource(id);
      }

      resources.clear();
      completeCallbacks.clear();

      const context = audioContext;

      audioContext = undefined;
      masterGain = undefined;

      if (context && context.state !== 'closed') {
        await context.close();
      }
    },
  };
}
