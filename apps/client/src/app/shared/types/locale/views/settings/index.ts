export interface LocaleViewSettings {
  index: {
    ui: {
      reset: string;
      accessibilityLabel: string;
      interface: {
        title: string;
        theme: string;
        scale: string;
        language: string;
        changeLanguage: string;
      };
      sound: {
        title: string;
        saveError: string;
      };
      screen: {
        title: string;
        fullscreen: string;
        fullscreenError: string;
      };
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
