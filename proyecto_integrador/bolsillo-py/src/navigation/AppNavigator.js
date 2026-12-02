import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, View } from 'react-native';
import InicioScreen from '../screens/InicioScreen';
import AgregarScreen from '../screens/AgregarScreen';
import MovimientosScreen from '../screens/MovimientosScreen';
import EstadisticasScreen from '../screens/EstadisticasScreen';
import LoginScreen from '../screens/LoginScreen';
import { useAuth } from '../context/AuthContext';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function MainTabs() {
  return (
    <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarStyle: {
            backgroundColor: '#FFFFFF',
            borderTopColor: '#E3EAF1',
            borderTopWidth: 1,
            height: 70,
            paddingTop: 8,
            paddingBottom: 7,
            elevation: 12,
          },
          tabBarActiveTintColor: '#287DE1',
          tabBarInactiveTintColor: '#8693A5',
          tabBarLabelStyle: {
            fontSize: 11,
            fontWeight: '600',
            marginTop: 2,
          },
          tabBarIcon: ({ color, size }) => {
            const iconos = {
              Inicio: 'wallet-outline',
              Agregar: 'add-circle-outline',
              Movimientos: 'list-outline',
              Estadísticas: 'bar-chart-outline',
            };
            return <Ionicons name={iconos[route.name]} size={size} color={color} />;
          },
        })}
    >
      <Tab.Screen name="Inicio" component={InicioScreen} />
      <Tab.Screen name="Agregar" component={AgregarScreen} />
      <Tab.Screen name="Movimientos" component={MovimientosScreen} />
      <Tab.Screen name="Estadísticas" component={EstadisticasScreen} />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  const auth = useAuth();

  if (auth?.isLoading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator size="large" color="#287DE1" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {auth?.isUnlocked ? (
          <Stack.Screen name="App" component={MainTabs} />
        ) : (
          <Stack.Screen name="Login" component={LoginScreen} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}