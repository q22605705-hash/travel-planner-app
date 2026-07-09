import { NavigationContainer } from '@react-navigation/native'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import { View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'

import { colors } from '../theme'
import { useAuth } from '../context/AuthContext'
import { Loading } from '../components/Loading'

import FeedScreen from '../screens/FeedScreen'
import PublishScreen from '../screens/PublishScreen'
import MeScreen from '../screens/MeScreen'
import PostDetailScreen from '../screens/PostDetailScreen'
import UserProfileScreen from '../screens/UserProfileScreen'
import MembershipScreen from '../screens/MembershipScreen'
import AuthScreen from '../screens/AuthScreen'
import EditProfileScreen from '../screens/EditProfileScreen'

const Tab = createBottomTabNavigator()
const Stack = createNativeStackNavigator()

function Tabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.brand,
        tabBarInactiveTintColor: colors.textFaint,
        tabBarStyle: { borderTopColor: colors.border, height: 58, paddingBottom: 6, paddingTop: 6 },
        tabBarLabelStyle: { fontSize: 11 },
        tabBarIcon: ({ color, size, focused }) => {
          if (route.name === '發佈') {
            return (
              <View
                style={{
                  backgroundColor: colors.brand,
                  width: 42,
                  height: 30,
                  borderRadius: 10,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Ionicons name="add" size={24} color="#fff" />
              </View>
            )
          }
          const icons = {
            首頁: focused ? 'home' : 'home-outline',
            我: focused ? 'person' : 'person-outline',
          }
          return <Ionicons name={icons[route.name]} size={size} color={color} />
        },
      })}
    >
      <Tab.Screen name="首頁" component={FeedScreen} />
      <Tab.Screen name="發佈" component={PublishScreen} options={{ tabBarLabel: '' }} />
      <Tab.Screen name="我" component={MeScreen} />
    </Tab.Navigator>
  )
}

export default function RootNavigator() {
  const { loading } = useAuth()
  if (loading) return <Loading text="載入中…" />

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerTintColor: colors.text,
          headerStyle: { backgroundColor: colors.bg },
          headerShadowVisible: false,
          contentStyle: { backgroundColor: colors.bg },
        }}
      >
        <Stack.Screen name="Tabs" component={Tabs} options={{ headerShown: false }} />
        <Stack.Screen name="PostDetail" component={PostDetailScreen} options={{ title: '貼文' }} />
        <Stack.Screen name="UserProfile" component={UserProfileScreen} options={{ title: '' }} />
        <Stack.Screen name="Membership" component={MembershipScreen} options={{ title: '會員中心' }} />
        <Stack.Screen name="EditProfile" component={EditProfileScreen} options={{ title: '編輯資料' }} />
        <Stack.Screen
          name="Auth"
          component={AuthScreen}
          options={{ presentation: 'modal', title: '登入 / 註冊' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  )
}
