import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.kifech.tn',
  appName: 'KIFECH',
  webDir: 'dist',
  plugins: {
    SplashScreen: {
      launchShowDuration: 2000,
      backgroundColor: "#ff7043",
      showSpinner: false
    },
    StatusBar: {
      style: "light",
      backgroundColor: "#ff7043"
    }
  }
};

export default config;