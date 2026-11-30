// App.js
// Main entry point for the Expense Tracker React Native app
// Sets up bottom tab navigation and stack navigation for transactions
import React from 'react';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AppLayout from './components/AppLayout';
// Import screen components
import HomeScreen from './screens/HomeScreen';
import AddAssetsScreen from './screens/AddAssetsScreen';
import TransactionScreen from './screens/TransactionScreen';
import StatsScreen from './screens/StatsScreen';
import TransactionDetailScreen from './screens/TransactionDetailScreen';
import { Ionicons } from '@expo/vector-icons';
// Create navigators
const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();
const MyTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    text: 'rgba(80, 3, 136, 1)',
    primary: '#C0C0C0',
    background: '#1ABC9C',
  },
};
// Helper HOC to wrap screens with AppLayout
function withAppLayout(Component) {
  return function Wrapper(props) {
    return (
      <AppLayout>
        <Component {...props} />
      </AppLayout>
    );
  };
}
const HomeScreenWithLayout = withAppLayout(HomeScreen);
const AddAssetsScreenWithLayout = withAppLayout(AddAssetsScreen);
const TransactionScreenWithLayout = withAppLayout(TransactionScreen);
const StatsScreenWithLayout = withAppLayout(StatsScreen);
const TransactionDetailScreenWithLayout = withAppLayout(
  TransactionDetailScreen,
);
function getTabIcon(routeName, focused) {
  if (routeName === 'Home') {
    return focused ? 'home' : 'home-outline';
  } else if (routeName === 'Stats') {
    return focused ? 'bar-chart' : 'bar-chart-outline';
  } else if (routeName === 'Add Assets') {
    return focused ? 'add-circle' : 'add-circle-outline';
  } else if (routeName === 'Transaction') {
    return focused ? 'wallet' : 'wallet-outline';
  }
  return 'ellipse-outline';
}
// Stack navigator for the Transaction tab
function TransactionStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name='Transactions'
        component={TransactionScreenWithLayout}
      />
      <Stack.Screen
        name='TransactionDetail'
        component={TransactionDetailScreenWithLayout}
      />
    </Stack.Navigator>
  );
}
export default function App() {
  return (
    <NavigationContainer theme={MyTheme}>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarShowLabel: true,
          tabBarActiveTintColor: '#5F9EA0',
          tabBarInactiveTintColor: '#5F9EA0',
          tabBarIcon: ({ focused, color, size }) => (
            <Ionicons
              name={getTabIcon(route.name, focused)}
              size={size || 24}
              color={color}
            />
          ),
        })}
      >
        <Tab.Screen name='Home' component={HomeScreenWithLayout} />
        <Tab.Screen name='Add Assets' component={AddAssetsScreenWithLayout} />
        <Tab.Screen
          name='Transaction'
          component={TransactionStack}
          options={{ headerShown: false }}
        />
        <Tab.Screen name='Stats' component={StatsScreenWithLayout} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}