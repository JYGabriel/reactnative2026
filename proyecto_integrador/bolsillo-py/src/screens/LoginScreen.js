import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../context/AuthContext';

export default function LoginScreen() {
  const auth = useAuth();
  const [password, setPassword] = useState('');
  const [confirmacion, setConfirmacion] = useState('');
  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [error, setError] = useState('');
  const [procesando, setProcesando] = useState(false);

  const confirmarRestablecimiento = () => {
    Alert.alert(
      'Restablecer contraseña',
      'Se reemplazará la contraseña actual. Tus cuentas y movimientos no se borrarán.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Restablecer',
          style: 'destructive',
          onPress: async () => {
            setProcesando(true);
            setError('');
            try {
              await auth.restablecerPassword();
              setPassword('');
              setConfirmacion('');
            } catch (storageError) {
              console.warn('Error restableciendo la contraseña:', storageError);
              setError('No se pudo restablecer la contraseña.');
            } finally {
              setProcesando(false);
            }
          },
        },
      ]
    );
  };

  const manejarAcceso = async () => {
    setError('');

    if (password.trim().length < 4) {
      setError('La contraseña debe tener al menos 4 caracteres.');
      return;
    }

    if (auth.needsSetup && password !== confirmacion) {
      setError('Las contraseñas no coinciden.');
      return;
    }

    setProcesando(true);
    try {
      if (auth.needsSetup) {
        await auth.crearPassword(password);
      } else if (!(await auth.iniciarSesion(password))) {
        setError('Contraseña incorrecta.');
        setPassword('');
      }
    } catch (storageError) {
      console.warn('Error guardando o verificando la contraseña:', storageError);
      setError('No se pudo acceder al almacenamiento seguro.');
    } finally {
      setProcesando(false);
    }
  };

  return (
    <LinearGradient colors={['#EEF4FB', '#DCEAF7', '#F7FAFC']} style={styles.gradient}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.card}>
          <View style={styles.logoBox}>
            <Ionicons name="wallet-outline" size={38} color="#FFFFFF" />
          </View>
          <Text style={styles.title}>Bolsillo PY</Text>
          <Text style={styles.subtitle}>
            {auth.needsSetup ? 'Creá la contraseña para proteger tu dinero' : 'Ingresá para continuar'}
          </Text>

          <Text style={styles.label}>Contraseña</Text>
          <View style={styles.inputWrap}>
            <Ionicons name="lock-closed-outline" size={20} color="#8693A5" />
            <TextInput
              style={styles.input}
              value={password}
              onChangeText={(texto) => {
                setPassword(texto);
                setError('');
              }}
              secureTextEntry={!mostrarPassword}
              placeholder="Mínimo 4 caracteres"
              placeholderTextColor="#A7B1BF"
              autoCapitalize="none"
              autoCorrect={false}
              editable={!procesando}
            />
            <Pressable
              onPress={() => setMostrarPassword((actual) => !actual)}
              hitSlop={8}
              accessibilityLabel={mostrarPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            >
              <Ionicons
                name={mostrarPassword ? 'eye-off-outline' : 'eye-outline'}
                size={20}
                color="#8693A5"
              />
            </Pressable>
          </View>

          {auth.needsSetup && (
            <>
              <Text style={styles.label}>Confirmar contraseña</Text>
              <View style={styles.inputWrap}>
                <Ionicons name="shield-checkmark-outline" size={20} color="#8693A5" />
                <TextInput
                  style={styles.input}
                  value={confirmacion}
                  onChangeText={(texto) => {
                    setConfirmacion(texto);
                    setError('');
                  }}
                  secureTextEntry={!mostrarPassword}
                  placeholder="Repetí la contraseña"
                  placeholderTextColor="#A7B1BF"
                  autoCapitalize="none"
                  autoCorrect={false}
                  editable={!procesando}
                  onSubmitEditing={manejarAcceso}
                />
              </View>
            </>
          )}

          {error ? <Text style={styles.error}>{error}</Text> : null}

          <Pressable
            style={[styles.button, procesando && styles.buttonDisabled]}
            onPress={manejarAcceso}
            disabled={procesando}
          >
            {procesando ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <>
                <Text style={styles.buttonText}>
                  {auth.needsSetup ? 'Crear contraseña' : 'Ingresar'}
                </Text>
                <Ionicons name="arrow-forward" size={20} color="#FFFFFF" />
              </>
            )}
          </Pressable>

          {!auth.needsSetup && (
            <Pressable
              style={styles.resetButton}
              onPress={confirmarRestablecimiento}
              disabled={procesando}
            >
              <Ionicons name="refresh-outline" size={18} color="#287DE1" />
              <Text style={styles.resetButtonText}>Restablecer contraseña</Text>
            </Pressable>
          )}
        </View>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  container: {
    flex: 1,
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: '#E3EAF1',
    shadowColor: '#1D2D45',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.12,
    shadowRadius: 20,
    elevation: 8,
  },
  logoBox: {
    width: 72,
    height: 72,
    borderRadius: 22,
    backgroundColor: '#287DE1',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: 14,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#1D2D45',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: '#748198',
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 24,
  },
  label: {
    color: '#526179',
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 8,
  },
  inputWrap: {
    height: 52,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#DDE5EF',
    backgroundColor: '#F9FBFD',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    marginBottom: 14,
  },
  input: {
    flex: 1,
    height: '100%',
    color: '#1D2D45',
    paddingHorizontal: 10,
  },
  error: {
    color: '#C94F4F',
    fontSize: 13,
    marginBottom: 10,
  },
  button: {
    height: 54,
    borderRadius: 14,
    backgroundColor: '#287DE1',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 4,
  },
  buttonDisabled: { opacity: 0.7 },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
  },
  resetButton: {
    minHeight: 44,
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  resetButtonText: {
    color: '#287DE1',
    fontSize: 14,
    fontWeight: '700',
  },
});
