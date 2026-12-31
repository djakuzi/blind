export interface LocaleCommon {
  navigation: {
    back: string;
    exit: string;
    exitConfirmTitle: string;
  };
  actions: {
    yes: string;
    no: string;
    cancel: string;
    retry: string;
    close: string;
  };
  toggle: Record<'on' | 'off', string>;
}
