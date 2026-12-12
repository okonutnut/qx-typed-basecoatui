function installAppTheme(): void {
  const namespace = "sias.theme";
  const meta = qx.theme.manager.Meta.getInstance();
  const theme = (part: string) => qx.Theme.getByName(`${namespace}.${part}`);

  qx.Theme.define(`${namespace}.Color`, {
    extend: qx.theme.manager.Color.getInstance().getTheme(),
    colors: {
      "shell-canvas": "#f8fafc",
      "shell-surface": "#ffffff",
      "shell-text": "#18181b",
      "shell-muted": "#52525b",
      "shell-border": "#e4e4e7",
      "shell-danger": "#b91c1c",
      "showcase-surface": "#ffffff",
      "showcase-text": "#18181b",
      "showcase-muted": "#52525b",
      "showcase-border": "#d4d4d8",
      "showcase-accent": "#4338ca",
      "showcase-accent-hover": "#3730a3",
      "showcase-accent-pressed": "#312e81",
      "showcase-subtle": "#eef2ff",
      "showcase-disabled": "#f4f4f5",
    },
  });

  const border = { width: 1, style: "solid", color: "showcase-border" };
  const control = { ...border, radius: 8 };
  const focus = { shadowColor: "showcase-accent", shadowHorizontalLength: 0, shadowVerticalLength: 0, shadowBlurRadius: 0, shadowSpreadRadius: 2 };
  const primary = { ...control, color: "showcase-accent", backgroundColor: "showcase-accent" };
  const outline = { ...control, backgroundColor: "showcase-surface" };
  const buttonDecorations: IMap = {};
  for (const [variant, colors, borderStyle] of [
    ["primary", ["showcase-accent", "showcase-accent-hover", "showcase-accent-pressed"], primary],
    ["outline", ["showcase-surface", "showcase-subtle", "showcase-border"], outline],
  ] as const) {
    ["", "-hovered", "-pressed"].forEach((state, index) => {
      const id = `showcase-${variant}${state}`;
      const style = { ...borderStyle, backgroundColor: colors[index] };
      buttonDecorations[id] = { style };
      buttonDecorations[`${id}-focused`] = { style: { ...style, ...focus } };
    });
  }

  qx.Theme.define(`${namespace}.Decoration`, {
    extend: qx.theme.manager.Decoration.getInstance().getTheme(),
    decorations: {
      "showcase-card": { style: { ...border, radius: 12, backgroundColor: "showcase-surface" } },
      ...buttonDecorations,
      "showcase-control-disabled": { style: { ...outline, backgroundColor: "showcase-disabled" } },
      "shell-nav": { style: { ...control, color: "transparent" } },
      "shell-nav-focused": { style: { ...control, color: "showcase-accent" } },
    },
  });

  const buttonStyle = (variant: "primary" | "outline") => (states: IMap) => {
    const state = states.pressed ? "-pressed" : states.hovered ? "-hovered" : "";
    const focusState = states.focused ? "-focused" : "";
    return {
      decorator: states.disabled ? "showcase-control-disabled" : `showcase-${variant}${state}${focusState}`,
      minHeight: 44,
      padding: [8, 16],
    };
  };

  qx.Theme.define(`${namespace}.Appearance`, {
    extend: qx.theme.manager.Appearance.getInstance().getTheme(),
    appearances: {
      "shell-nav": {
        alias: "atom",
        include: "atom",
        style: (states: IMap) => ({
          decorator: states.focused ? "shell-nav-focused" : "shell-nav",
          backgroundColor: states.selected || states.pressed ? "showcase-subtle" : states.hovered ? "showcase-disabled" : "transparent",
          cursor: states.disabled ? "default" : "pointer",
          gap: 10,
          minHeight: 44,
          padding: [5, 7],
        }),
      },
      "shell-nav/label": {
        include: "atom/label",
        style: (states: IMap) => ({ textColor: states.disabled ? "showcase-muted" : "showcase-text" }),
      },
      "shell-nav/icon": {
        alias: "image",
        style: () => ({ scale: true, width: 18, height: 18 }),
      },
      "tabview-page/button/close-button": {
        alias: "atom",
        style: () => ({ show: "label", center: true, cursor: "pointer", minWidth: 20, minHeight: 20 }),
      },
      "tabview-page/button/close-button/label": {
        style: () => ({ textColor: AppColors.primary(), font: "bold" }),
      },
      "showcase-card": { style: () => ({ decorator: "showcase-card", padding: 20 }) },
      "showcase-primary": { alias: "button", include: "button", style: buttonStyle("primary") },
      "showcase-primary/label": {
        include: "atom/label",
        style: (states: IMap) => ({ textColor: states.disabled ? "showcase-muted" : "showcase-surface" }),
      },
      "showcase-outline": { alias: "button", include: "button", style: buttonStyle("outline") },
      "showcase-outline/label": {
        include: "atom/label",
        style: (states: IMap) => ({ textColor: states.disabled ? "showcase-muted" : "showcase-text" }),
      },
      "showcase-textfield": {
        alias: "textfield",
        include: "textfield",
        style: (states: IMap) => ({
          decorator: states.disabled ? "showcase-control-disabled" : states.focused ? "showcase-outline-focused" : "showcase-outline",
          textColor: states.showingPlaceholder ? "showcase-muted" : "showcase-text",
          minHeight: 44,
          padding: [8, 12],
        }),
      },
    },
  });

  qx.Theme.define(`${namespace}.Meta`, {
    extend: meta.getTheme(),
    meta: { color: theme("Color"), decoration: theme("Decoration"), appearance: theme("Appearance") },
  });
  meta.setTheme(theme("Meta"));
}
