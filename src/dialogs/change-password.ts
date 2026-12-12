function showChangePasswordDialog(): void {
  showNativeDialog({
    title: "Change Password",
    content: "This is where you would change your password.",
    cancelLabel: "Close",
  });
}
