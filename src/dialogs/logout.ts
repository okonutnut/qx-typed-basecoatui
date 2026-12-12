function showLogoutDialog(onConfirmed: () => void): void {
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
