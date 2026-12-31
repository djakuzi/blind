export interface LocaleViewSandbox {
  index: {
    ui: LocaleSandboxUi;
  };
}

export interface LocaleSandboxUi {
  title: string;
  menu: string;
  example: string;
  unavailable: string;
  sections: {
    render: string;
    physics: string;
    ecs: string;
    loop: string;
    arena: string;
  };
  shared: {
    primitives: string;
    shapes: {
      box: string;
      sphere: string;
      plane: string;
    };
    clear: string;
  };
  render: {
    model: string;
    scene: string;
    camera: {
      title: string;
      perspective: string;
      top: string;
    };
    light: {
      title: string;
      left: string;
      right: string;
    };
    texture: string;
    hints: {
      model: string;
      primitives: string;
    };
    restore: string;
  };
  ecs: {
    entities: string;
    hint: string;
    create: string;
    remove: string;
    ids: string;
    empty: string;
  };
  simulation: {
    physics: {
      hint: string;
      blocked: string;
    };
    loop: {
      hint: string;
    };
    arena: {
      hint: string;
      directions: {
        up: string;
        down: string;
        left: string;
        right: string;
      };
    };
    contacts: string;
    tick: string;
    speed: string;
    pause: string;
    resume: string;
    step: string;
    restart: string;
  };
}
