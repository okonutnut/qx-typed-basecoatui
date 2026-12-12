"use strict";
class AppColors {
    static primary() { return "showcase-accent"; }
    static background() { return "shell-canvas"; }
    static card() { return "shell-surface"; }
    static foreground() { return "shell-text"; }
    static border() { return "shell-border"; }
    static sidebar() { return "shell-surface"; }
    static sidebarBorder() { return "shell-border"; }
    static destructive() { return "shell-danger"; }
    static mutedForeground() { return "shell-muted"; }
}
function qooxdooMain(app) {
    installAppTheme();
    const root = app.getRoot();
    root.setBlockerColor(AppColors.foreground());
    root.setBlockerOpacity(0.42);
    // http req
    const appManager = new AppManager(root, {
        appName: "SIAS Online",
        appVersion: "3.8.0",
        user: { name: "John Doe", role: "TECHSUP" },
        login: {
            title: "Aldersgate College Inc.",
            subtitle: "Solano, Nueva Vizcaya",
        },
        callbacks: {
            onLogout: () => showLogoutDialog(() => {
                // TODO: perform actual logout (clear session, revoke tokens, etc.)
                appManager.setLayout("fullscreen");
            }),
            onAbout: () => showAboutDialog(),
            onChangeLog: () => showChangelogDialog(),
            onSupport: () => showSupportDialog(),
        },
    }, AppPages.ROUTE_DEFINITIONS);
    appManager.start();
}
qx.registry.registerMainMethod(qooxdooMain);
const DEFAULT_APP_CONFIG = {
    appName: "APP_NAME",
    appVersion: "APP_VERSION",
    appLogo: "",
    resources: {
        logo: "resource/app/app_logo.png",
        userAvatar: "resource/app/user.png",
        iconsBaseUrl: "resource/app/icons/",
    },
    user: {
        name: "User",
        role: "Role",
    },
    login: {
        title: "Company Name",
        subtitle: "Location",
    },
    callbacks: {
        onNoLogo: () => "resource/app/app_logo.png",
        onLogout: () => { },
    },
    sidebar: {
        width: 300,
        collapsedWidth: 56,
    },
};
class AppManager {
    constructor(root, config, routes) {
        var _a, _b;
        this.__mainLayout = null;
        this.__fullscreenLayout = null;
        this.__currentMode = "main";
        this.__root = root;
        this.__config = Object.assign(Object.assign(Object.assign({}, DEFAULT_APP_CONFIG), config), { resources: Object.assign(Object.assign({}, DEFAULT_APP_CONFIG.resources), config === null || config === void 0 ? void 0 : config.resources), user: Object.assign(Object.assign({}, DEFAULT_APP_CONFIG.user), config === null || config === void 0 ? void 0 : config.user), login: Object.assign(Object.assign({}, DEFAULT_APP_CONFIG.login), config === null || config === void 0 ? void 0 : config.login), callbacks: Object.assign(Object.assign({}, DEFAULT_APP_CONFIG.callbacks), config === null || config === void 0 ? void 0 : config.callbacks), sidebar: Object.assign(Object.assign({}, DEFAULT_APP_CONFIG.sidebar), config === null || config === void 0 ? void 0 : config.sidebar) });
        this.__routes = routes !== null && routes !== void 0 ? routes : [];
        this.__config.resources.logo =
            this.__config.appLogo ||
                ((_b = (_a = this.__config.callbacks).onNoLogo) === null || _b === void 0 ? void 0 : _b.call(_a)) ||
                DEFAULT_APP_CONFIG.resources.logo;
    }
    __extractPageMap() {
        const map = new Map();
        const processRoute = (route) => {
            var _a;
            if (route.element) {
                map.set(route.label, route.element);
            }
            (_a = route.children) === null || _a === void 0 ? void 0 : _a.forEach(processRoute);
        };
        this.__routes.forEach(processRoute);
        return map;
    }
    __createMainLayout() {
        const pageMap = this.__extractPageMap();
        const sidebarItems = AppPages.manipulateSidebarItems(AppPages.createSidebarItems(this.__routes, this.__config.resources.iconsBaseUrl), pageMap);
        const initialPage = new PlaceholderPage("Welcome");
        const mainLayout = new MainLayout(initialPage, sidebarItems, pageMap, "Welcome", this.__config);
        return mainLayout;
    }
    __createFullscreenLayout() {
        const layout = new FullscreenLayout(this.__config);
        layout.addListener("login", () => {
            this.setLayout("main");
        });
        return layout;
    }
    setLayout(mode) {
        this.__currentMode = mode;
        this.__root.removeAll();
        if (mode === "main") {
            this.__mainLayout = this.__createMainLayout();
            this.__root.add(this.__mainLayout, { edge: 0 });
        }
        else {
            this.__fullscreenLayout = this.__createFullscreenLayout();
            this.__root.add(this.__fullscreenLayout, { edge: 0 });
        }
    }
    setLogo(path) {
        this.__config.resources.logo = path;
        if (this.__currentMode === "main" && this.__mainLayout) {
            this.__mainLayout.setLogo(path);
        }
        else if (this.__currentMode === "fullscreen" && this.__fullscreenLayout) {
            this.__fullscreenLayout.setLogo(path);
        }
    }
    start(initialMode = "main") {
        globalThis.appManager = this;
        this.setLayout(initialMode);
    }
}
class AppPages {
    static createSidebarItems(definitions = AppPages.ROUTE_DEFINITIONS, iconsBaseUrl = DEFAULT_APP_CONFIG.resources.iconsBaseUrl) {
        const createItems = (items) => {
            return items.map((definition) => ({
                label: definition.label,
                icon: definition.iconName
                    ? `${iconsBaseUrl}${definition.iconName}.svg`
                    : undefined,
                action: definition.action,
                disabled: definition.disabled,
                hidden: definition.hidden,
                children: definition.children
                    ? createItems(definition.children)
                    : undefined,
            }));
        };
        return createItems(definitions);
    }
    static manipulateSidebarItems(items, pageMap) {
        const normalizeItems = (source) => {
            const normalizedItems = [];
            source.forEach((item) => {
                if (item.hidden)
                    return;
                const normalizedLabel = item.label.trim();
                const normalizedChildren = item.children
                    ? normalizeItems(item.children)
                    : undefined;
                const isLeaf = !normalizedChildren || normalizedChildren.length === 0;
                if (isLeaf && !item.action && !pageMap.has(normalizedLabel))
                    return;
                normalizedItems.push(Object.assign(Object.assign({}, item), { label: normalizedLabel, children: normalizedChildren && normalizedChildren.length > 0
                        ? normalizedChildren
                        : undefined }));
            });
            return normalizedItems;
        };
        return normalizeItems(items);
    }
}
AppPages.ROUTE_DEFINITIONS = [
    {
        label: "Files",
        iconName: "folder",
        children: [
            {
                label: "General",
                iconName: "list",
                children: [
                    { label: "Campuses", iconName: "building", element: () => new CampusPage() },
                    { label: "Departments", iconName: "building-2", element: () => new PlaceholderPage("Departments") },
                    { label: "Periods", iconName: "calendar", element: () => new PlaceholderPage("Periods") },
                    { label: "Gates (Entry Points)", iconName: "door-open", element: () => new PlaceholderPage("Gates (Entry Points)") },
                    { label: "Visitors", iconName: "users", element: () => new PlaceholderPage("Visitors") },
                    { label: "Document Types", iconName: "file-text", element: () => new PlaceholderPage("Document Types") },
                    { label: "Resources", iconName: "archive", element: () => new PlaceholderPage("Resources") },
                    { label: "Clearance Items", iconName: "clipboard-check", element: () => new PlaceholderPage("Clearance Items") },
                    { label: "Schools", iconName: "school", element: () => new PlaceholderPage("Schools") },
                    { label: "Test Centers", iconName: "landmark", element: () => new PlaceholderPage("Test Centers") },
                    { label: "Places & Culture", iconName: "map-pin", element: () => new PlaceholderPage("Places & Culture") },
                    { label: "Calendar of Activities", iconName: "calendar-check", element: () => new PlaceholderPage("Calendar of Activities") },
                    { label: "Custom Reports", iconName: "file-bar-chart", element: () => new PlaceholderPage("Custom Reports") },
                    { label: "Translations", iconName: "languages", element: () => new PlaceholderPage("Translations") },
                    { label: "DITO Config", iconName: "settings", element: () => new PlaceholderPage("DITO Config") },
                ],
            },
            {
                label: "Offerings",
                iconName: "package",
                children: [
                    { label: "Options", iconName: "sliders-horizontal", element: () => new PlaceholderPage("Options") },
                    { label: "Rooms", iconName: "door-open", element: () => new PlaceholderPage("Rooms") },
                    { label: "Instructors", iconName: "user-round", element: () => new PlaceholderPage("Instructors") },
                    { label: "Ranks", iconName: "award", element: () => new PlaceholderPage("Ranks") },
                    { label: "Courses", iconName: "book", element: () => new PlaceholderPage("Courses") },
                    { label: "Strands", iconName: "layers", element: () => new PlaceholderPage("Strands") },
                    { label: "Subjects", iconName: "book-open", element: () => new PlaceholderPage("Subjects") },
                    { label: "Subject Categories", iconName: "folder-tree", element: () => new PlaceholderPage("Subject Categories") },
                    { label: "Form 9 Catergories", iconName: "form-input", element: () => new PlaceholderPage("Form 9 Catergories") },
                    { label: "Curriculum", iconName: "file-text", element: () => new PlaceholderPage("Curriculum") },
                    { label: "Pre-requisites", iconName: "file-check", element: () => new PlaceholderPage("Pre-requisites") },
                    { label: "Equivalent", iconName: "shuffle", element: () => new PlaceholderPage("Equivalent") },
                    { label: "Create Sections", iconName: "grid", element: () => new PlaceholderPage("Create Sections") },
                    { label: "Subject Instructors", iconName: "user-check", element: () => new PlaceholderPage("Subject Instructors") },
                    { label: "Templates", iconName: "copy", element: () => new PlaceholderPage("Templates") },
                ],
            },
            {
                label: "Learning Management",
                iconName: "graduation-cap",
                children: [
                    { label: "Options", iconName: "sliders-horizontal", element: () => new PlaceholderPage("Options") },
                    { label: "Resources", iconName: "archive", element: () => new PlaceholderPage("Resources") },
                    { label: "Subject Modules", iconName: "bookmark", element: () => new PlaceholderPage("Subject Modules") },
                    { label: "Competencies", iconName: "target", element: () => new PlaceholderPage("Competencies") },
                    { label: "Mastery Levels", iconName: "bar-chart", element: () => new PlaceholderPage("Mastery Levels") },
                    { label: "Rubrics", iconName: "clipboard-list", element: () => new PlaceholderPage("Rubrics") },
                    { label: "Test Bank", iconName: "database", element: () => new PlaceholderPage("Test Bank") },
                    { label: "Test", iconName: "file-question", element: () => new PlaceholderPage("Test") },
                    { label: "Copy Contents", iconName: "copy", element: () => new PlaceholderPage("Copy Contents") },
                    {
                        label: "Grading System",
                        iconName: "clipboard",
                        children: [
                            { label: "Terms", iconName: "calendar", element: () => new PlaceholderPage("Terms") },
                            { label: "Components", iconName: "puzzle", element: () => new PlaceholderPage("Components") },
                            { label: "Grade Transmutation", iconName: "calculator", element: () => new PlaceholderPage("Grade Transmutation") },
                            { label: "Grade Conversion", iconName: "refresh-cw", element: () => new PlaceholderPage("Grade Conversion") },
                            { label: "Average to Percentile", iconName: "percent", element: () => new PlaceholderPage("Average to Percentile") },
                            { label: "Grading System", iconName: "clipboard-check", element: () => new PlaceholderPage("Grading System") },
                        ],
                    },
                ],
            },
            {
                label: "Accounts",
                iconName: "wallet",
                children: [
                    { label: "Options", iconName: "sliders-horizontal", element: () => new PlaceholderPage("Options") },
                    { label: "Charts of Accounts", iconName: "file-text", element: () => new PlaceholderPage("Charts of Accounts") },
                    { label: "Subsidiary Accounts", iconName: "folder-open", element: () => new PlaceholderPage("Subsidiary Accounts") },
                    { label: "Fees", iconName: "dollar-sign", element: () => new PlaceholderPage("Fees") },
                    { label: "Discounts / Scholarships", iconName: "gift", element: () => new PlaceholderPage("Discounts / Scholarships") },
                    { label: "Assessment Setup", iconName: "settings", element: () => new PlaceholderPage("Assessment Setup") },
                    { label: "Downpayment Options", iconName: "wallet", element: () => new PlaceholderPage("Downpayment Options") },
                    { label: "Subject Charges", iconName: "credit-card", element: () => new PlaceholderPage("Subject Charges") },
                    { label: "Fee Year", iconName: "calendar", element: () => new PlaceholderPage("Fee Year") },
                    { label: "UNIFAST Classifications", iconName: "list", element: () => new PlaceholderPage("UNIFAST Classifications") },
                    { label: "UNIFAST Fees", iconName: "coins", element: () => new PlaceholderPage("UNIFAST Fees") },
                    { label: "Funds", iconName: "banknote", element: () => new PlaceholderPage("Funds") },
                    { label: "Banks and Payments", iconName: "building", element: () => new PlaceholderPage("Banks and Payments") },
                    { label: "DragonPay Setup", iconName: "cog", element: () => new PlaceholderPage("DragonPay Setup") },
                ],
            },
            {
                label: "Import Data",
                iconName: "upload",
                children: [
                    { label: "Import Students Info", iconName: "upload", element: () => new PlaceholderPage("Import Students Info") },
                    { label: "Import Instructor Info", iconName: "user-plus", element: () => new PlaceholderPage("Import Instructor Info") },
                    { label: "Import Subjects Data", iconName: "file-plus", element: () => new PlaceholderPage("Import Subjects Data") },
                    { label: "Import Subjects Internal Codes", iconName: "code", element: () => new PlaceholderPage("Import Subjects Internal Codes") },
                    { label: "Import Curriculum", iconName: "file-text", element: () => new PlaceholderPage("Import Curriculum") },
                    { label: "Import Grades", iconName: "file-bar-chart", element: () => new PlaceholderPage("Import Grades") },
                    { label: "Import Balances", iconName: "dollar-sign", element: () => new PlaceholderPage("Import Balances") },
                    { label: "Import Reciepts", iconName: "receipt", element: () => new PlaceholderPage("Import Reciepts") },
                    { label: "Import Chart of Accounts", iconName: "file-spreadsheet", element: () => new PlaceholderPage("Import Chart of Accounts") },
                    { label: "Import Chart of Accounts (Name)", iconName: "file-edit", element: () => new PlaceholderPage("Import Chart of Accounts (Name)") },
                ],
            },
            { label: "Change Password", hidden: true, iconName: "lock", element: () => new PlaceholderPage("Change Password") },
            { label: "Multi-Factor Authentication", hidden: true, iconName: "shield", element: () => new PlaceholderPage("Multi-Factor Authentication") },
            { label: "Users", iconName: "users", element: () => new PlaceholderPage("Users") },
        ],
    },
    {
        label: "Transactions",
        iconName: "activity",
        children: [
            {
                label: "Activate Account",
                iconName: "unlock",
                children: [
                    { label: "Student Access", iconName: "user-check", element: () => new PlaceholderPage("Student Access") },
                    { label: "Parent Access", iconName: "users", element: () => new PlaceholderPage("Parent Access") },
                    { label: "Enrolled Students", iconName: "user-round", element: () => new PlaceholderPage("Enrolled Students") },
                    { label: "Level / Department", iconName: "building", element: () => new PlaceholderPage("Level / Department") },
                    { label: "Instructors", iconName: "user-cog", element: () => new PlaceholderPage("Instructors") },
                ],
            },
            {
                label: "Admission",
                iconName: "clipboard-list",
                children: [
                    { label: "Options", iconName: "sliders-horizontal", element: () => new PlaceholderPage("Options") },
                    { label: "Admission Request", iconName: "file-plus", element: () => new PlaceholderPage("Admission Request") },
                    { label: "Test Permit Reminders", iconName: "bell", element: () => new PlaceholderPage("Test Permit Reminders") },
                    { label: "Admission Schedules", iconName: "calendar", element: () => new PlaceholderPage("Admission Schedules") },
                    { label: "Applications for Admission", iconName: "file-text", element: () => new PlaceholderPage("Applications for Admission") },
                    { label: "Admission Result", iconName: "check", element: () => new PlaceholderPage("Admission Result") },
                    { label: "Automatic ID No. Format", iconName: "hash", element: () => new PlaceholderPage("Automatic ID No. Format") },
                    { label: "Create Student Account", iconName: "user-plus", element: () => new PlaceholderPage("Create Student Account") },
                    { label: "Student Profile", iconName: "id-card", element: () => new PlaceholderPage("Student Profile") },
                    { label: "Classification / Disability", iconName: "list", element: () => new PlaceholderPage("Classification / Disability") },
                    { label: "Upload Document", iconName: "upload", element: () => new PlaceholderPage("Upload Document") },
                    { label: "Upload Photo", iconName: "image", element: () => new PlaceholderPage("Upload Photo") },
                    { label: "Upload Photos (ZIP)", iconName: "image-plus", element: () => new PlaceholderPage("Upload Photos (ZIP)") },
                    { label: "Disable ID Card", iconName: "x-circle", element: () => new PlaceholderPage("Disable ID Card") },
                ],
            },
            {
                label: "Class Schedule",
                iconName: "clock",
                children: [
                    { label: "Create Classes", iconName: "plus-circle", element: () => new PlaceholderPage("Create Classes") },
                    { label: "Delete Classes", iconName: "minus-circle", element: () => new PlaceholderPage("Delete Classes") },
                    { label: "Add / Edit Classes", iconName: "edit", element: () => new PlaceholderPage("Add / Edit Classes") },
                    { label: "Copy Class Schedule", iconName: "copy", element: () => new PlaceholderPage("Copy Class Schedule") },
                    { label: "Change Class Data", iconName: "refresh-cw", element: () => new PlaceholderPage("Change Class Data") },
                    { label: "Assign Rooms", iconName: "door-open", element: () => new PlaceholderPage("Assign Rooms") },
                    { label: "Scheduling Period", iconName: "calendar", element: () => new PlaceholderPage("Scheduling Period") },
                    { label: "Scheduling Wizard", iconName: "wand", element: () => new PlaceholderPage("Scheduling Wizard") },
                    { label: "Merge Classes", iconName: "combine", element: () => new PlaceholderPage("Merge Classes") },
                ],
            },
            {
                label: "Pre-Enlistment",
                iconName: "list-check",
                children: [
                    { label: "Schedule", iconName: "calendar", element: () => new PlaceholderPage("Schedule") },
                    { label: "Automatic Promotion and Pre-enlistment", iconName: "arrow-up", element: () => new PlaceholderPage("Automatic Promotion and Pre-enlistment") },
                    { label: "Pre-enlist", iconName: "user-plus", element: () => new PlaceholderPage("Pre-enlist") },
                    { label: "Pre-enlistment List", iconName: "list", element: () => new PlaceholderPage("Pre-enlistment List") },
                    { label: "Summary", iconName: "file-text", element: () => new PlaceholderPage("Summary") },
                ],
            },
            {
                label: "Enrollment",
                iconName: "user-round-plus",
                children: [
                    { label: "Enrollment Period", iconName: "calendar", element: () => new PlaceholderPage("Enrollment Period") },
                    { label: "Adding & Dropping Period", iconName: "calendar-check", element: () => new PlaceholderPage("Adding & Dropping Period") },
                    { label: "Enrollment", iconName: "user-check", element: () => new PlaceholderPage("Enrollment") },
                    { label: "Change Enrollment Data", iconName: "edit", element: () => new PlaceholderPage("Change Enrollment Data") },
                    { label: "Approve Enrollment", iconName: "check-circle", element: () => new PlaceholderPage("Approve Enrollment") },
                    { label: "Adding & Dropping Request", iconName: "file-plus", element: () => new PlaceholderPage("Adding & Dropping Request") },
                    { label: "Transfer Section", iconName: "arrow-right", element: () => new PlaceholderPage("Transfer Section") },
                    { label: "Change Subject / Class", iconName: "refresh-cw", element: () => new PlaceholderPage("Change Subject / Class") },
                    { label: "Validation", iconName: "check", element: () => new PlaceholderPage("Validation") },
                    { label: "Cancellation", iconName: "x-square", element: () => new PlaceholderPage("Cancellation") },
                    { label: "Cleanup", iconName: "trash", element: () => new PlaceholderPage("Cleanup") },
                    { label: "Auto-Assign Section", iconName: "wand", element: () => new PlaceholderPage("Auto-Assign Section") },
                    { label: "Initialize Curriculum", iconName: "file-text", element: () => new PlaceholderPage("Initialize Curriculum") },
                    { label: "Failed Subjects Payment", iconName: "dollar-sign", element: () => new PlaceholderPage("Failed Subjects Payment") },
                    { label: "Set New/Old Student", iconName: "user-round", element: () => new PlaceholderPage("Set New/Old Student") },
                ],
            },
            {
                label: "Grades",
                iconName: "clipboard-pen",
                children: [
                    { label: "Entry Schedule / Level", iconName: "calendar", element: () => new PlaceholderPage("Entry Schedule / Level") },
                    { label: "Entry Schedule / Instructor", iconName: "calendar-check", element: () => new PlaceholderPage("Entry Schedule / Instructor") },
                    { label: "Grading Sheet", iconName: "file-text", element: () => new PlaceholderPage("Grading Sheet") },
                    { label: "Input Grades", iconName: "edit", element: () => new PlaceholderPage("Input Grades") },
                    { label: "Adviser Comments", iconName: "message-square", element: () => new PlaceholderPage("Adviser Comments") },
                    { label: "Modalities", iconName: "layers", element: () => new PlaceholderPage("Modalities") },
                    { label: "Curriculum Evaluation", iconName: "file-search", element: () => new PlaceholderPage("Curriculum Evaluation") },
                    { label: "Credit Subjects", iconName: "check", element: () => new PlaceholderPage("Credit Subjects") },
                    {
                        label: "Permanent Record",
                        iconName: "file-archive",
                        children: [
                            { label: "Eligibility Record (ELEM)", iconName: "file-text", element: () => new PlaceholderPage("Eligibility Record (ELEM)") },
                            { label: "Eligibility Record (JHS)", iconName: "file-check", element: () => new PlaceholderPage("Eligibility Record (JHS)") },
                            { label: "Eligibility Record (SHS)", iconName: "file-plus", element: () => new PlaceholderPage("Eligibility Record (SHS)") },
                            { label: "Scholastic Record", iconName: "award", element: () => new PlaceholderPage("Scholastic Record") },
                        ],
                    },
                    { label: "Authorize Input Grades", iconName: "user-check", element: () => new PlaceholderPage("Authorize Input Grades") },
                    { label: "Authorize Change Grade", iconName: "user-cog", element: () => new PlaceholderPage("Authorize Change Grade") },
                    {
                        label: "Attendance",
                        iconName: "table",
                        children: [
                            { label: "Class Attendance", iconName: "calendar-check", element: () => new PlaceholderPage("Class Attendance") },
                            { label: "Section Attedance", iconName: "users", element: () => new PlaceholderPage("Section Attedance") },
                            { label: "Override Totals", iconName: "calculator", element: () => new PlaceholderPage("Override Totals") },
                            { label: "Override Attendance", iconName: "edit", element: () => new PlaceholderPage("Override Attendance") },
                        ],
                    },
                    {
                        label: "Utilities",
                        iconName: "pocket-knife",
                        children: [
                            { label: "Fix Missing Subjects", iconName: "wrench", element: () => new PlaceholderPage("Fix Missing Subjects") },
                            { label: "Post Enrolled Subjects", iconName: "upload", element: () => new PlaceholderPage("Post Enrolled Subjects") },
                            { label: "Zero Final Grades", iconName: "x-circle", element: () => new PlaceholderPage("Zero Final Grades") },
                            { label: "Remarks Term Grades", iconName: "message-square", element: () => new PlaceholderPage("Remarks Term Grades") },
                            { label: "Delete Unenrolled Grades", iconName: "trash", element: () => new PlaceholderPage("Delete Unenrolled Grades") },
                            { label: "Insert / Recompute Parent Subject", iconName: "refresh-cw", element: () => new PlaceholderPage("Insert / Recompute Parent Subject") },
                            { label: "Transmute Score", iconName: "calculator", element: () => new PlaceholderPage("Transmute Score") },
                        ],
                    },
                ],
            },
            {
                label: "Learning Management",
                iconName: "laptop",
                children: [
                    { label: "Learning Period", iconName: "calendar", element: () => new PlaceholderPage("Learning Period") },
                    { label: "Schedule Online Tasks", iconName: "calendar-check", element: () => new PlaceholderPage("Schedule Online Tasks") },
                    { label: "My Online Tasks", iconName: "clipboard-list", element: () => new PlaceholderPage("My Online Tasks") },
                ],
            },
            {
                label: "Student Accounts",
                iconName: "wallet-cards",
                children: [
                    { label: "Assessment Period", iconName: "calendar", element: () => new PlaceholderPage("Assessment Period") },
                    { label: "Cancellation Schedule", iconName: "calendar-check", element: () => new PlaceholderPage("Cancellation Schedule") },
                    { label: "Assessment", iconName: "dollar-sign", element: () => new PlaceholderPage("Assessment") },
                    { label: "Assess Lock / Unlock", iconName: "lock", element: () => new PlaceholderPage("Assess Lock / Unlock") },
                    { label: "Reprocess Assessments", iconName: "refresh-cw", element: () => new PlaceholderPage("Reprocess Assessments") },
                    { label: "Student Ledger", iconName: "file-text", element: () => new PlaceholderPage("Student Ledger") },
                    { label: "Promisorry Notes", iconName: "file-pen", element: () => new PlaceholderPage("Promisorry Notes") },
                    { label: "Individual Adjustment", iconName: "edit", element: () => new PlaceholderPage("Individual Adjustment") },
                    { label: "Group Adjustment", iconName: "users", element: () => new PlaceholderPage("Group Adjustment") },
                    { label: "Recompute Duplicate Assess Nos", iconName: "calculator", element: () => new PlaceholderPage("Recompute Duplicate Assess Nos") },
                    { label: "Merge Duplicate Assess Nos", iconName: "combine", element: () => new PlaceholderPage("Merge Duplicate Assess Nos") },
                    { label: "Fix Duplicate Adjust Nos", iconName: "wrench", element: () => new PlaceholderPage("Fix Duplicate Adjust Nos") },
                    { label: "Fix Adjust Nos Gap", iconName: "wrench", element: () => new PlaceholderPage("Fix Adjust Nos Gap") },
                    { label: "Remove Assess Adjustments", iconName: "trash", element: () => new PlaceholderPage("Remove Assess Adjustments") },
                ],
            },
            {
                label: "Payments",
                iconName: "landmark",
                children: [
                    { label: "Official Receipts", iconName: "receipt", element: () => new PlaceholderPage("Official Receipts") },
                    { label: "Acknowledgement Receipts", iconName: "file-text", element: () => new PlaceholderPage("Acknowledgement Receipts") },
                    { label: "Cashier", iconName: "banknote", element: () => new PlaceholderPage("Cashier") },
                    { label: "Credit Memo", iconName: "credit-card", element: () => new PlaceholderPage("Credit Memo") },
                    { label: "Cancellation", iconName: "x-circle", element: () => new PlaceholderPage("Cancellation") },
                    { label: "DragonPay Payments", iconName: "globe", element: () => new PlaceholderPage("DragonPay Payments") },
                    { label: "Express Payments", iconName: "zap", element: () => new PlaceholderPage("Express Payments") },
                    { label: "Deposits", iconName: "landmark", element: () => new PlaceholderPage("Deposits") },
                    { label: "Period Term Invoices", iconName: "file-bar-chart", element: () => new PlaceholderPage("Period Term Invoices") },
                    { label: "Repost Official Receipts", iconName: "refresh-cw", element: () => new PlaceholderPage("Repost Official Receipts") },
                    { label: "Repost Acknowledgement Receipts", iconName: "repeat", element: () => new PlaceholderPage("Repost Acknowledgement Receipts") },
                ],
            },
            {
                label: "Discounts / Scholarships",
                iconName: "gift",
                children: [
                    { label: "Grantees", iconName: "users", element: () => new PlaceholderPage("Grantees") },
                    { label: "Exclusions", iconName: "x-circle", element: () => new PlaceholderPage("Exclusions") },
                ],
            },
            {
                label: "Disburstment",
                iconName: "arrow-up-down",
                children: [
                    { label: "Voucher Payable", iconName: "file-text", element: () => new PlaceholderPage("Voucher Payable") },
                    { label: "Cash Voucher", iconName: "banknote", element: () => new PlaceholderPage("Cash Voucher") },
                    { label: "Check Voucher", iconName: "file-check", element: () => new PlaceholderPage("Check Voucher") },
                    { label: "Cancel Check", iconName: "x-circle", element: () => new PlaceholderPage("Cancel Check") },
                    { label: "Issue Check", iconName: "plus-circle", element: () => new PlaceholderPage("Issue Check") },
                    { label: "Encash Check", iconName: "dollar-sign", element: () => new PlaceholderPage("Encash Check") },
                ],
            },
            {
                label: "Accounting",
                iconName: "book-open-check",
                children: [
                    { label: "Journal Entry Voucher", iconName: "file-text", element: () => new PlaceholderPage("Journal Entry Voucher") },
                ],
            },
            {
                label: "Teacher Evaluation",
                iconName: "star",
                children: [
                    { label: "Forms", iconName: "file-text", element: () => new PlaceholderPage("Forms") },
                    { label: "Questions", iconName: "help-circle", element: () => new PlaceholderPage("Questions") },
                    { label: "Schedule", iconName: "calendar", element: () => new PlaceholderPage("Schedule") },
                ],
            },
            {
                label: "Student Clearance",
                iconName: "clipboard-check",
                children: [
                    { label: "Input", iconName: "edit", element: () => new PlaceholderPage("Input") },
                    { label: "Print", iconName: "printer", element: () => new PlaceholderPage("Print") },
                    { label: "Listing", iconName: "list", element: () => new PlaceholderPage("Listing") },
                ],
            },
            {
                label: "Others",
                iconName: "more-horizontal",
                children: [
                    { label: "Send Email", iconName: "mail", element: () => new PlaceholderPage("Send Email") },
                    { label: "Text / Email Blast", iconName: "message-circle", element: () => new PlaceholderPage("Text / Email Blast") },
                    { label: "Notify (Open Resource)", iconName: "bell", element: () => new PlaceholderPage("Notify (Open Resource)") },
                    { label: "Notify (Show Amount Due)", iconName: "dollar-sign", element: () => new PlaceholderPage("Notify (Show Amount Due)") },
                    { label: "Notify (Show Clearance Items)", iconName: "clipboard-list", element: () => new PlaceholderPage("Notify (Show Clearance Items)") },
                    { label: "Notify (Show Teacher Evaluation)", iconName: "star", element: () => new PlaceholderPage("Notify (Show Teacher Evaluation)") },
                ],
            },
        ],
    },
    {
        label: "Reports",
        iconName: "file-text",
        children: [
            {
                label: "Registrar",
                iconName: "library",
                children: [
                    { label: "Enrollment List", iconName: "list", element: () => new PlaceholderPage("Enrollment List") },
                    { label: "Enrollment List (UNIFAST)", iconName: "file-text", element: () => new PlaceholderPage("Enrollment List (UNIFAST)") },
                    { label: "Enrollment List (CHED)", iconName: "file-check", element: () => new PlaceholderPage("Enrollment List (CHED)") },
                    { label: "Discontinued List", iconName: "x-circle", element: () => new PlaceholderPage("Discontinued List") },
                    { label: "WebMail Accounts List", iconName: "mail", element: () => new PlaceholderPage("WebMail Accounts List") },
                    { label: "Class Offerings", iconName: "book", element: () => new PlaceholderPage("Class Offerings") },
                    { label: "Weekly Schedules", iconName: "calendar", element: () => new PlaceholderPage("Weekly Schedules") },
                    { label: "Advice to Start Classes", iconName: "bell", element: () => new PlaceholderPage("Advice to Start Classes") },
                    { label: "Instructor Load", iconName: "user-round", element: () => new PlaceholderPage("Instructor Load") },
                    { label: "Enrolled Subjects", iconName: "book-open", element: () => new PlaceholderPage("Enrolled Subjects") },
                    { label: "Unsubmitted Documents", iconName: "file-plus", element: () => new PlaceholderPage("Unsubmitted Documents") },
                    {
                        label: "Classes",
                        iconName: "grid",
                        children: [
                            { label: "Class List / Instructor", iconName: "file-text", element: () => new PlaceholderPage("Class List / Instructor") },
                            { label: "Class List / Section", iconName: "list", element: () => new PlaceholderPage("Class List / Section") },
                            { label: "Class List / Subjects", iconName: "book-open", element: () => new PlaceholderPage("Class List / Subjects") },
                            { label: "Class List / Code", iconName: "hash", element: () => new PlaceholderPage("Class List / Code") },
                            { label: "Class Attendance", iconName: "calendar-check", element: () => new PlaceholderPage("Class Attendance") },
                            { label: "Class Absences", iconName: "x-circle", element: () => new PlaceholderPage("Class Absences") },
                        ],
                    },
                    {
                        label: "Summary",
                        iconName: "file-up",
                        children: [
                            { label: "Enrollment Summary (Reserved / Confirmed)", iconName: "file-text", element: () => new PlaceholderPage("Enrollment Summary (Reserved / Confirmed)") },
                            { label: "Enrollment Summary (New / Old)", iconName: "users", element: () => new PlaceholderPage("Enrollment Summary (New / Old)") },
                            { label: "Enrollment Summary (Gender)", iconName: "chart-pie", element: () => new PlaceholderPage("Enrollment Summary (Gender)") },
                            { label: "Mobile Carrier Summary", iconName: "smartphone", element: () => new PlaceholderPage("Mobile Carrier Summary") },
                        ],
                    },
                    {
                        label: "Grades",
                        iconName: "bar-chart",
                        children: [
                            { label: "Term Grades (Match Curriculum)", iconName: "file-text", element: () => new PlaceholderPage("Term Grades (Match Curriculum)") },
                            { label: "Term Grades (Ignore Curriculum)", iconName: "file-check", element: () => new PlaceholderPage("Term Grades (Ignore Curriculum)") },
                            { label: "Final Grades (Match Curriculum)", iconName: "file-bar-chart", element: () => new PlaceholderPage("Final Grades (Match Curriculum)") },
                            { label: "Final Grades (Ignore Curriculum)", iconName: "file-minus", element: () => new PlaceholderPage("Final Grades (Ignore Curriculum)") },
                            { label: "Periodic Average Grades (Match Curriculum)", iconName: "calculator", element: () => new PlaceholderPage("Periodic Average Grades (Match Curriculum)") },
                            { label: "Periodic Average Grades (Ignore Curriculum)", iconName: "bar-chart", element: () => new PlaceholderPage("Periodic Average Grades (Ignore Curriculum)") },
                            { label: "General Weighted Average (Match Curriculum)", iconName: "award", element: () => new PlaceholderPage("General Weighted Average (Match Curriculum)") },
                            { label: "General Weighted Average (Ignore Curriculum)", iconName: "star", element: () => new PlaceholderPage("General Weighted Average (Ignore Curriculum)") },
                            { label: "Individual Weighted Average (Match Curriculum)", iconName: "user-round", element: () => new PlaceholderPage("Individual Weighted Average (Match Curriculum)") },
                            { label: "Individual Weighted Average (Ignore Curriculum)", iconName: "user-check", element: () => new PlaceholderPage("Individual Weighted Average (Ignore Curriculum)") },
                            { label: "Grade Entry Monitor", iconName: "eye", element: () => new PlaceholderPage("Grade Entry Monitor") },
                            { label: "Grade Entry Delays", iconName: "clock", element: () => new PlaceholderPage("Grade Entry Delays") },
                            { label: "Periodic Grades Listing", iconName: "list", element: () => new PlaceholderPage("Periodic Grades Listing") },
                            { label: "Consolidated Grade Listing", iconName: "files", element: () => new PlaceholderPage("Consolidated Grade Listing") },
                            { label: "Consolidated Grade Listing (Instructor)", iconName: "user-cog", element: () => new PlaceholderPage("Consolidated Grade Listing (Instructor)") },
                            { label: "Learners Proficieny Levels", iconName: "layers", element: () => new PlaceholderPage("Learners Proficieny Levels") },
                            { label: "Test Items Analysis", iconName: "file-question", element: () => new PlaceholderPage("Test Items Analysis") },
                        ],
                    },
                    { label: "Report Card", iconName: "award", element: () => new PlaceholderPage("Report Card") },
                    { label: "Permanent Record", iconName: "file-archive", element: () => new PlaceholderPage("Permanent Record") },
                ],
            },
            {
                label: "Assessment",
                iconName: "calculator",
                children: [
                    { label: "Assessment Details", iconName: "file-text", element: () => new PlaceholderPage("Assessment Details") },
                    { label: "Assessment Summary", iconName: "file-bar-chart", element: () => new PlaceholderPage("Assessment Summary") },
                    { label: "Schedules of Fees", iconName: "calendar", element: () => new PlaceholderPage("Schedules of Fees") },
                ],
            },
            {
                label: "Discount / Scholarship",
                iconName: "badge-percent",
                children: [
                    { label: "List of Grantees", iconName: "users", element: () => new PlaceholderPage("List of Grantees") },
                    { label: "List of Grantees (Personal)", iconName: "user-round", element: () => new PlaceholderPage("List of Grantees (Personal)") },
                    { label: "Enrollment List (UNIFAST)", iconName: "file-text", element: () => new PlaceholderPage("Enrollment List (UNIFAST)") },
                ],
            },
            {
                label: "Student Ledger",
                iconName: "book-open",
                children: [
                    { label: "Statement of Accounts", iconName: "file-text", element: () => new PlaceholderPage("Statement of Accounts") },
                    { label: "Amount Dues / As Of", iconName: "dollar-sign", element: () => new PlaceholderPage("Amount Dues / As Of") },
                    { label: "Amount Dues / Payment Sched", iconName: "calendar", element: () => new PlaceholderPage("Amount Dues / Payment Sched") },
                    { label: "Examination Permit", iconName: "file-check", element: () => new PlaceholderPage("Examination Permit") },
                    { label: "Summary of Accounts", iconName: "file-bar-chart", element: () => new PlaceholderPage("Summary of Accounts") },
                    { label: "Student Ledger Fees", iconName: "credit-card", element: () => new PlaceholderPage("Student Ledger Fees") },
                    { label: "Account Receivables - Enrollment", iconName: "file-plus", element: () => new PlaceholderPage("Account Receivables - Enrollment") },
                    { label: "Masterlist of Receivables", iconName: "list", element: () => new PlaceholderPage("Masterlist of Receivables") },
                    { label: "Aging of Receivables", iconName: "clock", element: () => new PlaceholderPage("Aging of Receivables") },
                    { label: "Promisorry Notes", iconName: "file-pen", element: () => new PlaceholderPage("Promisorry Notes") },
                    { label: "Individual Adjustments", iconName: "edit", element: () => new PlaceholderPage("Individual Adjustments") },
                ],
            },
            {
                label: "Collections",
                iconName: "folder-open",
                children: [
                    { label: "Daily Collection Report", iconName: "file-text", element: () => new PlaceholderPage("Daily Collection Report") },
                    {
                        label: "Collection Listing",
                        iconName: "list",
                        children: [
                            { label: "Official Receipts Listing", iconName: "receipt", element: () => new PlaceholderPage("Official Receipts Listing") },
                            { label: "Acknowledgement Receipts Listing", iconName: "file-text", element: () => new PlaceholderPage("Acknowledgement Receipts Listing") },
                            { label: "Service Invoices Listing", iconName: "file-bar-chart", element: () => new PlaceholderPage("Service Invoices Listing") },
                            { label: "Credit Memos Listing", iconName: "credit-card", element: () => new PlaceholderPage("Credit Memos Listing") },
                        ],
                    },
                    {
                        label: "Collection Details",
                        iconName: "file-search",
                        children: [
                            { label: "Official Receipts Details", iconName: "receipt", element: () => new PlaceholderPage("Official Receipts Details") },
                            { label: "Acknowledgement Receipts Details", iconName: "file-text", element: () => new PlaceholderPage("Acknowledgement Receipts Details") },
                            { label: "Service Invoices Details", iconName: "file-bar-chart", element: () => new PlaceholderPage("Service Invoices Details") },
                            { label: "Credit Memos Details", iconName: "credit-card", element: () => new PlaceholderPage("Credit Memos Details") },
                        ],
                    },
                    {
                        label: "Collection Summary",
                        iconName: "file-bar-chart",
                        children: [
                            { label: "Summary of Official Receipts", iconName: "receipt", element: () => new PlaceholderPage("Summary of Official Receipts") },
                            { label: "Summary of Acknowledgement Receipts", iconName: "file-text", element: () => new PlaceholderPage("Summary of Acknowledgement Receipts") },
                            { label: "Summary of Service Invoices", iconName: "file-bar-chart", element: () => new PlaceholderPage("Summary of Service Invoices") },
                            { label: "Summary of Credit Memos", iconName: "credit-card", element: () => new PlaceholderPage("Summary of Credit Memos") },
                        ],
                    },
                    { label: "Cash Receipts Journal", iconName: "receipt", element: () => new PlaceholderPage("Cash Receipts Journal") },
                ],
            },
            {
                label: "Disburstment",
                iconName: "receipt",
                children: [
                    { label: "Check Register", iconName: "file-text", element: () => new PlaceholderPage("Check Register") },
                    { label: "Check Disburstment Journal", iconName: "receipt", element: () => new PlaceholderPage("Check Disburstment Journal") },
                ],
            },
            {
                label: "Accounting",
                iconName: "scale",
                children: [
                    { label: "Journal Entries", iconName: "file-text", element: () => new PlaceholderPage("Journal Entries") },
                    { label: "General Ledger", iconName: "book-open", element: () => new PlaceholderPage("General Ledger") },
                    { label: "Consolidated General Ledger", iconName: "book", element: () => new PlaceholderPage("Consolidated General Ledger") },
                    { label: "Trial Balance", iconName: "scale", element: () => new PlaceholderPage("Trial Balance") },
                    { label: "Income Statement", iconName: "file-bar-chart", element: () => new PlaceholderPage("Income Statement") },
                    { label: "Balance Sheet", iconName: "file-spreadsheet", element: () => new PlaceholderPage("Balance Sheet") },
                    { label: "eWallet Transactions", iconName: "wallet", element: () => new PlaceholderPage("eWallet Transactions") },
                    { label: "Purchases Report", iconName: "shopping-cart", element: () => new PlaceholderPage("Purchases Report") },
                ],
            },
            {
                label: "Others",
                iconName: "ellipsis",
                children: [
                    { label: "Teacher Evaluation", iconName: "star", element: () => new PlaceholderPage("Teacher Evaluation") },
                    { label: "Teacher Evaluation Monitor", iconName: "eye", element: () => new PlaceholderPage("Teacher Evaluation Monitor") },
                    { label: "Opened Resources", iconName: "file-text", element: () => new PlaceholderPage("Opened Resources") },
                    { label: "Accounts In/Out Report", iconName: "users", element: () => new PlaceholderPage("Accounts In/Out Report") },
                    { label: "Visitor In/Out Report", iconName: "user-round", element: () => new PlaceholderPage("Visitor In/Out Report") },
                ],
            },
        ],
    },
    {
        label: "Tools",
        iconName: "wrench",
        children: [
            { label: "Qooxdoo Theming", iconName: "palette", element: () => new ThemeShowcasePage() },
            {
                label: "Download Backup",
                iconName: "download",
                children: [
                    { label: "Primary", iconName: "database", element: () => new PlaceholderPage("Primary") },
                    { label: "Files", iconName: "file-text", element: () => new PlaceholderPage("Files") },
                ],
            },
            {
                label: "Check and Repair",
                iconName: "shield-check",
                children: [
                    { label: "Primary", iconName: "database", element: () => new PlaceholderPage("Primary") },
                    { label: "Files", iconName: "file-text", element: () => new PlaceholderPage("Files") },
                ],
            },
            { label: "Rebuild LMS Cache", iconName: "refresh-cw", element: () => new PlaceholderPage("Rebuild LMS Cache") },
            { label: "Usage Summary", iconName: "file-bar-chart", element: () => new PlaceholderPage("Usage Summary") },
            { label: "Activity Log", iconName: "list", element: () => new PlaceholderPage("Activity Log") },
            { label: "Default Period", iconName: "calendar", element: () => new PlaceholderPage("Default Period") },
            { label: "Options", iconName: "sliders-horizontal", element: () => new PlaceholderPage("Options") },
        ],
    },
];
class BasePage extends qx.ui.container.Composite {
    constructor() {
        super();
        this.__responsiveWidth = 0;
        this.__responsiveHeight = 0;
        this.__halfResponsiveWidth = 0;
        this.__halfResponsiveHeight = 0;
        this.__resizeTimer = null;
        // Debounce so a window drag doesn't trigger dozens of layout passes.
        this.__onWindowResize = () => {
            if (this.__resizeTimer !== null) {
                window.clearTimeout(this.__resizeTimer);
            }
            this.__resizeTimer = window.setTimeout(() => {
                this.__resizeTimer = null;
                this._onResize();
            }, 100);
        };
        this.setPadding(10);
        this.__refreshResponsiveValues();
        qx.event.Registration.addListener(window, "resize", this.__onWindowResize, this);
    }
    getResponsiveWidth() {
        return this.__responsiveWidth;
    }
    getResponsiveHeight() {
        return this.__responsiveHeight;
    }
    getHalfResponsiveWidth() {
        return this.__halfResponsiveWidth;
    }
    getHalfResponsiveHeight() {
        return this.__halfResponsiveHeight;
    }
    _onResize() {
        this.__refreshResponsiveValues();
    }
    __refreshResponsiveValues() {
        this.__responsiveWidth = qx.bom.Viewport.getWidth();
        this.__responsiveHeight = qx.bom.Viewport.getHeight();
        this.__halfResponsiveWidth = this.__responsiveWidth / 2;
        this.__halfResponsiveHeight = this.__responsiveHeight / 2;
    }
    __isMobile() {
        return this.__responsiveWidth < 768;
    }
}
class FullscreenLayout extends qx.ui.container.Composite {
    constructor(config) {
        super(new qx.ui.layout.VBox(12).set({ alignX: "center", alignY: "middle" }));
        this.__config = Object.assign(Object.assign({}, DEFAULT_APP_CONFIG), config);
        this.setBackgroundColor(AppColors.background());
        const card = new qx.ui.container.Composite(new qx.ui.layout.VBox(8));
        card.setMaxWidth(350);
        card.setMinWidth(0);
        card.setMargin(16);
        card.setAllowGrowX(true);
        card.setPadding(20);
        card.setBackgroundColor(AppColors.card());
        card.setDecorator(new qx.ui.decoration.Decorator().set({
            width: 1,
            style: "solid",
            color: AppColors.border(),
            radius: 10,
        }));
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
        new qx.bom.Font(16, ["Inter", "sans-serif"]).set({ bold: true }));
        title.setTextColor(AppColors.foreground());
        title.setMarginBottom(10);
        card.add(title);
        const location = new qx.ui.basic.Label(this.__config.login.subtitle);
        location.setTextAlign("center");
        location.setAlignX("center");
        location.setAllowGrowX(true);
        location.setFont(
        // @ts-ignore
        new qx.bom.Font(12, ["Inter", "sans-serif"]).set({ bold: true }));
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
            var _a, _b;
            if (!((_a = username.getValue()) === null || _a === void 0 ? void 0 : _a.trim()) || !password.getValue()) {
                loginStatus.setValue("Enter a username and password.");
                loginStatus.setTextColor(AppColors.destructive());
                loginStatus.show();
                (((_b = username.getValue()) === null || _b === void 0 ? void 0 : _b.trim()) ? password : username).focus();
                return;
            }
            password.setValue("");
            loginStatus.setValue("Sign-in is unavailable in this demo.");
            loginStatus.setTextColor(AppColors.mutedForeground());
            loginStatus.show();
        };
        submit.addListener("execute", signIn);
        [username, password].forEach((field) => {
            field.addListener("keypress", (event) => {
                if (event.getKeyIdentifier() === "Enter")
                    signIn();
            });
        });
        this.add(card);
    }
    setLogo(path) {
        this.__loginLogo.setSource(path);
    }
}
FullscreenLayout.events = {
    login: "qx.event.type.Event",
};
function setShellButtonIcon(button, source) {
    // Switching image modes after setting a source can leave the old background on the scaled image.
    button.getChildControl("icon").setScale(true);
    button.setIcon(source);
}
function addMenuAction(menu, label, icon, action) {
    const button = new qx.ui.menu.Button(label, icon);
    button.setAppearance("shell-menu-button");
    button.setEnabled(!!action);
    if (action)
        button.addListener("execute", action);
    menu.add(button);
}
class Sidebar extends qx.ui.container.Composite {
    constructor(__items, initialLabel, __config) {
        super(new qx.ui.layout.VBox(12));
        this.__items = __items;
        this.__config = __config;
        this.__path = [];
        this.__pageButtons = new Map();
        this.__collapsed = false;
        this.__widthFrame = 0;
        this.__searchQuery = "";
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
        this.__search.addListener("changeValue", (event) => {
            var _a, _b;
            const query = (_b = (_a = event.getData()) === null || _a === void 0 ? void 0 : _a.trim().toLowerCase()) !== null && _b !== void 0 ? _b : "";
            if (query === this.__searchQuery)
                return;
            this.__searchQuery = query;
            this.__renderItems();
        });
        this.add(this.__search);
        this.__back = new qx.ui.form.Button("Back");
        this.__back.setAppearance("shell-nav");
        // Keep the reused Back icon in background mode when the button is hidden or shown.
        const backIcon = this.__back.getChildControl("icon");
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
        menu.setAppearance("shell-menu");
        addMenuAction(menu, "Change Password", this.__icon("lock"), showChangePasswordDialog);
        addMenuAction(menu, "Multi-Factor Authentication", this.__icon("shield"), showMultiFactorAuthDialog);
        menu.add(new qx.ui.menu.Separator());
        addMenuAction(menu, "Log out", this.__icon("log-out"), __config.callbacks.onLogout);
        const footer = new qx.ui.container.Composite(new qx.ui.layout.VBox());
        footer.setPadding(8, 0, 0, 0);
        footer.setDecorator(new qx.ui.decoration.Decorator().set({
            widthTop: 1, styleTop: "solid", colorTop: AppColors.sidebarBorder(),
        }));
        this.__account = new qx.ui.form.MenuButton(__config.user.name, undefined, menu);
        setShellButtonIcon(this.__account, __config.resources.userAvatar);
        this.__account.setAppearance("shell-nav");
        this.__account.setAriaLabel(`Account menu for ${__config.user.name}`);
        this.__account.setToolTipText(__config.user.name);
        footer.add(this.__account);
        this.add(footer);
        this.__renderItems();
    }
    __icon(name) {
        return `${this.__config.resources.iconsBaseUrl}${name}.svg`;
    }
    __matchingItems(items, path = []) {
        var _a;
        const matches = [];
        for (const item of items) {
            if ((_a = item.children) === null || _a === void 0 ? void 0 : _a.length) {
                matches.push(...this.__matchingItems(item.children, [...path, item]));
            }
            else {
                const text = [...path.map((parent) => parent.label), item.label].join(" ").toLowerCase();
                if (text.includes(this.__searchQuery))
                    matches.push({ item, path });
            }
        }
        return matches;
    }
    __renderItems(focusFirst = false) {
        var _a, _b;
        this.__list.removeAll().forEach((row) => row.destroy());
        this.__pageButtons.clear();
        const parent = this.__path[this.__path.length - 1];
        const searching = !!this.__searchQuery && !this.__collapsed;
        this.__back.setVisibility(parent && !searching ? "visible" : "excluded");
        this.__back.set({ show: this.__collapsed ? "icon" : "both", center: this.__collapsed });
        this.__back.setLabel(parent ? `Back from ${parent.label}` : "Back");
        this.__back.setAriaLabel(this.__back.getLabel());
        const entries = searching
            ? this.__matchingItems(this.__items)
            : ((_a = parent === null || parent === void 0 ? void 0 : parent.children) !== null && _a !== void 0 ? _a : this.__items).map((item) => ({ item, path: this.__path }));
        if (!entries.length)
            this.__list.add(new qx.ui.basic.Label("No pages found.").set({ padding: 8 }));
        let firstEnabled;
        for (const { item, path } of entries) {
            const parentItem = !!((_b = item.children) === null || _b === void 0 ? void 0 : _b.length);
            const trail = searching ? path.map((node) => node.label).join(" / ") : "";
            const label = trail ? `${item.label} · ${trail}` : item.label;
            const button = new qx.ui.form.Button(label);
            if (item.icon)
                setShellButtonIcon(button, item.icon);
            if (!item.disabled)
                firstEnabled !== null && firstEnabled !== void 0 ? firstEnabled : (firstEnabled = button);
            const iconOnly = this.__collapsed && !!item.icon;
            button.set({ appearance: "shell-nav", center: iconOnly, enabled: !item.disabled, show: iconOnly ? "icon" : "both" });
            button.setAriaLabel(parentItem ? `Open ${item.label}` : label);
            button.setToolTipText(item.label);
            if (!parentItem)
                this.__pageButtons.set(button, item.label);
            const current = !parentItem && item.label === this.__activeLabel;
            if (current) {
                button.addState("selected");
                button.getContentElement().setAttribute("aria-current", "page");
            }
            if (item.disabled)
                button.getContentElement().setAttribute("aria-disabled", "true");
            button.addListener("execute", () => {
                if (parentItem) {
                    this.__path.push(item);
                    this.__renderItems(true);
                }
                else if (item.action) {
                    item.action();
                }
                else {
                    if (searching) {
                        this.__path.splice(0, this.__path.length, ...path);
                        this.__searchQuery = "";
                        this.__search.setValue("");
                    }
                    this.fireDataEvent("select", item.label);
                    if (searching)
                        this.__renderItems();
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
            }
            else {
                this.__list.add(button);
            }
        }
        if (focusFirst)
            firstEnabled === null || firstEnabled === void 0 ? void 0 : firstEnabled.focus();
    }
    setActiveLabel(label) {
        if (label === this.__activeLabel)
            return;
        this.__activeLabel = label;
        for (const [widget, pageLabel] of this.__pageButtons) {
            const selected = pageLabel === label;
            selected ? widget.addState("selected") : widget.removeState("selected");
            widget.getContentElement().setAttribute("aria-current", selected ? "page" : null);
        }
    }
    setCollapsed(collapsed, animate = false) {
        const from = this.getWidth();
        const to = collapsed ? this.__config.sidebar.collapsedWidth : this.__config.sidebar.width;
        window.cancelAnimationFrame(this.__widthFrame);
        this.__collapsed = collapsed;
        this.setPadding(collapsed ? 6 : 12);
        const visibility = collapsed ? "excluded" : "visible";
        this.__brandText.setVisibility(visibility);
        this.__headerLayout.setAlignX(collapsed ? "center" : "left");
        this.__search.setVisibility(visibility);
        this.__account.set({ show: collapsed ? "icon" : "both", center: collapsed });
        this.__renderItems();
        if (!animate || from === to) {
            this.setWidth(to);
            return;
        }
        const start = window.performance.now();
        const resize = (now) => {
            const progress = Math.min(1, (now - start) / 220);
            const eased = 1 - Math.pow((1 - progress), 3);
            this.setWidth(Math.round(from + (to - from) * eased));
            if (progress < 1)
                this.__widthFrame = window.requestAnimationFrame(resize);
        };
        this.__widthFrame = window.requestAnimationFrame(resize);
    }
    setLogo(path) {
        this.__logo.setSource(path);
    }
}
Sidebar.events = { select: "qx.event.type.Data" };
class MainLayout extends qx.ui.container.Composite {
    constructor(content, items, pageMap, pageTitle, config) {
        super(new qx.ui.layout.Canvas());
        this.setBackgroundColor(AppColors.background());
        this.__sidebar = new Sidebar(items, pageTitle, config);
        const shell = new qx.ui.container.Composite(new qx.ui.layout.HBox());
        this.add(shell, { edge: 0 });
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
        actions.setAppearance("shell-menu");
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
        shell.add(main, { flex: 1 });
        const overlay = new qx.ui.container.Composite(new qx.ui.layout.Canvas());
        overlay.setZIndex(20);
        overlay.exclude();
        this.add(overlay, { edge: 0 });
        const backdrop = new qx.ui.core.Widget();
        backdrop.set({ backgroundColor: AppColors.foreground(), opacity: 0.42 });
        backdrop.getContentElement().setAttribute("aria-hidden", "true");
        overlay.add(backdrop, { edge: 0 });
        const sheet = new qx.ui.container.Composite(new qx.ui.layout.VBox());
        sheet.set({ backgroundColor: AppColors.card(), decorator: "shell-navigation-sheet" });
        overlay.add(sheet, { top: 0, bottom: 0, left: 0 });
        const sheetHeader = new qx.ui.container.Composite(new qx.ui.layout.HBox(8).set({ alignY: "middle" }));
        sheetHeader.setPadding(8, 12, 0);
        sheetHeader.add(new qx.ui.basic.Label("Navigation").set({
            font: qx.bom.Font.fromConfig({ size: 16, family: ["Inter", "sans-serif"], bold: true }),
            textColor: AppColors.foreground(),
            allowGrowX: true,
            minWidth: 0,
        }), { flex: 1 });
        const closeSheetButton = new qx.ui.form.Button("");
        setShellButtonIcon(closeSheetButton, config.resources.iconsBaseUrl + "x.svg");
        closeSheetButton.set({ appearance: "shell-nav", show: "icon", width: 44, center: true, ariaLabel: "Close navigation" });
        sheetHeader.add(closeSheetButton);
        sheet.add(sheetHeader);
        let mobile;
        let collapsed = false;
        let sheetAnimation;
        let sheetClosing = false;
        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
        const offscreen = "translateX(calc(-100% - 40px))";
        const finishClosingSheet = (restoreFocus = true) => {
            if (!overlay.isVisible())
                return;
            sheetAnimation === null || sheetAnimation === void 0 ? void 0 : sheetAnimation.cancel();
            sheetAnimation = undefined;
            sheetClosing = false;
            overlay.exclude();
            sheet.getContentElement().setAttribute("inert", null, true);
            shell.getContentElement().setAttribute("inert", null, true);
            toggle.getContentElement().setAttribute("aria-expanded", "false");
            if (restoreFocus && this.isSeeable())
                toggle.focus();
        };
        const closeSheet = () => {
            if (!overlay.isVisible() || sheetClosing)
                return;
            const element = sheet.getContentElement().getDomElement();
            if (reducedMotion.matches || !(element === null || element === void 0 ? void 0 : element.animate)) {
                finishClosingSheet();
                return;
            }
            const transform = window.getComputedStyle(element).transform;
            sheetAnimation === null || sheetAnimation === void 0 ? void 0 : sheetAnimation.cancel();
            sheetClosing = true;
            sheet.getContentElement().setAttribute("inert", "", true);
            const animation = element.animate([{ transform }, { transform: offscreen }], {
                duration: 180, easing: "ease-in", fill: "forwards",
            });
            sheetAnimation = animation;
            animation.onfinish = () => {
                if (sheetAnimation === animation)
                    finishClosingSheet();
            };
        };
        closeSheetButton.addListener("execute", () => closeSheet());
        backdrop.addListener("tap", () => closeSheet());
        sheet.addListener("keypress", (event) => {
            if (event.getKeyIdentifier() === "Escape") {
                event.stopPropagation();
                closeSheet();
            }
        });
        const sync = () => {
            const width = qx.bom.Viewport.getWidth();
            const narrow = width < 768;
            if (narrow)
                sheet.setWidth(Math.min(360, width - 48));
            if (mobile === narrow)
                return;
            mobile = narrow;
            if (narrow) {
                if (shell.indexOf(this.__sidebar) !== -1)
                    shell.remove(this.__sidebar);
                this.__sidebar.setCollapsed(false);
                this.__sidebar.setAllowGrowX(true);
                sheet.add(this.__sidebar, { flex: 1 });
                toggle.getContentElement().setAttribute("aria-expanded", "false");
            }
            else {
                finishClosingSheet();
                toggle.getContentElement().setAttribute("aria-expanded", null);
                if (sheet.indexOf(this.__sidebar) !== -1)
                    sheet.remove(this.__sidebar);
                this.__sidebar.setAllowGrowX(false);
                this.__sidebar.setCollapsed(collapsed);
                shell.addAt(this.__sidebar, 0);
            }
        };
        toggle.addListener("execute", () => {
            if (mobile) {
                if (overlay.isVisible())
                    return;
                overlay.show();
                shell.getContentElement().setAttribute("inert", "", true);
                toggle.getContentElement().setAttribute("aria-expanded", "true");
                qx.ui.core.queue.Manager.flush();
                closeSheetButton.focus();
                const element = sheet.getContentElement().getDomElement();
                if (!reducedMotion.matches && (element === null || element === void 0 ? void 0 : element.animate)) {
                    sheetAnimation = element.animate([{ transform: offscreen }, { transform: "none" }], {
                        duration: 220, easing: "ease-out",
                    });
                }
            }
            else {
                collapsed = !collapsed;
                this.__sidebar.setCollapsed(collapsed, !reducedMotion.matches);
            }
        });
        this.addListener("appear", () => {
            sync();
            qx.event.Registration.addListener(window, "resize", sync);
        });
        this.addListener("disappear", () => {
            qx.event.Registration.removeListener(window, "resize", sync);
            finishClosingSheet(false);
        });
        const openPage = (pageOrFactory, label) => {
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
                const close = tabButton.getChildControl("close-button");
                close.setLabel("×");
                close.setAriaLabel(`Close ${label} tab`);
                tabs.add(page);
            }
            tabs.setSelection([page]);
            closeSheet();
        };
        tabs.addListener("changeSelection", () => {
            const page = tabs.getSelection()[0];
            const selected = page instanceof qx.ui.tabview.Page ? page.getLabel() : "";
            title.setValue(selected || config.appName);
            this.__sidebar.setActiveLabel(selected);
        });
        this.__sidebar.addListener("select", (event) => {
            const label = event.getData();
            const factory = pageMap.get(label);
            if (factory)
                openPage(factory, label);
        });
        globalThis.setContent = openPage;
        openPage(content, pageTitle);
        sync();
    }
    setLogo(path) {
        this.__sidebar.setLogo(path);
    }
}
function showAboutDialog() {
    const aboutContent = new qx.ui.container.Composite(new qx.ui.layout.VBox(10));
    const aboutTable = new qx.ui.container.Composite(new qx.ui.layout.Grid(8, 14));
    const tableLayout = aboutTable.getLayout();
    tableLayout.setColumnFlex(1, 1);
    const headerLabel = new qx.ui.basic.Label("SIAS Online v3.7.3.2").set({
        font: new qx.bom.Font("16", ["Inter", "sans-serif"]).set({ bold: true }),
        textColor: AppColors.primary(),
    });
    const headerTitle = new qx.ui.basic.Label("Copyright @ 2014 - 2020 Digital Software").set({
        font: new qx.bom.Font("14", ["Inter", "sans-serif"]).set({ bold: true }),
    });
    aboutTable.add(new qx.ui.basic.Label("Chief Architect"), {
        row: 1,
        column: 0,
    });
    aboutTable.add(new qx.ui.basic.Label("Thomas C. Saddul, BSMath, MCS, MSIT").set({
        font: new qx.bom.Font("14", ["Inter", "sans-serif"]).set({ bold: true }),
    }), {
        row: 1,
        column: 1,
    });
    aboutTable.add(new qx.ui.basic.Label("Website"), { row: 2, column: 0 });
    aboutTable.add(new qx.ui.basic.Label("https://www.digisoftph.com").set({
        rich: true,
        font: new qx.bom.Font("14", ["Inter", "sans-serif"]).set({ bold: true }),
    }), { row: 2, column: 1 });
    aboutTable.add(new qx.ui.basic.Label("Facebook"), { row: 3, column: 0 });
    aboutTable.add(new qx.ui.basic.Label("https://www.facebook.com/digisoftph").set({
        rich: true,
        font: new qx.bom.Font("14", ["Inter", "sans-serif"]).set({ bold: true }),
    }), { row: 3, column: 1 });
    aboutContent.add(headerLabel);
    aboutContent.add(headerTitle);
    aboutContent.add(aboutTable);
    showNativeDialog({
        title: "About",
        content: aboutContent,
        cancelLabel: "Okay",
    });
}
function showChangePasswordDialog() {
    showNativeDialog({
        title: "Change Password",
        content: "This is where you would change your password.",
        cancelLabel: "Close",
    });
}
function showChangelogDialog() {
    showNativeDialog({
        title: "Change Log",
        content: "This is where you would view the change log.",
        cancelLabel: "Close",
    });
}
function showLogoutDialog(onConfirmed) {
    showNativeDialog({
        title: "Log Out",
        content: "Are you sure you want to log out?",
        cancelLabel: "Cancel",
        continueLabel: "Log Out",
        onContinue: () => {
            onConfirmed();
        },
    });
}
function showMultiFactorAuthDialog() {
    showNativeDialog({
        title: "Multi-Factor Authentication",
        content: "This is where you would manage multi-factor authentication.",
        cancelLabel: "Close",
    });
}
function createModalWindow(title) {
    const dialog = new qx.ui.window.Window(title);
    dialog.set({
        appearance: "shell-dialog", modal: true, movable: false, resizable: false,
        showMaximize: false, showMinimize: false, allowMaximize: false,
    });
    const close = dialog.getChildControl("close-button");
    setShellButtonIcon(close, "resource/app/icons/x.svg");
    close.set({ ariaLabel: `Close ${title}`, focusable: true });
    dialog.addListener("resize", () => dialog.center());
    dialog.addListener("keypress", (event) => {
        if (event.getKeyIdentifier() === "Escape") {
            event.stopPropagation();
            dialog.close();
        }
    });
    return dialog;
}
function showNativeDialog(options) {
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
    }
    else {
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
function showSupportDialog() {
    showNativeDialog({
        title: "Support",
        content: "This is where you would get support.",
        cancelLabel: "Close",
    });
}
class CampusPage extends BasePage {
    constructor() {
        super();
        this.setLayout(new qx.ui.layout.VBox().set({ alignX: "center", alignY: "middle" }));
        const label = new qx.ui.basic.Label("CAMPUSESSSSS");
        label.setFont(
        // @ts-ignore
        new qx.bom.Font(24).set({ bold: true }));
        label.setTextColor(AppColors.foreground());
        this.add(label);
    }
}
class PlaceholderPage extends BasePage {
    constructor(pageName) {
        super();
        this.setLayout(new qx.ui.layout.VBox().set({ alignX: "center", alignY: "middle" }));
        const label = new qx.ui.basic.Label(pageName);
        label.setFont(
        // @ts-ignore
        new qx.bom.Font(24).set({ bold: true }));
        label.setTextColor(AppColors.foreground());
        this.add(label);
    }
}
class ButtonsPage extends BasePage {
    constructor() {
        super();
        this.setLayout(new qx.ui.layout.VBox(10));
        const button1 = new qx.ui.form.Button("Hello", "resource/app/internet-web-browser.png");
        const button2 = new qx.ui.form.Button("Dark Theme", "resource/app/preferences-theme.png");
        const button3 = new qx.ui.form.Button("Light Theme", "resource/app/preferences-theme.png");
        const button4 = new qx.ui.form.Button("Change Layout", "@MaterialIcons/face"); // use an icon font
        const meta = qx.theme.manager.Meta.getInstance();
        button1.addListener("execute", function () {
            alert("Hello World!");
        });
        button2.addListener("execute", function () {
            meta.setTheme(qx.theme.TangibleDark);
        });
        button3.addListener("execute", function () {
            meta.setTheme(qx.theme.TangibleLight);
        });
        button4.addListener("execute", function () {
            container.getLayout() == layout1
                ? container.setLayout(layout2)
                : container.setLayout(layout1);
        });
        const layout1 = new qx.ui.layout.HBox();
        const layout2 = new qx.ui.layout.VBox();
        const container = new qx.ui.container.Composite(layout1);
        container.add(button1);
        container.add(button2);
        container.add(button3);
        container.add(button4);
        this.add(container);
    }
}
class ControlPage extends BasePage {
    constructor() {
        super();
        this.vbox = new qx.ui.container.Composite(new qx.ui.layout.VBox(20));
        this.setLayout(new qx.ui.layout.VBox(20));
        this.add(this.vbox, { top: 0 });
        this.initWidgets();
    }
    initWidgets() {
        // ColorSelector
        var label = new qx.ui.basic.Label("ColorSelector");
        var colorSelector = new qx.ui.control.ColorSelector();
        this.vbox.add(label);
        this.vbox.add(colorSelector);
        // ColorPopup
        label = new qx.ui.basic.Label("ColorPopup");
        var colorPopup = new qx.ui.control.ColorPopup();
        colorPopup.exclude();
        var openColorPopup = new qx.ui.form.Button("Open Color Popup").set({
            maxWidth: 150,
        });
        this.vbox.add(label);
        this.vbox.add(openColorPopup);
        openColorPopup.addListener("execute", function () {
            colorPopup.placeToWidget(openColorPopup, true);
            colorPopup.show();
        });
        // DateChooser
        var dateChooser = new qx.ui.control.DateChooser().set({ maxWidth: 240 });
        label = new qx.ui.basic.Label("DateChooser");
        this.vbox.add(label);
        this.vbox.add(dateChooser);
    }
}
class FormPage extends BasePage {
    constructor() {
        super();
        this.setLayout(new qx.ui.layout.VBox(20));
        const form = new qx.ui.form.Form();
        this.addSection1(form);
        this.addSection2(form);
        // send button with validation
        const sendButton = new qx.ui.form.Button("Send");
        sendButton.addListener("execute", function () {
            if (form.validate()) {
                alert("send...");
            }
        }, this);
        form.addButton(sendButton);
        // reset button
        const resetButton = new qx.ui.form.Button("Reset");
        resetButton.addListener("execute", function () {
            form.reset("");
        }, this);
        form.addButton(resetButton);
        const formRenderer = new qx.ui.form.renderer.Single(form);
        this.add(formRenderer);
    }
    addSection1(form) {
        form.addGroupHeader("Registration");
        const userName = new qx.ui.form.TextField();
        userName.setRequired(true);
        form.add(userName, "Name");
        const password = new qx.ui.form.PasswordField();
        password.setRequired(true);
        form.add(password, "Password");
        form.add(new qx.ui.form.CheckBox(), "Save?");
    }
    addSection2(form) {
        // add the second header
        form.addGroupHeader("Personal Information");
        form.add(new qx.ui.form.Spinner(0, 50, 100), "Age");
        form.add(new qx.ui.form.TextField(), "Country");
        const genderBox = new qx.ui.form.SelectBox();
        genderBox.add(new qx.ui.form.ListItem("Man"));
        genderBox.add(new qx.ui.form.ListItem("Woman"));
        genderBox.add(new qx.ui.form.ListItem("Genderqueer/Non-Binary"));
        genderBox.add(new qx.ui.form.ListItem("Prefer not to disclose"));
        form.add(genderBox, "Gender");
        form.add(new qx.ui.form.TextArea(), "Bio");
    }
}
class MainPage extends BasePage {
    constructor() {
        super();
        this.setLayout(new qx.ui.layout.Grow());
        this.setBackgroundColor(AppColors.background());
        const center = new qx.ui.container.Composite(new qx.ui.layout.VBox(12).set({ alignX: "center", alignY: "middle" }));
        const welcomeCard = new qx.ui.container.Composite(new qx.ui.layout.VBox(8).set({ alignX: "center" }));
        welcomeCard.setMaxWidth(520);
        welcomeCard.setMinWidth(0);
        welcomeCard.setAllowGrowX(true);
        welcomeCard.setPadding(24);
        welcomeCard.setBackgroundColor(AppColors.background());
        const name = "User";
        const title = new qx.ui.basic.Label(`Welcome, ${name}`);
        title.setTextColor(AppColors.mutedForeground());
        title.setTextAlign("center");
        title.setAlignX("center");
        title.setFont(
        // @ts-ignore
        new qx.bom.Font(26).set({ bold: true }));
        const subtitle = new qx.ui.basic.Label("QX-TYPED with TypeScript and Qooxdoo is ready to use!");
        subtitle.setWidth(400);
        subtitle.setTextColor(AppColors.mutedForeground());
        subtitle.setTextAlign("center");
        subtitle.setWrap(true);
        subtitle.setAlignX("center");
        welcomeCard.add(title);
        welcomeCard.add(subtitle);
        const syncWelcomeCardWidth = () => {
            const width = Math.max(240, Math.min(520, qx.bom.Viewport.getWidth() - 32));
            welcomeCard.setWidth(width);
        };
        qx.event.Registration.addListener(window, "resize", syncWelcomeCardWidth);
        syncWelcomeCardWidth();
        center.add(welcomeCard);
        this.add(center);
    }
}
function installAppTheme() {
    const namespace = "sias.theme";
    const meta = qx.theme.manager.Meta.getInstance();
    const theme = (part) => qx.Theme.getByName(`${namespace}.${part}`);
    qx.Theme.define(`${namespace}.Color`, {
        extend: qx.theme.manager.Color.getInstance().getTheme(),
        colors: {
            "shell-canvas": "#f8fafc",
            "shell-surface": "#ffffff",
            "shell-text": "#18181b",
            "shell-muted": "#52525b",
            "shell-border": "#e4e4e7",
            "shell-menu-shadow": "rgba(24, 24, 27, 0.14)",
            "shell-dialog-shadow": "rgba(24, 24, 27, 0.24)",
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
    const control = Object.assign(Object.assign({}, border), { radius: 8 });
    const dialogTitleFont = new qx.bom.Font().set({ size: 18, family: ["Inter", "sans-serif"], bold: true });
    const focus = { shadowColor: "showcase-accent", shadowHorizontalLength: 0, shadowVerticalLength: 0, shadowBlurRadius: 0, shadowSpreadRadius: 2 };
    const primary = Object.assign(Object.assign({}, control), { color: "showcase-accent", backgroundColor: "showcase-accent" });
    const outline = Object.assign(Object.assign({}, control), { backgroundColor: "showcase-surface" });
    const buttonDecorations = {};
    for (const [variant, colors, borderStyle] of [
        ["primary", ["showcase-accent", "showcase-accent-hover", "showcase-accent-pressed"], primary],
        ["outline", ["showcase-surface", "showcase-subtle", "showcase-border"], outline],
    ]) {
        ["", "-hovered", "-pressed"].forEach((state, index) => {
            const id = `showcase-${variant}${state}`;
            const style = Object.assign(Object.assign({}, borderStyle), { backgroundColor: colors[index] });
            buttonDecorations[id] = { style };
            buttonDecorations[`${id}-focused`] = { style: Object.assign(Object.assign({}, style), focus) };
        });
    }
    qx.Theme.define(`${namespace}.Decoration`, {
        extend: qx.theme.manager.Decoration.getInstance().getTheme(),
        decorations: Object.assign(Object.assign({ "showcase-card": { style: Object.assign(Object.assign({}, border), { radius: 12, backgroundColor: "showcase-surface" }) }, "shell-menu": {
                style: Object.assign(Object.assign({}, border), { color: "shell-border", radius: 12, shadowColor: "shell-menu-shadow", shadowHorizontalLength: 0, shadowVerticalLength: 6, shadowBlurRadius: 20 }),
            }, "shell-dialog": {
                style: Object.assign(Object.assign({}, border), { color: "shell-border", radius: 12, shadowColor: "shell-dialog-shadow", shadowHorizontalLength: 0, shadowVerticalLength: 16, shadowBlurRadius: 40 }),
            }, "shell-navigation-sheet": {
                style: {
                    shadowColor: "shell-dialog-shadow", shadowHorizontalLength: 8, shadowVerticalLength: 0, shadowBlurRadius: 24,
                },
            } }, buttonDecorations), { "showcase-control-disabled": { style: Object.assign(Object.assign({}, outline), { backgroundColor: "showcase-disabled" }) }, "shell-nav": { style: Object.assign(Object.assign({}, control), { color: "transparent" }) }, "shell-nav-focused": { style: Object.assign(Object.assign({}, control), { color: "showcase-accent" }) } }),
    });
    const buttonStyle = (variant) => (states) => {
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
            "shell-menu": {
                alias: "menu",
                include: "menu",
                style: () => ({ decorator: "shell-menu", backgroundColor: "shell-surface", padding: 4 }),
            },
            "shell-menu-button": {
                alias: "menu-button",
                include: "menu-button",
                style: (states) => ({
                    decorator: "shell-nav",
                    backgroundColor: states.selected ? "showcase-subtle" : "transparent",
                    textColor: states.disabled ? "shell-muted" : "shell-text",
                    padding: [7, 10],
                }),
            },
            "shell-dialog": {
                alias: "window",
                include: "window",
                style: () => ({ decorator: "shell-dialog", backgroundColor: "shell-surface" }),
            },
            "shell-dialog/captionbar": {
                style: () => ({ padding: [12, 12, 0, 24] }),
            },
            "shell-dialog/title": {
                style: () => ({ font: dialogTitleFont, textColor: "shell-text", marginRight: 8, alignY: "middle" }),
            },
            "shell-dialog/close-button": {
                alias: "shell-nav",
                include: "shell-nav",
                style: () => ({ center: true, minHeight: 36, minWidth: 36, padding: 0 }),
            },
            "shell-nav": {
                alias: "atom",
                include: "atom",
                style: (states) => ({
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
                style: (states) => ({ textColor: states.disabled ? "showcase-muted" : "showcase-text" }),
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
                style: (states) => ({ textColor: states.disabled ? "showcase-muted" : "showcase-surface" }),
            },
            "showcase-outline": { alias: "button", include: "button", style: buttonStyle("outline") },
            "showcase-outline/label": {
                include: "atom/label",
                style: (states) => ({ textColor: states.disabled ? "showcase-muted" : "showcase-text" }),
            },
            "showcase-textfield": {
                alias: "textfield",
                include: "textfield",
                style: (states) => ({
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
            var _a;
            const name = (_a = field.getValue()) === null || _a === void 0 ? void 0 : _a.trim();
            status.setValue(name ? "Preview saved." : "Enter a display name first.");
            if (!name)
                field.focus();
        });
        reset.addListener("execute", () => {
            field.resetValue();
            status.setValue("Preview reset.");
        });
    }
}
class ToolBarPage extends BasePage {
    constructor() {
        super();
        this.setLayout(new qx.ui.layout.VBox(20));
        this.add(this.getToolBar());
    }
    getToolBar() {
        const toolBar = new qx.ui.toolbar.ToolBar();
        toolBar.add(new qx.ui.toolbar.Button("Item 1"));
        toolBar.add(new qx.ui.toolbar.Button("Item 2"));
        toolBar.add(new qx.ui.toolbar.Separator());
        const menuButton = new qx.ui.toolbar.MenuButton("Menu");
        const menu = new qx.ui.menu.Menu();
        for (let n = 1; n < 5; n++)
            menu.add(new qx.ui.menu.Button("item-" + n));
        menuButton.setMenu(menu);
        toolBar.add(menuButton);
        const menuButton2 = new qx.ui.toolbar.MenuButton("ButtonMenu");
        menuButton2.setMenu(this.getButtonMenu());
        toolBar.add(menuButton2);
        return toolBar;
    }
    getButtonMenu() {
        const menu = new qx.ui.menu.Menu();
        const button = new qx.ui.menu.Button("Menu MenuButton", "icon/16/actions/document-new.png");
        const checkBox = new qx.ui.menu.CheckBox("Menu MenuCheckBox");
        const checkBoxChecked = new qx.ui.menu.CheckBox("Menu MenuCheckBox").set({
            value: true,
        });
        // RadioButton
        const radioButton = new qx.ui.menu.RadioButton("Menu RadioButton");
        // RadioButton (active)
        const radioButtonActive = new qx.ui.menu.RadioButton("Menu RadioButton").set({ value: true });
        menu.add(button);
        menu.add(checkBox);
        menu.add(checkBoxChecked);
        menu.add(radioButton);
        menu.add(radioButtonActive);
        return menu;
    }
}
function createTree() {
    // create the tree
    const tree = new qx.ui.tree.Tree();
    tree.set({ width: 150, height: 300 });
    const root = new qx.ui.tree.TreeFolder("root");
    root.setOpen(true);
    tree.setRoot(root);
    // Make some dummy entries
    for (let x = 1; x < 5; x++) {
        const folder = new qx.ui.tree.TreeFolder("folder-" + x);
        root.add(folder);
        for (let y = 1; y < 9; y++) {
            const file = new qx.ui.tree.TreeFolder("file-" + y);
            folder.add(file);
        }
    }
    const page = new qx.ui.container.Composite(new qx.ui.layout.VBox(20));
    page.add(tree);
    return page;
}
class WindowsPage extends BasePage {
    constructor() {
        super();
        this.setLayout(new qx.ui.layout.VBox(20));
        const desktop = new qx.ui.window.Desktop();
        for (let n = 1; n <= 5; n++) {
            const win = new qx.ui.window.Window("Window " + n);
            win.setShowStatusbar(true);
            win.setMinWidth(200);
            win.setDraggable(true);
            win.open();
            desktop.add(win, { left: n * 50, top: n * 50 });
        }
        this.add(desktop, { edge: 0, top: 0 });
    }
}
