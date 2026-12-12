class ThemeShowcasePage extends BasePage {
  constructor() {
    super();
    this.setLayout(new qx.ui.layout.VBox(16).set({ alignX: "center" }));
    this.setPadding(16);

    const card = new qx.ui.container.Composite(new qx.ui.layout.VBox(12));
    card.set({ appearance: "showcase-card", maxWidth: 560 });
    this.add(card);

    const heading = new qx.ui.basic.Label("Native qooxdoo theme");
    heading.set({ font: qx.bom.Font.fromConfig({ size: 24, bold: true }), textColor: "showcase-text" });
    heading.getContentElement().setAttributes({ role: "heading", "aria-level": "1" });
    card.add(heading);

    const guide = new qx.ui.basic.Label("Try the field and button states to preview the custom color, decoration, and appearance themes.");
    guide.set({ rich: true, wrap: true, textColor: "showcase-muted" });
    card.add(guide);

    const fieldLabel = new qx.ui.basic.Label("Display name");
    fieldLabel.set({ textColor: "showcase-text", marginTop: 8 });
    card.add(fieldLabel);

    const field = new qx.ui.form.TextField();
    field.set({ appearance: "showcase-textfield", placeholder: "Campus portal", minWidth: 0 });
    field.setAriaLabel("Display name");
    card.add(field);

    const actions = new qx.ui.container.Composite(new qx.ui.layout.Flow(8, 8));
    card.add(actions);

    const save = new qx.ui.form.Button("Save preview");
    save.setAppearance("showcase-primary");
    actions.add(save);

    const reset = new qx.ui.form.Button("Reset");
    reset.setAppearance("showcase-outline");
    actions.add(reset);

    const disabled = new qx.ui.form.Button("Unavailable");
    disabled.set({ appearance: "showcase-outline", enabled: false });
    disabled.getContentElement().setAttribute("aria-disabled", "true");
    actions.add(disabled);

    const status = new qx.ui.basic.Label();
    status.set({ wrap: true, minHeight: 20, textColor: "showcase-muted" });
    status.getContentElement().setAttribute("role", "status");
    card.add(status);

    save.addListener("execute", () => {
      const name = field.getValue()?.trim();
      status.setValue(name ? "Preview saved." : "Enter a display name first.");
      if (!name) field.focus();
    });
    reset.addListener("execute", () => {
      field.resetValue();
      status.setValue("Preview reset.");
    });
  }
}
