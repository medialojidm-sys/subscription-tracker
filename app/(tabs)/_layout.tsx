import React from 'react';
import { Tabs } from 'expo-router';
import { useColorScheme, View, StyleSheet, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSettingsStore } from '@/store/settingsStore';
import { useAuthStore } from '@/store/authStore';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { ThemedText } from '@/components/ThemedText';
import { router } from 'expo-router';

type TabIconProps = {
  name: string;
  focused: boolean;
  color: string;
  label: string;
};

const TabIcon: React.FC<TabIconProps> = ({ name, focused, color, label }) => (
  <View style={styles.tabItem}>
    <Ionicons
      name={(focused ? name : `${name}-outline`) as any}
      size={22}
      color={color}
    />
    <ThemedText
      variant="caption"
      style={{ color, fontWeight: focused ? '600' : '400' }}
    >
      {label}
    </ThemedText>
  </View>
);

export default function TabsLayout() {
  const theme = useSettingsStore((s) => s.settings.theme);
  const user = useAuthStore((s) => s.user);
  const systemScheme = useColorScheme();
  const isDark =
    theme === 'dark' || (theme === 'system' && systemScheme === 'dark');
  const palette = isDark ? Colors.dark : Colors.light;

  const isLoggedIn = !!user;
  const avatarInitials = user
    ? ('isLocal' in user && user.isLocal
        ? (user as any).username
        : user.email ?? '??'
      ).substring(0, 2).toUpperCase()
    : '';

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: palette.tabBar,
          borderTopColor: palette.tabBarBorder,
          borderTopWidth: 1,
          height: 70,
          paddingBottom: 8,
        },
        tabBarActiveTintColor: palette.primary,
        tabBarInactiveTintColor: palette.textTertiary,
        tabBarShowLabel: false,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          tabBarIcon: ({ focused, color }) => (
            <TabIcon name="home" focused={focused} color={color} label="Home" />
          ),
        }}
      />
      <Tabs.Screen
        name="subscriptions"
        options={{
          tabBarIcon: ({ focused, color }) => (
            <TabIcon
              name="list"
              focused={focused}
              color={color}
              label="Subscriptions"
            />
          ),
        }}
      />
      <Tabs.Screen
        name="add-tab"
        options={{
          tabBarIcon: ({ color }) => (
            <View
              style={[styles.addButton, { backgroundColor: palette.primary }]}
            >
              <Ionicons name="add" size={28} color="#FFFFFF" />
            </View>
          ),
          tabBarButton: () => (
            <Pressable
              onPress={() => router.push('/add')}
              style={styles.addButtonWrapper}
            >
              <View
                style={[styles.addButton, { backgroundColor: palette.primary }]}
              >
                <Ionicons name="add" size={28} color="#FFFFFF" />
              </View>
            </Pressable>
          ),
        }}
      />
      <Tabs.Screen
        name="analytics"
        options={{
          tabBarIcon: ({ focused, color }) => (
            <TabIcon
              name="bar-chart"
              focused={focused}
              color={color}
              label="Analytics"
            />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          tabBarIcon: ({ focused, color }) => (
            <TabIcon
              name="settings"
              focused={focused}
              color={color}
              label="Settings"
            />
          ),
        }}
      />
      <Tabs.Screen
        name="profile-tab"
        options={{
          tabBarIcon: ({ focused, color }) =>
            isLoggedIn ? (
              <View style={styles.tabItem}>
                <View
                  style={[
                    styles.profileAvatar,
                    {
                      backgroundColor: focused ? palette.primary : palette.primary + '88',
                      borderColor: focused ? palette.primary : 'transparent',
                    },
                  ]}
                >
                  <ThemedText
                    variant="labelSmall"
                    color="#fff"
                    style={{ fontSize: 10, fontWeight: '700' }}
                  >
                    {avatarInitials}
                  </ThemedText>
                </View>
                <ThemedText
                  variant="caption"
                  style={{ color, fontWeight: focused ? '600' : '400' }}
                >
                  Profile
                </ThemedText>
              </View>
            ) : (
              <TabIcon
                name="person-circle"
                focused={focused}
                color={color}
                label="Profile"
              />
            ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabItem: {
    alignItems: 'center',
    gap: 3,
    paddingTop: 6,
  },
  addButton: {
    width: 52,
    height: 52,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 6,
  },
  addButtonWrapper: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileAvatar: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
  },
  profileTabInner: {
    alignItems: 'center',
    gap: 3,
    paddingTop: 6,
  },
});
