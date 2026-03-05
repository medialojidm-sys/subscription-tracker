import { router } from 'expo-router';

export const safeGoBack = () => {
  if (router.canGoBack()) {
    router.back();
  } else {
    router.replace('/');
  }
};
