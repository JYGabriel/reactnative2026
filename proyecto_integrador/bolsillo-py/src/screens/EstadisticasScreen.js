import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  ActivityIndicator,
} from 'react-native';
import Svg, { G, Circle } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import AppLayout from '../components/AppLayout';
import { useFinance } from '../context/FinanceContext';
import EntidadLogo from '../components/EntidadLogo';

const COLORES_CATEGORIA = [
  '#287DE1',
  '#20B883',
  '#E0AE4D',
  '#E8756F',
  '#8C7AD6',
  '#D77F93',
  '#2BB9A8',
];

const formatearGs = (monto) =>
  `Gs. ${Number(monto || 0).toLocaleString('es-PY')}`;

const esCuentaEfectivo = (cuenta) => {
  if (!cuenta || typeof cuenta !== 'object') return false;
  const id = String(cuenta.id || '').trim().toLowerCase();
  const nombre = String(cuenta.nombre || '').trim().toLowerCase();
  return id === 'efectivo' || nombre === 'efectivo';
};

const extraerPuntosAsesoria = (asesoria) => {
  if (!asesoria) return [];
  if (Array.isArray(asesoria)) {
    return asesoria
      .map((item) =>
        typeof item === 'string'
          ? item
          : item?.texto || item?.mensaje || item?.recomendacion || item?.titulo || ''
      )
      .filter(Boolean);
  }
  if (typeof asesoria === 'object') {
    const candidatos =
      asesoria.recomendaciones ||
      asesoria.consejos ||
      asesoria.puntos ||
      asesoria.items ||
      [];
    if (Array.isArray(candidatos)) {
      return candidatos
        .map((item) =>
          typeof item === 'string'
            ? item
            : item?.texto || item?.mensaje || item?.recomendacion || item?.titulo || ''
        )
        .filter(Boolean);
    }
  }
  return [];
};

const extraerResumenAsesoria = (asesoria) => {
  if (!asesoria) return '';
  if (typeof asesoria === 'string') return asesoria;
  if (typeof asesoria === 'object') {
    return (
      asesoria.resumen ||
      asesoria.diagnostico ||
      asesoria.mensaje ||
      asesoria.respuesta ||
      asesoria.analisis ||
      ''
    );
  }
  return String(asesoria);
};

function GraficoCircularCategorias({ categorias, total }) {
  const size = 164;
  const strokeWidth = 24;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const center = size / 2;

  return (
    <View style={styles.chartBox}>
      <View style={{ width: size, height: size, justifyContent: 'center', alignItems: 'center' }}>
        <Svg width={size} height={size}>
          <G rotation="-90" origin={`${center}, ${center}`}>
            <Circle
              cx={center}
              cy={center}
              r={radius}
              stroke="#E7EDF3"
              strokeWidth={strokeWidth}
              fill="none"
            />
            {categorias.map(([categoria, monto], index) => {
              const valor = Number(monto) || 0;
              const fraccion = total > 0 ? valor / total : 0;
              const dashLength = fraccion * circumference;
              const fraccionPrevia =
                total > 0
                  ? categorias
                      .slice(0, index)
                      .reduce((suma, [, montoPrevio]) => suma + (Number(montoPrevio) || 0), 0) /
                    total
                  : 0;
              const dashOffset = -(fraccionPrevia * circumference);
              const color = COLORES_CATEGORIA[index % COLORES_CATEGORIA.length];

              if (dashLength <= 0) return null;

              return (
                <Circle
                  key={categoria}
                  cx={center}
                  cy={center}
                  r={radius}
                  stroke={color}
                  strokeWidth={strokeWidth}
                  strokeDasharray={`${dashLength} ${circumference}`}
                  strokeDashoffset={dashOffset}
                  fill="none"
                />
              );
            })}
          </G>
        </Svg>
        <View style={styles.chartCenterLabel}>
          <Text style={styles.chartCenterSub}>Total Gastos</Text>
          <Text style={styles.chartCenterTotal}>{formatearGs(total)}</Text>
        </View>
      </View>
    </View>
  );
}

export default function EstadisticasScreen() {
  const finance = useFinance() || {};
  const cuentas = Array.isArray(finance.cuentas) ? finance.cuentas : [];
  const movimientos = Array.isArray(finance.movimientos) ? finance.movimientos : [];
  const totalIngresos = Number(finance.totalIngresos || 0);
  const totalGastos = Number(finance.totalGastos || 0);
  const balance = totalIngresos - totalGastos;

  const asesoriaCDA = finance.asesoriaCDA || null;
  const cargandoAsesoria = Boolean(finance.cargandoAsesoria);
  const errorAsesoria = finance.errorAsesoria || null;
  const solicitarAsesoriaCDA =
    typeof finance.solicitarAsesoriaCDA === 'function'
      ? finance.solicitarAsesoriaCDA
      : async () => null;

  const resumenCDA = extraerResumenAsesoria(asesoriaCDA);
  const puntosCDA = extraerPuntosAsesoria(asesoriaCDA);
  const tituloCDA =
    (typeof asesoriaCDA === 'object' && asesoriaCDA?.titulo) || 'Asesoría CDA';

  const totalPositivoCuentas = cuentas.reduce(
    (acc, c) => acc + (c && Number(c.saldo) > 0 ? Number(c.saldo) : 0),
    0
  );

  const gastosPorCategoria = movimientos
    .filter((m) => m && m.tipo === 'gasto')
    .reduce((acc, item) => {
      const cat = item.categoria || 'Otros';
      const montoItem = Number(item.monto) || 0;
      acc[cat] = (acc[cat] || 0) + montoItem;
      return acc;
    }, {});

  const categoriasOrdenadas = Object.entries(gastosPorCategoria).sort(
    (a, b) => b[1] - a[1]
  );

  const totalCategorias = categoriasOrdenadas.reduce(
    (acc, [, monto]) => acc + (Number(monto) || 0),
    0
  );

  const renderAvatarCuenta = (cuenta) => {
    if (esCuentaEfectivo(cuenta)) {
      return (
        <View style={styles.efectivoIconBox}>
          <Ionicons name="cash-outline" size={20} color="#20B883" />
        </View>
      );
    }

    return (
      <EntidadLogo
        logo={cuenta.logo}
        nombre={cuenta.nombre || ''}
        color={cuenta.color || '#287DE1'}
        size={36}
      />
    );
  };

  return (
    <AppLayout>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 30 }}>
        <Text style={styles.title}>Estadísticas</Text>

        {/* Tarjeta de Asesoría CDA */}
        <View style={styles.cdaCard}>
          <View style={styles.cdaHeader}>
            <View style={styles.cdaIconBadge}>
              <Ionicons name="sparkles" size={18} color="#287DE1" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.cdaTitle}>{tituloCDA}</Text>
              <Text style={styles.cdaSubtitle}>
                Análisis financiero conectado a tu backend Node.js
              </Text>
            </View>
            <Pressable
              style={[styles.cdaBtn, cargandoAsesoria && styles.cdaBtnDisabled]}
              onPress={solicitarAsesoriaCDA}
              disabled={cargandoAsesoria}
            >
              {cargandoAsesoria ? (
                <ActivityIndicator size="small" color="#1D2D45" />
              ) : (
                <>
                  <Ionicons name="refresh-outline" size={15} color="#1D2D45" />
                  <Text style={styles.cdaBtnText}>
                    {asesoriaCDA ? 'Actualizar' : 'Consultar'}
                  </Text>
                </>
              )}
            </Pressable>
          </View>

          {cargandoAsesoria ? (
            <View style={styles.cdaLoadingRow}>
              <ActivityIndicator size="small" color="#287DE1" />
              <Text style={styles.cdaHelperText}>
                Consultando motor de asesoría CDA...
              </Text>
            </View>
          ) : errorAsesoria ? (
            <View style={styles.cdaErrorBox}>
              <Ionicons name="warning-outline" size={18} color="#E8756F" />
              <Text style={styles.cdaErrorText}>{errorAsesoria}</Text>
            </View>
          ) : asesoriaCDA ? (
            <View style={styles.cdaBody}>
              {resumenCDA ? (
                <Text style={styles.cdaSummary}>{resumenCDA}</Text>
              ) : null}
              {puntosCDA.length > 0 ? (
                <View style={styles.cdaBullets}>
                  {puntosCDA.map((punto, idx) => (
                    <View key={`cda-punto-${idx}`} style={styles.cdaBulletItem}>
                      <Ionicons
                        name="checkmark-circle-outline"
                        size={16}
                        color="#20B883"
                        style={{ marginTop: 2 }}
                      />
                      <Text style={styles.cdaBulletText}>{punto}</Text>
                    </View>
                  ))}
                </View>
              ) : !resumenCDA ? (
                <Text style={styles.cdaHelperText}>
                  Asesoría recibida correctamente.
                </Text>
              ) : null}
            </View>
          ) : (
            <Text style={styles.cdaHelperText}>
              Tocá Consultar para enviar tus saldos, ingresos y gastos al motor CDA y recibir recomendaciones.
            </Text>
          )}
        </View>

        {/* Resumen Ingresos vs Gastos */}
        <View style={styles.summaryRow}>
          <View style={styles.summaryCard}>
            <View style={styles.summaryHeader}>
              <Ionicons name="arrow-up-circle" size={18} color="#20B883" />
              <Text style={styles.summaryLabel}>Ingresos</Text>
            </View>
            <Text style={[styles.summaryValue, { color: '#20B883' }]}>
              {formatearGs(totalIngresos)}
            </Text>
          </View>

          <View style={styles.summaryCard}>
            <View style={styles.summaryHeader}>
              <Ionicons name="arrow-down-circle" size={18} color="#E8756F" />
              <Text style={styles.summaryLabel}>Gastos</Text>
            </View>
            <Text style={[styles.summaryValue, { color: '#E8756F' }]}>
              {formatearGs(totalGastos)}
            </Text>
          </View>
        </View>

        {/* Balance Neto */}
        <View style={styles.balanceCard}>
          <Text style={styles.balanceLabel}>Balance del período (Ingresos - Gastos)</Text>
          <Text
            style={[
              styles.balanceValue,
              { color: balance >= 0 ? '#287DE1' : '#E8756F' },
            ]}
          >
            {balance >= 0 ? '+' : ''} {formatearGs(balance)}
          </Text>
        </View>

        {/* Distribución por Cuenta */}
        <Text style={styles.sectionTitle}>Distribución por Cuenta</Text>
        <View style={styles.categoriesCard}>
          {cuentas.map((cuenta, index) => {
            if (!cuenta) return null;
            const saldo = Number(cuenta.saldo) || 0;
            const porcentaje =
              totalPositivoCuentas > 0 && saldo > 0
                ? Math.round((saldo / totalPositivoCuentas) * 100)
                : 0;
            const esEfectivo = esCuentaEfectivo(cuenta);
            const colorBarra = cuenta.color || (esEfectivo ? '#20B883' : '#287DE1');

            return (
              <View key={String(cuenta.id || `cuenta-${index}`)} style={styles.accountRow}>
                <View style={styles.accountHeader}>
                  {renderAvatarCuenta(cuenta)}
                  <View style={{ flex: 1, marginLeft: 10 }}>
                    <Text style={styles.catName}>{cuenta.nombre || 'Cuenta'}</Text>
                    <Text style={styles.accountAlias}>
                      {cuenta.alias || (esEfectivo ? 'Billetera' : 'Cuenta principal')}
                    </Text>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={styles.accountBalance}>{formatearGs(saldo)}</Text>
                    <Text style={styles.accountPercent}>{porcentaje}%</Text>
                  </View>
                </View>

                <View style={styles.barBackground}>
                  <View
                    style={[
                      styles.barFill,
                      {
                        width: `${porcentaje}%`,
                        backgroundColor: colorBarra,
                      },
                    ]}
                  />
                </View>
              </View>
            );
          })}
        </View>

        {/* Gastos por Categoría (Gráfico Circular + Leyenda) */}
        <Text style={[styles.sectionTitle, { marginTop: 22 }]}>Gastos por Categoría</Text>

        {categoriasOrdenadas.length === 0 ? (
          <View style={styles.emptyBox}>
            <Ionicons name="pie-chart-outline" size={42} color="#8793A4" />
            <Text style={styles.emptyText}>
              Registrá algunos gastos para ver tu desglose por categoría.
            </Text>
          </View>
        ) : (
          <View style={styles.categoriesCard}>
            <GraficoCircularCategorias
              categorias={categoriasOrdenadas}
              total={totalCategorias}
            />

            <View style={styles.legendList}>
              {categoriasOrdenadas.map(([categoria, monto], index) => {
                const montoNum = Number(monto) || 0;
                const porcentaje =
                  totalCategorias > 0
                    ? Math.round((montoNum / totalCategorias) * 100)
                    : 0;
                const color = COLORES_CATEGORIA[index % COLORES_CATEGORIA.length];

                return (
                  <View key={categoria} style={styles.legendItem}>
                    <View style={styles.legendLeft}>
                      <View style={[styles.legendDot, { backgroundColor: color }]} />
                      <Text style={styles.catName}>{categoria}</Text>
                    </View>
                    <Text style={styles.catAmount}>
                      {formatearGs(montoNum)} ({porcentaje}%)
                    </Text>
                  </View>
                );
              })}
            </View>
          </View>
        )}
      </ScrollView>
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 26, fontWeight: '800', color: '#1D2D45', marginTop: 16, marginBottom: 20 },
  cdaCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#DCEBFF',
    gap: 10,
  },
  cdaHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  cdaIconBadge: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: 'rgba(40, 125, 225, 0.10)',
    borderWidth: 1,
    borderColor: 'rgba(40, 125, 225, 0.22)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cdaTitle: { color: '#1D2D45', fontSize: 15, fontWeight: '700' },
  cdaSubtitle: { color: '#748198', fontSize: 11, marginTop: 1 },
  cdaBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#287DE1',
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 11,
  },
  cdaBtnDisabled: { opacity: 0.65 },
  cdaBtnText: { color: '#1D2D45', fontSize: 12, fontWeight: '700' },
  cdaLoadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 4,
  },
  cdaHelperText: { color: '#748198', fontSize: 13, lineHeight: 18 },
  cdaErrorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(232, 117, 111, 0.10)',
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: 'rgba(232, 117, 111, 0.22)',
  },
  cdaErrorText: { color: '#B84C47', fontSize: 12, flex: 1, lineHeight: 17 },
  cdaBody: { gap: 8 },
  cdaSummary: { color: '#34445B', fontSize: 13, lineHeight: 19 },
  cdaBullets: { gap: 6 },
  cdaBulletItem: { flexDirection: 'row', alignItems: 'flex-start', gap: 7 },
  cdaBulletText: { color: '#53647A', fontSize: 13, lineHeight: 18, flex: 1 },
  summaryRow: { flexDirection: 'row', gap: 10, marginBottom: 12 },
  summaryCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 15,
    borderWidth: 1,
    borderColor: '#E3EAF1',
  },
  summaryHeader: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 6 },
  summaryLabel: { color: '#748198', fontSize: 13, fontWeight: '600' },
  summaryValue: { fontSize: 16, fontWeight: '700' },
  balanceCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 17,
    padding: 18,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#E3EAF1',
  },
  balanceLabel: { color: '#748198', fontSize: 13 },
  balanceValue: { fontSize: 24, fontWeight: '800', marginTop: 4 },
  sectionTitle: { color: '#34445B', fontSize: 16, fontWeight: '600', marginBottom: 12 },
  emptyBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 30,
    alignItems: 'center',
    gap: 10,
  },
  emptyText: { color: '#8693A5', fontSize: 14, textAlign: 'center' },
  categoriesCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 17,
    gap: 14,
    borderWidth: 1,
    borderColor: '#E3EAF1',
  },
  accountRow: { gap: 8 },
  accountHeader: { flexDirection: 'row', alignItems: 'center' },
  efectivoIconBox: {
    width: 36,
    height: 36,
    borderRadius: 9,
    backgroundColor: 'rgba(32, 184, 131, 0.10)',
    borderWidth: 1,
    borderColor: 'rgba(32, 184, 131, 0.22)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  accountAlias: { color: '#748198', fontSize: 12, marginTop: 1 },
  accountBalance: { color: '#1D2D45', fontSize: 14, fontWeight: '700' },
  accountPercent: { color: '#748198', fontSize: 11, marginTop: 1 },
  catName: { color: '#1D2D45', fontSize: 14, fontWeight: '600' },
  catAmount: { color: '#53647A', fontSize: 13, fontWeight: '600' },
  barBackground: {
    height: 8,
    backgroundColor: '#F4F7FA',
    borderRadius: 6,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    backgroundColor: '#287DE1',
    borderRadius: 6,
  },
  chartBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
  },
  chartCenterLabel: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    maxWidth: 96,
  },
  chartCenterSub: {
    color: '#748198',
    fontSize: 10,
    fontWeight: '600',
  },
  chartCenterTotal: {
    color: '#1D2D45',
    fontSize: 12,
    fontWeight: '800',
    marginTop: 2,
    textAlign: 'center',
  },
  legendList: {
    gap: 10,
  },
  legendItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  legendLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
});