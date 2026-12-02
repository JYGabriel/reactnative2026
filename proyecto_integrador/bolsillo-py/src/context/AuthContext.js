import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { AppState, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';

const PASSWORD_KEY = 'bolsillo_py_password';
const WEB_PASSWORD_KEY = '@bolsillo_py:password_v1';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [isLoading, setIsLoading] = useState(true);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [isUnlocked, setIsUnlocked] = useState(false);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextState) => {
      if (nextState !== 'active') {
        setIsUnlocked(false);
      }
    });

    return () => subscription.remove();
  }, []);

  useEffect(() => {
    let activo = true;

    const cargarEstado = async () => {
      try {
        const guardada =
          Platform.OS === 'web'
            ? await AsyncStorage.getItem(WEB_PASSWORD_KEY)
            : await SecureStore.getItemAsync(PASSWORD_KEY);

        if (activo) setNeedsSetup(!guardada);
      } catch (error) {
        console.warn('Error cargando la contraseña local:', error);
        if (activo) setNeedsSetup(true);
      } finally {
        if (activo) setIsLoading(false);
      }
    };

    cargarEstado();
    return () => {
      activo = false;
    };
  }, []);

  const crearPassword = useCallback(async (password) => {
    if (Platform.OS === 'web') {
      await AsyncStorage.setItem(WEB_PASSWORD_KEY, password);
    } else {
      await SecureStore.setItemAsync(PASSWORD_KEY, password);
    }
    setNeedsSetup(false);
    setIsUnlocked(true);
  }, []);

  const iniciarSesion = useCallback(async (password) => {
    const guardada =
      Platform.OS === 'web'
        ? await AsyncStorage.getItem(WEB_PASSWORD_KEY)
        : await SecureStore.getItemAsync(PASSWORD_KEY);

    if (!guardada || password !== guardada) {
      return false;
    }

    setIsUnlocked(true);
    return true;
  }, []);

  const cerrarSesion = useCallback(() => {
    setIsUnlocked(false);
  }, []);

  const restablecerPassword = useCallback(async () => {
    if (Platform.OS === 'web') {
      await AsyncStorage.removeItem(WEB_PASSWORD_KEY);
    } else {
      await SecureStore.deleteItemAsync(PASSWORD_KEY);
    }
    setIsUnlocked(false);
    setNeedsSetup(true);
  }, []);

  const value = useMemo(
    () => ({
      isLoading,
      needsSetup,
      isUnlocked,
      crearPassword,
      iniciarSesion,
      cerrarSesion,
      restablecerPassword,
    }),
    [isLoading, needsSetup, isUnlocked, crearPassword, iniciarSesion, cerrarSesion, restablecerPassword]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
