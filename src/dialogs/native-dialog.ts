function showNativeDialog(options: {
  title: string;
  children: qx.ui.core.Widget;
  cancelLabel: string;
  continueLabel?: string;
  onContinue?: () => void;
}): void {
  const dialog = new qx.ui.window.Window(options.title);
  const height = Math.min(options.children.getSizeHint().height + 132, qx.bom.Viewport.getHeight() - 24);
  dialog.set({
    modal: true, movable: false, resizable: false, showMaximize: false,
    showMinimize: false, allowMaximize: false, contentPadding: 16,
    width: Math.min(500, qx.bom.Viewport.getWidth() - 24),
    height,
    maxHeight: height,
  });
  dialog.setLayout(new qx.ui.layout.VBox(12));
  const scroll = new qx.ui.container.Scroll();
  scroll.add(options.children);
  dialog.add(scroll, { flex: 1 });

  const actions = new qx.ui.container.Composite(new qx.ui.layout.HBox(8).set({ alignX: "right" }));
  const close = new qx.ui.form.Button(options.cancelLabel);
  close.setAppearance("showcase-outline");
  close.addListener("execute", () => dialog.close());
  actions.add(close);
  const onContinue = options.onContinue;
  if (onContinue) {
    const confirm = new qx.ui.form.Button(options.continueLabel);
    confirm.setAppearance("showcase-primary");
    confirm.addListener("execute", () => {
      dialog.close();
      onContinue();
    });
    actions.add(confirm);
  }
  dialog.add(actions);
  dialog.addListener("keypress", (event: qx.event.type.KeySequence) => {
    if (event.getKeyIdentifier() === "Escape") dialog.close();
  });
  dialog.addListenerOnce("close", () => dialog.destroy());
  dialog.open();
  dialog.center();
  close.focus();
}
