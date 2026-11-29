import type { CapacitorConfig } from '@capacitor/cli';

/** The Android app wraps the built website (dist/) so it works offline, without a browser. */
const config: CapacitorConfig = {
  appId: 'in.kprsnt.bday',
  appName: 'Birthday Bash',
  webDir: 'dist',
  android: {
    backgroundColor: '#FBCFE8',
  },
};

export default config;
