import { Capacitor } from '@capacitor/core';

/** True inside the Android app (Capacitor), false on the website. */
export const isNativeApp = Capacitor.isNativePlatform();

/** Where parents can download the Android app (rebuilt automatically on every update). */
export const ANDROID_APP_URL = 'https://github.com/kprsnt2/bdaynanu/releases/download/android-latest/BirthdayBash.apk';
