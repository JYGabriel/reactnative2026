import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  Alert,
  Image,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AppLayout from '../components/AppLayout';
import { useFinance } from '../context/FinanceContext';
import EntidadLogo from '../components/EntidadLogo';

const formatearGs = (monto) =>
  `Gs. ${Number(monto || 0).toLocaleString('es-PY')}`;

const formatearFecha = (iso) => {
  if (!iso) return '';
  const fecha = new Date(iso);
  if (Number.isNaN(fecha.getTime())) return '';
  return fecha.toLocaleDateString('es-PY', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const esCuentaEfectivo = (cuenta) => {
  if (!cuenta || typeof cuenta !== 'object') return false;
  const id = String(cuenta.id || '').trim().toLowerCase();
  const nombre = String(cuenta.nombre || '').trim().toLowerCase();
  return id === 'efectivo' || nombre === 'efectivo';
};

export default function MovimientosScreen() {
  const finance = useFinance() || {};
  const movimientos = Array.isArray(finance.movimientos) ? finance.movimientos : [];
  const cuentas = Array.isArray(finance.cuentas) ? finance.cuentas : [];
  const eliminarMovimiento =
    typeof finance.eliminarMovimiento === 'function'
      ? finance.eliminarMovimiento
      : () => {};

  const [filtro, setFiltro] = useState('todos'); // 'todos' | 'gasto' | 'ingreso'
  const [comprobanteVisible, setComprobanteVisible] = useState(null);

  const obtenerCuenta = (movimiento) => {
    const mov = movimiento && typeof movimiento === 'object' ? movimiento : {};
    const encontrada = cuentas.find(
      (c) =>
        c &&
        ((mov.cuentaId && c.id === mov.cuentaId) ||
          (mov.cuentaNombre && c.nombre === mov.cuentaNombre))
    );

    if (encontrada) {
      return encontrada;
    }

    const nombreFallback = mov.cuentaNombre || 'Efectivo';
    const esEfectivoFallback = String(nombreFallback).trim().toLowerCase() === 'efectivo';

    return {
      id: esEfectivoFallback ? 'efectivo' : mov.cuentaId || null,
      nombre: nombreFallback,
      color: esEfectivoFallback ? '#20B883' : '#287DE1',
      logo: null,
    };
  };

  const confirmarEliminarMovimiento = (movimiento) => {
    if (!movimiento || !movimiento.id) return;

    const esIngreso = movimiento.tipo === 'ingreso';
    const signo = esIngreso ? '+' : '-';

    Alert.alert(
      'Eliminar movimiento',
      `¿Seguro que querés eliminar "${movimiento.descripcion || 'este movimiento'}" (${signo} ${formatearGs(movimiento.monto)})? Se revertirá el saldo en la cuenta.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: () => eliminarMovimiento(movimiento.id),
        },
      ]
    );
  };

  const listaFiltrada = movimientos.filter((m) => {
    if (!m || typeof m !== 'object') return false;
    if (filtro === 'todos') return true;
    return m.tipo === filtro;
  });

  const renderAvatarCuenta = (cuenta) => {
    if (esCuentaEfectivo(cuenta)) {
      return (
        <View style={styles.efectivoIconBox}>
          <Ionicons name="cash-outline" size={22} color="#20B883" />
        </View>
      );
    }

    return (
      <EntidadLogo
        logo={cuenta.logo}
        nombre={cuenta.nombre || ''}
        color={cuenta.color || '#287DE1'}
        size={42}
      />
    );
  };

  return (
    <AppLayout>
      <Text style={styles.title}>Movimientos</Text>

      {/* Filtros */}
      <View style={styles.filterRow}>
        {[
          { key: 'todos', label: 'Todos' },
          { key: 'gasto', label: 'Gastos' },
          { key: 'ingreso', label: 'Ingresos' },
        ].map((item) => {
          const activo = filtro === item.key;
          return (
            <Pressable
              key={item.key}
              style={[styles.filterBtn, activo && styles.filterBtnActive]}
              onPress={() => setFiltro(item.key)}
            >
              <Text style={[styles.filterText, activo && styles.filterTextActive]}>
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Lista o Estado Vacío */}
      <FlatList
        data={listaFiltrada}
        keyExtractor={(item, index) => String(item?.id || `mov-${index}`)}
        contentContainerStyle={{ paddingBottom: 24, flexGrow: 1 }}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Ionicons name="receipt-outline" size={44} color="#8793A4" />
            <Text style={styles.emptyText}>Todavía no hay movimientos registrados.</Text>
          </View>
        }
        renderItem={({ item }) => {
          if (!item) return null;
          const esIngreso = item.tipo === 'ingreso';
          const cuenta = obtenerCuenta(item);
          const fechaTexto = formatearFecha(item.fecha);

          return (
            <View style={styles.card}>
              <View style={styles.logoWrapper}>
                {renderAvatarCuenta(cuenta)}
                <View
                  style={[
                    styles.typeBadge,
                    { backgroundColor: esIngreso ? '#20B883' : '#E8756F' },
                  ]}
                >
                  <Ionicons
                    name={esIngreso ? 'arrow-up' : 'arrow-down'}
                    size={10}
                    color="#1D2D45"
                  />
                </View>
              </View>

              <View style={{ flex: 1 }}>
                <Text style={styles.desc}>{item.descripcion || 'Movimiento'}</Text>
                <Text style={styles.meta}>
                  {item.categoria || 'General'} • {cuenta.nombre}
                </Text>
                {fechaTexto ? <Text style={styles.date}>{fechaTexto}</Text> : null}
              </View>

              <View style={styles.rightColumn}>
                <Text style={[styles.amount, { color: esIngreso ? '#20B883' : '#E8756F' }]}>
                  {esIngreso ? '+' : '-'} {formatearGs(item.monto)}
                </Text>
                {item.comprobanteUri ? (
                  <Pressable
                    onPress={() => setComprobanteVisible(item.comprobanteUri)}
                    accessibilityLabel="Ver comprobante"
                  >
                    <Image
                      source={{ uri: item.comprobanteUri }}
                      style={styles.receiptThumbnail}
                    />
                  </Pressable>
                ) : null}
                <Pressable
                  onPress={() => confirmarEliminarMovimiento(item)}
                  style={styles.deleteBtn}
                  hitSlop={8}
                >
                  <Ionicons name="trash-outline" size={17} color="#E8756F" />
                </Pressable>
              </View>
            </View>
          );
        }}
      />
      <Modal
        visible={Boolean(comprobanteVisible)}
        transparent
        animationType="fade"
        onRequestClose={() => setComprobanteVisible(null)}
      >
        <View style={styles.receiptModal}>
          <Pressable
            onPress={() => setComprobanteVisible(null)}
            style={styles.receiptModalClose}
            accessibilityLabel="Cerrar comprobante"
          >
            <Ionicons name="close" size={28} color="#FFFFFF" />
          </Pressable>
          {comprobanteVisible ? (
            <Image
              source={{ uri: comprobanteVisible }}
              style={styles.receiptFullImage}
              resizeMode="contain"
            />
          ) : null}
        </View>
      </Modal>
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 26, fontWeight: '800', color: '#1D2D45', marginTop: 16, marginBottom: 18 },
  filterRow: { flexDirection: 'row', gap: 10, marginBottom: 18 },
  filterBtn: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E3EAF1',
  },
  filterBtnActive: { backgroundColor: '#287DE1', borderColor: '#287DE1' },
  filterText: { color: '#748198', fontWeight: '600', fontSize: 13 },
  filterTextActive: { color: '#1D2D45' },
  emptyBox: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 10, marginTop: 60 },
  emptyText: { color: '#8693A5', fontSize: 15 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 17,
    padding: 14,
    marginBottom: 11,
    gap: 12,
    borderWidth: 1,
    borderColor: '#E3EAF1',
  },
  logoWrapper: {
    position: 'relative',
  },
  efectivoIconBox: {
    width: 42,
    height: 42,
    borderRadius: 10.5,
    backgroundColor: 'rgba(32, 184, 131, 0.10)',
    borderWidth: 1,
    borderColor: 'rgba(32, 184, 131, 0.22)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  typeBadge: {
    position: 'absolute',
    right: -3,
    bottom: -3,
    width: 18,
    height: 18,
    borderRadius: 9,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  desc: { color: '#1D2D45', fontSize: 15, fontWeight: '600' },
  meta: { color: '#748198', fontSize: 12, marginTop: 2 },
  date: { color: '#8693A5', fontSize: 11, marginTop: 2 },
  rightColumn: { alignItems: 'flex-end', gap: 6 },
  amount: { fontSize: 14, fontWeight: '700' },
  deleteBtn: { padding: 4 },
  receiptThumbnail: { width: 42, height: 42, borderRadius: 10 },
  receiptModal: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.94)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  receiptModalClose: {
    alignSelf: 'flex-end',
    padding: 8,
  },
  receiptFullImage: { width: '100%', flex: 1 },
});