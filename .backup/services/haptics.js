import * as Haptics from 'expo-haptics';

// "Double-Pulse" — the Tingle — for incoming help requests
export async function doublePulse() {
  await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
  await new Promise((r) => setTimeout(r, 150));
  await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
}

export async function lightTap() {
  await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
}

export async function successPulse() {
  await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
}
