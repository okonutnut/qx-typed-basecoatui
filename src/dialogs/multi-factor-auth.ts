function showMultiFactorAuthDialog(): void {
  showNativeDialog({
    title: "Multi-Factor Authentication",
    content: "This is where you would manage multi-factor authentication.",
    cancelLabel: "Close",
  });
}
