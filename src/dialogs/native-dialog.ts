function createModalWindow(title: string): qx.ui.window.Window {
  const dialog = new qx.ui.window.Window(title);
  dialog.set({
    appearance: "shell-dialog", modal: true, movable: false, resizable: false,
    showMaximize: false, showMinimize: false, allowMaximize: false,
  });
  const close = dialog.getChildControl("close-button") as qx.ui.form.Button;
  setShellButtonIcon(close, "resource/app/icons/x.svg");
  close.set({ ariaLabel: `Close ${title}`, focusable: true });
  dialog.addListener("resize", () => dialog.center());
  dialog.addListener("keypress", (event: qx.event.type.KeySequence) => {
    if (event.getKeyIdentifier() === "Escape") {
      event.stopPropagation();
      dialog.close();
    }
  });
  return dialog;
}

function showNativeDialog(options: {
  title: string;
  content: string | qx.ui.core.Widget;
  cancelLabel: string;
  continueLabel?: string;
  onContinue?: () => void;
}): void {
  const dialog = createModalWindow(options.title);
  dialog.setContentPadding(8, 24, 24);
  dialog.set({
    width: Math.min(500, qx.bom.Viewport.getWidth() - 24),
    maxHeight: qx.bom.Viewport.getHeight() - 24,
  });
  dialog.setLayout(new qx.ui.layout.VBox(20));
  if (typeof options.content === "string") {
    dialog.add(new qx.ui.basic.Label(String(qx.bom.String.escape(options.content))).set({
      rich: true, wrap: true, textColor: AppColors.mutedForeground(),
    }));
  } else {
    const scroll = new qx.ui.container.Scroll();
    scroll.set({ height: options.content.getSizeHint().height, minHeight: 0 });
    scroll.add(options.content);
    dialog.add(scroll, { flex: 1 });
  }

  const actions = new qx.ui.container.Composite(new qx.ui.layout.HBox(8).set({ alignX: "right" }));
  const close = new qx.ui.form.Button(options.cancelLabel);
  close.setAppearance(options.onContinue ? "showcase-outline" : "showcase-primary");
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
  dialog.addListenerOnce("close", () => dialog.destroy());
  dialog.open();
  dialog.center();
  qx.ui.core.queue.Manager.flush();
  close.focus();
}
