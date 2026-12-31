export interface LocaleViewMenu {
  index: {
    ui: {
      header: {
        controls: string;
        connection: string;
        settings: string;
      };
      matchSetup: {
        accessibilityLabel: string;
        itemAccessibilityLabel: string;
        players: string;
        connection: string;
      };
    };
    modals: {
      controls: {
        browse: string;
        confirm: string;
        backButton: string;
        drag: string;
        hold: string;
        swipe: string;
        holdCard: string;
      };
      onlineEntry: { title: string; create: string; quickMatch: string; demo: string };
      joinSession: {
        steps: {
          connection: {
            title: string;
          };
          lobby: {
            title: string;
          };
        };
        code: string;
        demoDevice: string;
        demo: string;
        join: string;
      };
    };
  };
}
