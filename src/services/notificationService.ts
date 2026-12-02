export async function triggerDesktopNotification(
  title: string,
  body: string,
): Promise<{ sent: boolean; channel: 'electron' | 'web' | 'in-app' }> {
  if (typeof window !== 'undefined' && window.felixDesktop) {
    const result = await window.felixDesktop.showNotification({ title, body });
    if (result.sent) {
      return { sent: true, channel: 'electron' };
    }
  }

  if (typeof window !== 'undefined' && 'Notification' in window) {
    if (Notification.permission === 'granted') {
      new Notification(title, { body });
      return { sent: true, channel: 'web' };
    }
    if (Notification.permission !== 'denied') {
      const permission = await Notification.requestPermission();
      if (permission === 'granted') {
        new Notification(title, { body });
        return { sent: true, channel: 'web' };
      }
    }
  }

  return { sent: false, channel: 'in-app' };
}
