export interface LocaleViewSettings {
  index: {
    ui: {
      reset: string;
      interface: string;
      theme: string;
      scale: string;
      sound: string;
      soundSaveError: string;
      screen: string;
      fullscreen: string;
      fullscreenError: string;
      language: string;
      accessibilityLabel: string;
      changeLanguage: string;
    };
    modals: {
      reset: {
        title: string;
        description: string;
        retryTitle: string;
        retryDescription: string;
      };
      changeLanguage: {
        title: string;
        searchPlaceholder: string;
        emptyText: string;
        loading: string;
        loadError: string;
      };
    };
  };
}
