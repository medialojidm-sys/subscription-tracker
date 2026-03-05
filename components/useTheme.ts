import { useColorScheme } from 'react-native';
import { Colors } from '@/constants/theme';
import { useSettingsStore } from '@/store/settingsStore';

export const useTheme = () => {
  const systemScheme = useColorScheme();
  const theme = useSettingsStore((s) => s.settings.theme);
  const isDark =
    theme === 'dark' || (theme === 'system' && systemScheme === 'dark');
  const palette = isDark ? Colors.dark : Colors.light;
  return { palette, isDark };
};
