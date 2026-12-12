interface SidebarItem {
  label: string;
  icon?: string;
  action?: () => void;
  disabled?: boolean;
  hidden?: boolean;
  children?: SidebarItem[];
}

class FullscreenLayout extends qx.ui.container.Composite {
  static events = {
    login: "qx.event.type.Event",
  };

  private __config: AppConfig;
  private __loginLogo: qx.ui.basic.Image;

  constructor(config?: Partial<AppConfig>) {
    super(
      new qx.ui.layout.VBox(12).set({ alignX: "center", alignY: "middle" }),
    );
    this.__config = { ...DEFAULT_APP_CONFIG, ...config };
    this.setBackgroundColor(AppColors.background());

    const card = new qx.ui.container.Composite(new qx.ui.layout.VBox(8));
    card.setMaxWidth(350);
    card.setMinWidth(0);
    card.setMargin(16);
    card.setAllowGrowX(true);
    card.setPadding(20);
    card.setBackgroundColor(AppColors.card());
    card.setDecorator(
      new qx.ui.decoration.Decorator().set({
        width: 1,
        style: "solid",
        color: AppColors.border(),
        radius: 10,
      }),
    );

    this.__loginLogo = new qx.ui.basic.Image();
    this.__loginLogo.setAlignX("center");
    this.__loginLogo.set({
      scale: true,
      width: 64,
      height: 64,
    });
    this.__loginLogo.setSource(this.__config.resources.logo);
    card.add(this.__loginLogo);

    const title = new qx.ui.basic.Label(this.__config.login.title);
    title.setTextAlign("center");
    title.setAlignX("center");
    title.setAllowGrowX(true);
    title.setFont(
      // @ts-ignore
      new qx.bom.Font(16, ["Inter", "sans-serif"]).set({ bold: true }),
    );
    title.setTextColor(AppColors.foreground());
    title.setMarginBottom(10);
    card.add(title);

    const location = new qx.ui.basic.Label(this.__config.login.subtitle);
    location.setTextAlign("center");
    location.setAlignX("center");
    location.setAllowGrowX(true);
    location.setFont(
      // @ts-ignore
      new qx.bom.Font(12, ["Inter", "sans-serif"]).set({ bold: true }),
    );
    location.setTextColor(AppColors.foreground());
    location.setMarginBottom(30);
    card.add(location);

    const username = new qx.ui.form.TextField();
    username.set({ appearance: "showcase-textfield", placeholder: "Username" });
    username.setAriaLabel("Username");
    const password = new qx.ui.form.PasswordField();
    password.set({ appearance: "showcase-textfield", placeholder: "Password" });
    password.setAriaLabel("Password");
    card.add(username);
    card.add(password);

    const loginStatus = new qx.ui.basic.Label();
    loginStatus.getContentElement().setAttribute("role", "status");
    loginStatus.exclude();
    card.add(loginStatus);

    const submit = new qx.ui.form.Button("Sign in");
    submit.setAppearance("showcase-primary");
    card.add(submit);
    const signIn = () => {
      if (!username.getValue()?.trim() || !password.getValue()) {
        loginStatus.setValue("Enter a username and password.");
        loginStatus.setTextColor(AppColors.destructive());
        loginStatus.show();
        (username.getValue()?.trim() ? password : username).focus();
        return;
      }
      password.setValue("");
      loginStatus.setValue("Sign-in is unavailable in this demo.");
      loginStatus.setTextColor(AppColors.mutedForeground());
      loginStatus.show();
    };
    submit.addListener("execute", signIn);
    [username, password].forEach((field) => {
      field.addListener("keypress", (event: qx.event.type.KeySequence) => {
        if (event.getKeyIdentifier() === "Enter") signIn();
      });
    });

    this.add(card);
  }

  setLogo(path: string): void {
    this.__loginLogo.setSource(path);
  }
}

function setShellButtonIcon(button: qx.ui.form.Button, source: string): void {
  // Switching image modes after setting a source can leave the old background on the scaled image.
  (button.getChildControl("icon") as qx.ui.basic.Image).setScale(true);
  button.setIcon(source);
}

function addMenuAction(menu: qx.ui.menu.Menu, label: string, icon: string, action?: () => void): void {
  const button = new qx.ui.menu.Button(label, icon);
  button.setEnabled(!!action);
  if (action) button.addListener("execute", action);
  menu.add(button);
}

class Sidebar extends qx.ui.container.Composite {
  static events = { select: "qx.event.type.Data" };

  private readonly __headerLayout: qx.ui.layout.HBox;
  private readonly __logo: qx.ui.basic.Image;
  private readonly __brandText: qx.ui.container.Composite;
  private readonly __search: qx.ui.form.TextField;
  private readonly __back: qx.ui.form.Button;
  private readonly __list: qx.ui.container.Composite;
  private readonly __account: qx.ui.form.MenuButton;
  private readonly __accountRole: qx.ui.basic.Label;
  private readonly __path: SidebarItem[] = [];
  private readonly __pageButtons = new Map<qx.ui.form.Button, string>();
  private __collapsed = false;
  private __activeLabel: string;
  private __searchQuery = "";

  constructor(private readonly __items: SidebarItem[], initialLabel: string, private readonly __config: AppConfig) {
    super(new qx.ui.layout.VBox(12));
    this.__activeLabel = initialLabel;
    this.set({
      width: __config.sidebar.width,
      minWidth: __config.sidebar.collapsedWidth,
      padding: 12,
      backgroundColor: AppColors.sidebar(),
      allowGrowX: false,
    });
    this.setDecorator(new qx.ui.decoration.Decorator().set({
      widthRight: 1, styleRight: "solid", colorRight: AppColors.sidebarBorder(),
    }));
    this.getContentElement().setAttributes({ role: "navigation", "aria-label": "Pages" });

    this.__headerLayout = new qx.ui.layout.HBox(10);
    this.__headerLayout.setAlignY("middle");
    const header = new qx.ui.container.Composite(this.__headerLayout);
    this.__logo = new qx.ui.basic.Image().set({ width: 30, height: 30, scale: true });
    this.__logo.setSource(__config.resources.logo);
    header.add(this.__logo);
    this.__brandText = new qx.ui.container.Composite(new qx.ui.layout.VBox(2));
    this.__brandText.add(new qx.ui.basic.Label(__config.appName).set({
      font: qx.bom.Font.fromConfig({ size: 14, bold: true }),
      textColor: AppColors.foreground(),
    }));
    this.__brandText.add(new qx.ui.basic.Label(__config.appVersion).set({
      textColor: AppColors.mutedForeground(),
    }));
    header.add(this.__brandText, { flex: 1 });
    this.add(header);

    this.__search = new qx.ui.form.TextField();
    this.__search.set({ appearance: "showcase-textfield", placeholder: "Search pages…", liveUpdate: true, minWidth: 0 });
    this.__search.setAriaLabel("Search pages");
    this.__search.addListener("changeValue", (event: qx.event.type.Data) => {
      const query = (event.getData() as string | null)?.trim().toLowerCase() ?? "";
      if (query === this.__searchQuery) return;
      this.__searchQuery = query;
      this.__renderItems();
    });
    this.add(this.__search);

    this.__back = new qx.ui.form.Button("Back");
    this.__back.setAppearance("shell-nav");
    // Keep the reused Back icon in background mode when the button is hidden or shown.
    const backIcon = this.__back.getChildControl("icon") as qx.ui.basic.Image;
    backIcon.setScale(false);
    backIcon.getContentElement().setStyle("backgroundSize", "100% 100%");
    this.__back.setIcon(this.__icon("arrow-left"));
    this.__back.addListener("execute", () => {
      this.__path.pop();
      this.__renderItems(true);
    });
    this.add(this.__back);

    this.__list = new qx.ui.container.Composite(new qx.ui.layout.VBox(4));
    const scroll = new qx.ui.container.Scroll();
    scroll.add(this.__list);
    this.add(scroll, { flex: 1 });

    const menu = new qx.ui.menu.Menu();
    addMenuAction(menu, "Change Password", this.__icon("lock"), showChangePasswordDialog);
    addMenuAction(menu, "Multi-Factor Authentication", this.__icon("shield"), showMultiFactorAuthDialog);
    menu.add(new qx.ui.menu.Separator());
    addMenuAction(menu, "Log out", this.__icon("log-out"), __config.callbacks.onLogout);

    const footer = new qx.ui.container.Composite(new qx.ui.layout.VBox(3));
    footer.setPadding(8, 0, 0, 0);
    footer.setDecorator(new qx.ui.decoration.Decorator().set({
      widthTop: 1, styleTop: "solid", colorTop: AppColors.sidebarBorder(),
    }));
    this.__account = new qx.ui.form.MenuButton(__config.user.name, undefined, menu);
    setShellButtonIcon(this.__account, __config.resources.userAvatar);
    this.__account.setAppearance("shell-nav");
    this.__account.setAriaLabel(`Account menu for ${__config.user.name}`);
    this.__account.setToolTipText(__config.user.name);
    this.__accountRole = new qx.ui.basic.Label(__config.user.role).set({
      textColor: AppColors.mutedForeground(), paddingLeft: 8,
    });
    footer.add(this.__account);
    footer.add(this.__accountRole);
    this.add(footer);
    this.__renderItems();
  }

  private __icon(name: string): string {
    return `${this.__config.resources.iconsBaseUrl}${name}.svg`;
  }

  private __matchingItems(items: SidebarItem[], path: SidebarItem[] = []): Array<{ item: SidebarItem; path: SidebarItem[] }> {
    const matches: Array<{ item: SidebarItem; path: SidebarItem[] }> = [];
    for (const item of items) {
      if (item.children?.length) {
        matches.push(...this.__matchingItems(item.children, [...path, item]));
      } else {
        const text = [...path.map((parent) => parent.label), item.label].join(" ").toLowerCase();
        if (text.includes(this.__searchQuery)) matches.push({ item, path });
      }
    }
    return matches;
  }

  private __renderItems(focusFirst = false): void {
    this.__list.removeAll().forEach((row: qx.ui.core.Widget) => row.destroy());
    this.__pageButtons.clear();
    const parent = this.__path[this.__path.length - 1];
    const searching = !!this.__searchQuery && !this.__collapsed;
    this.__back.setVisibility(parent && !searching ? "visible" : "excluded");
    this.__back.set({ show: this.__collapsed ? "icon" : "both", center: this.__collapsed });
    this.__back.setLabel(parent ? `Back from ${parent.label}` : "Back");
    this.__back.setAriaLabel(this.__back.getLabel());
    const entries = searching
      ? this.__matchingItems(this.__items)
      : (parent?.children ?? this.__items).map((item) => ({ item, path: this.__path }));

    if (!entries.length) this.__list.add(new qx.ui.basic.Label("No pages found.").set({ padding: 8 }));

    let firstEnabled: qx.ui.form.Button | undefined;
    for (const { item, path } of entries) {
      const parentItem = !!item.children?.length;
      const trail = searching ? path.map((node) => node.label).join(" / ") : "";
      const label = trail ? `${item.label} · ${trail}` : item.label;
      const button = new qx.ui.form.Button(label);
      if (item.icon) setShellButtonIcon(button, item.icon);
      if (!item.disabled) firstEnabled ??= button;
      const iconOnly = this.__collapsed && !!item.icon;
      button.set({ appearance: "shell-nav", center: iconOnly, enabled: !item.disabled, show: iconOnly ? "icon" : "both" });
      button.setAriaLabel(parentItem ? `Open ${item.label}` : label);
      button.setToolTipText(item.label);
      if (!parentItem) this.__pageButtons.set(button, item.label);
      const current = !parentItem && item.label === this.__activeLabel;
      if (current) {
        button.addState("selected");
        button.getContentElement().setAttribute("aria-current", "page");
      }
      if (item.disabled) button.getContentElement().setAttribute("aria-disabled", "true");
      button.addListener("execute", () => {
        if (parentItem) {
          this.__path.push(item);
          this.__renderItems(true);
        } else if (item.action) {
          item.action();
        } else {
          if (searching) {
            this.__path.splice(0, this.__path.length, ...path);
            this.__searchQuery = "";
            this.__search.setValue("");
          }
          this.fireDataEvent("select", item.label);
          if (searching) this.__renderItems();
        }
      });
      if (parentItem && !this.__collapsed) {
        const row = new qx.ui.container.Composite(new qx.ui.layout.Canvas());
        button.setPaddingRight(28);
        row.add(button, { edge: 0 });

        const chevron = new qx.ui.basic.Image().set({ width: 14, height: 14, scale: true, anonymous: true });
        chevron.setSource(this.__icon("chevron-right"));
        chevron.getContentElement().setStyles({ pointerEvents: "none", transform: "translateY(-50%)" });
        row.add(chevron, { right: 8, top: "50%" });
        this.__list.add(row);
      } else {
        this.__list.add(button);
      }
    }
    if (focusFirst) firstEnabled?.focus();
  }

  setActiveLabel(label: string): void {
    if (label === this.__activeLabel) return;
    this.__activeLabel = label;
    for (const [widget, pageLabel] of this.__pageButtons) {
      const selected = pageLabel === label;
      selected ? widget.addState("selected") : widget.removeState("selected");
      widget.getContentElement().setAttribute("aria-current", selected ? "page" : null);
    }
  }

  setCollapsed(collapsed: boolean): void {
    this.__collapsed = collapsed;
    this.setWidth(collapsed ? this.__config.sidebar.collapsedWidth : this.__config.sidebar.width);
    this.setPadding(collapsed ? 6 : 12);
    const visibility = collapsed ? "excluded" : "visible";
    this.__brandText.setVisibility(visibility);
    this.__headerLayout.setAlignX(collapsed ? "center" : "left");
    this.__search.setVisibility(visibility);
    this.__accountRole.setVisibility(visibility);
    this.__account.set({ show: collapsed ? "icon" : "both", center: collapsed });
    this.__renderItems();
  }

  setLogo(path: string): void {
    this.__logo.setSource(path);
  }
}

class MainLayout extends qx.ui.container.Composite {
  private readonly __sidebar: Sidebar;

  constructor(content: qx.ui.core.Widget, items: SidebarItem[], pageMap: Map<string, () => qx.ui.core.Widget>, pageTitle: string, config: AppConfig) {
    super(new qx.ui.layout.HBox());
    this.setBackgroundColor(AppColors.background());
    this.__sidebar = new Sidebar(items, pageTitle, config);

    const main = new qx.ui.container.Composite(new qx.ui.layout.VBox());
    main.setMinWidth(0);
    const toolbar = new qx.ui.container.Composite(new qx.ui.layout.HBox(12).set({ alignY: "middle" }));
    toolbar.set({ padding: [8, 16], backgroundColor: AppColors.card() });
    toolbar.setDecorator(new qx.ui.decoration.Decorator().set({
      widthBottom: 1, styleBottom: "solid", colorBottom: AppColors.border(),
    }));
    const toggle = new qx.ui.form.Button("");
    setShellButtonIcon(toggle, config.resources.iconsBaseUrl + "menu.svg");
    toggle.set({ appearance: "shell-nav", show: "icon", width: 44, center: true });
    toggle.setAriaLabel("Toggle navigation");
    toolbar.add(toggle);
    const title = new qx.ui.basic.Label(pageTitle).set({
      font: qx.bom.Font.fromConfig({ size: 18, bold: true }),
      textColor: AppColors.foreground(),
      allowGrowX: true,
      minWidth: 0,
    });
    toolbar.add(title, { flex: 1 });

    const actions = new qx.ui.menu.Menu();
    addMenuAction(actions, "Change Log", config.resources.iconsBaseUrl + "file-text.svg", config.callbacks.onChangeLog);
    addMenuAction(actions, "Support", config.resources.iconsBaseUrl + "help-circle.svg", config.callbacks.onSupport);
    addMenuAction(actions, "About", config.resources.iconsBaseUrl + "info.svg", config.callbacks.onAbout);
    const more = new qx.ui.form.MenuButton("", undefined, actions);
    setShellButtonIcon(more, config.resources.iconsBaseUrl + "ellipsis.svg");
    more.set({ appearance: "shell-nav", show: "icon", width: 44, center: true });
    more.setAriaLabel("More actions");
    toolbar.add(more);
    main.add(toolbar);

    const tabs = new qx.ui.tabview.TabView("top");
    tabs.set({ contentPadding: 0, minWidth: 0 });
    main.add(tabs, { flex: 1 });
    this.add(main, { flex: 1 });

    const drawer = new qx.ui.window.Window("Navigation");
    drawer.set({
      modal: true, movable: false, resizable: false, showMinimize: false,
      showMaximize: false, allowMaximize: false, contentPadding: 0,
    });
    drawer.setLayout(new qx.ui.layout.Grow());
    let mobile: boolean | undefined;
    let collapsed = false;

    const sync = () => {
      const width = qx.bom.Viewport.getWidth();
      const narrow = width < 768;
      if (narrow) drawer.set({ width: Math.min(360, width - 24), height: Math.floor(qx.bom.Viewport.getHeight() * 0.85) });
      if (mobile === narrow) return;
      mobile = narrow;
      if (narrow) {
        if (this.indexOf(this.__sidebar) !== -1) this.remove(this.__sidebar);
        this.__sidebar.setCollapsed(false);
        this.__sidebar.setAllowGrowX(true);
        drawer.add(this.__sidebar);
      } else {
        drawer.close();
        if (drawer.indexOf(this.__sidebar) !== -1) drawer.remove(this.__sidebar);
        this.__sidebar.setAllowGrowX(false);
        this.__sidebar.setCollapsed(collapsed);
        this.addAt(this.__sidebar, 0);
      }
    };
    toggle.addListener("execute", () => {
      if (mobile) {
        drawer.open();
        drawer.center();
      } else {
        collapsed = !collapsed;
        this.__sidebar.setCollapsed(collapsed);
      }
    });

    drawer.addListener("close", () => { if (this.isSeeable()) toggle.focus(); });
    drawer.addListener("keypress", (event: qx.event.type.KeySequence) => {
      if (event.getKeyIdentifier() === "Escape") drawer.close();
    });
    this.addListener("appear", () => qx.event.Registration.addListener(window, "resize", sync));
    this.addListener("disappear", () => {
      qx.event.Registration.removeListener(window, "resize", sync);
      drawer.close();
    });

    const openPage = (pageOrFactory: qx.ui.core.Widget | (() => qx.ui.core.Widget), label: string) => {
      let page = tabs.getChildren().find((tab) => tab.getLabel() === label);
      if (!page) {
        page = new qx.ui.tabview.Page(label);
        page.setLayout(new qx.ui.layout.Grow());
        const scroll = new qx.ui.container.Scroll();
        scroll.add(typeof pageOrFactory === "function" ? pageOrFactory() : pageOrFactory);
        page.add(scroll);
        page.setShowCloseButton(true);
        const tabButton = page.getButton();
        tabButton.setAriaLabel(label);
        const close = tabButton.getChildControl("close-button") as qx.ui.form.Button;
        close.setLabel("×");
        close.setAriaLabel(`Close ${label} tab`);
        tabs.add(page);
      }
      tabs.setSelection([page]);
      if (mobile) drawer.close();
    };
    tabs.addListener("changeSelection", () => {
      const page = tabs.getSelection()[0];
      const selected = page instanceof qx.ui.tabview.Page ? page.getLabel() : "";
      title.setValue(selected || config.appName);
      this.__sidebar.setActiveLabel(selected);
    });
    this.__sidebar.addListener("select", (event: qx.event.type.Data) => {
      const label = event.getData() as string;
      const factory = pageMap.get(label);
      if (factory) openPage(factory, label);
    });
    (globalThis as any).setContent = openPage;
    openPage(content, pageTitle);
    sync();
  }

  setLogo(path: string): void {
    this.__sidebar.setLogo(path);
  }
}
