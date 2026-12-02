import React, { useState, useMemo, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  ScrollView,
  Alert,
  Image,
  Modal,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Directory, File, Paths } from 'expo-file-system';
import AppLayout from '../components/AppLayout';
import EntidadLogo from '../components/EntidadLogo';
import { useFinance } from '../context/FinanceContext';

const BASE_GASTO = [
  'Comida',
  'Transporte',
  'Supermercado',
  'Servicios',
  'Salud',
  'Ocio',
  'Vivienda',
  'Educación',
  'Ropa',
  'Mascotas',
  'Suscripciones',
  'Otros',
];

const BASE_INGRESO = [
  'Sueldo',
  'Freelance',
  'Ventas',
  'Regalo',
  'Inversiones',
  'Reembolso',
  'Aguinaldo',
  'Otros',
];

const CUENTAS_VACIAS = [];

const esCuentaEfectivo = (cuenta) => {
  if (!cuenta || typeof cuenta !== 'object') return false;
  const id = String(cuenta.id || '').trim().toLowerCase();
  const nombre = String(cuenta.nombre || '').trim().toLowerCase();
  return id === 'efectivo' || nombre === 'efectivo';
};

const limpiarNombre = (texto) =>
  String(texto || '')
    .trim()
    .replace(/\s+/g, ' ');

export default function AgregarScreen({ navigation }) {
  const finance = useFinance() || {};
  const cuentas = Array.isArray(finance.cuentas) ? finance.cuentas : CUENTAS_VACIAS;
  const agregarMovimiento =
    typeof finance.agregarMovimiento === 'function' ? finance.agregarMovimiento : () => {};
  const agregarCategoriaCtx =
    typeof finance.agregarCategoria === 'function' ? finance.agregarCategoria : null;
  const eliminarCategoriaCtx =
    typeof finance.eliminarCategoria === 'function' ? finance.eliminarCategoria : null;

  const [tipo, setTipo] = useState('gasto'); // 'gasto' | 'ingreso'
  const [monto, setMonto] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [categoria, setCategoria] = useState('Comida');
  const [cuentaId, setCuentaId] = useState(cuentas[0]?.id || 'efectivo');

  const [customGasto, setCustomGasto] = useState([]);
  const [customIngreso, setCustomIngreso] = useState([]);
  const [mostrarCrearCategoria, setMostrarCrearCategoria] = useState(false);
  const [nuevaCategoriaNombre, setNuevaCategoriaNombre] = useState('');
  const [comprobanteUri, setComprobanteUri] = useState(null);
  const [camaraVisible, setCamaraVisible] = useState(false);
  const [camaraLista, setCamaraLista] = useState(false);
  const [capturando, setCapturando] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const camaraRef = useRef(null);
  const [permisoCamara, solicitarPermisoCamara] = useCameraPermissions();

  const categorias = useMemo(() => {
    const base = tipo === 'gasto' ? BASE_GASTO : BASE_INGRESO;
    const ctxList =
      tipo === 'gasto' ? finance.categoriasGasto : finance.categoriasIngreso;
    const localCustom = tipo === 'gasto' ? customGasto : customIngreso;

    const candidatos = Array.isArray(ctxList) && ctxList.length > 0
      ? [...ctxList, ...localCustom]
      : [...base.filter((c) => c !== 'Otros'), ...localCustom, 'Otros'];

    const sinOtros = [];
    const vistas = new Set();
    for (const item of candidatos) {
      const limpio = limpiarNombre(item);
      if (!limpio) continue;
      const clave = limpio.toLowerCase();
      if (clave === 'otros' || vistas.has(clave)) continue;
      vistas.add(clave);
      sinOtros.push(limpio);
    }

    return [...sinOtros, 'Otros'];
  }, [tipo, finance.categoriasGasto, finance.categoriasIngreso, customGasto, customIngreso]);

  const nombresBaseActuales = useMemo(() => {
    const base = tipo === 'gasto' ? BASE_GASTO : BASE_INGRESO;
    return new Set(base.map((c) => c.toLowerCase()));
  }, [tipo]);

  const cambiarTipo = (nuevoTipo) => {
    setTipo(nuevoTipo);
    if (nuevoTipo === 'ingreso') setComprobanteUri(null);
    setMostrarCrearCategoria(false);
    setNuevaCategoriaNombre('');
    const base = nuevoTipo === 'gasto' ? BASE_GASTO : BASE_INGRESO;
    setCategoria(base[0] || 'Otros');
  };

  const handleSeleccionarCategoria = (cat) => {
    if (cat === 'Otros') {
      setCategoria('Otros');
      setMostrarCrearCategoria(true);
      return;
    }
    setCategoria(cat);
    setMostrarCrearCategoria(false);
  };

  const handleCrearCategoria = () => {
    const limpio = limpiarNombre(nuevaCategoriaNombre);
    if (!limpio) {
      Alert.alert('Nombre vacío', 'Escribí un nombre para la categoría.');
      return;
    }
    if (limpio.toLowerCase() === 'otros') {
      Alert.alert('Nombre reservado', 'Ya existe la categoría "Otros".');
      return;
    }

    if (agregarCategoriaCtx) {
      agregarCategoriaCtx(tipo, limpio);
    }

    if (tipo === 'gasto') {
      setCustomGasto((prev) =>
        prev.some((c) => c.toLowerCase() === limpio.toLowerCase()) ? prev : [...prev, limpio]
      );
    } else {
      setCustomIngreso((prev) =>
        prev.some((c) => c.toLowerCase() === limpio.toLowerCase()) ? prev : [...prev, limpio]
      );
    }

    setCategoria(limpio);
    setNuevaCategoriaNombre('');
    setMostrarCrearCategoria(false);
  };

  const ejecutarEliminarCategoria = (cat) => {
    if (eliminarCategoriaCtx) {
      eliminarCategoriaCtx(tipo, cat);
    }

    if (tipo === 'gasto') {
      setCustomGasto((prev) =>
        prev.filter((c) => c.toLowerCase() !== cat.toLowerCase())
      );
    } else {
      setCustomIngreso((prev) =>
        prev.filter((c) => c.toLowerCase() !== cat.toLowerCase())
      );
    }

    if (categoria.toLowerCase() === cat.toLowerCase()) {
      setCategoria(categorias[0] || 'Otros');
    }
  };

  const confirmarEliminarCategoria = (cat) => {
    const esEliminable =
      cat &&
      cat.toLowerCase() !== 'otros' &&
      !nombresBaseActuales.has(cat.toLowerCase());

    if (!esEliminable) return;

    Alert.alert(
      'Eliminar categoría',
      `¿Querés eliminar la categoría "${cat}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: () => ejecutarEliminarCategoria(cat),
        },
      ]
    );
  };

  const abrirCamara = async () => {
    if (Platform.OS === 'web') {
      Alert.alert(
        'Función móvil',
        'La captura de comprobantes está disponible en Android e iOS.'
      );
      return;
    }

    try {
      if (!permisoCamara?.granted) {
        const resultado = await solicitarPermisoCamara();
        if (!resultado.granted) {
          Alert.alert(
            'Permiso necesario',
            'Autoriza el acceso a la cámara para fotografiar un comprobante.'
          );
          return;
        }
      }
    } catch (error) {
      Alert.alert(
        'No se pudo solicitar el permiso',
        error?.message || 'Revisa los permisos de cámara en la configuración.'
      );
      return;
    }

    setCamaraLista(false);
    setCamaraVisible(true);
  };

  const tomarFoto = async () => {
    if (!camaraRef.current || !camaraLista || capturando) return;

    setCapturando(true);
    try {
      const foto = await camaraRef.current.takePictureAsync({ quality: 0.65 });
      if (!foto?.uri) throw new Error('La cámara no devolvió una imagen.');
      setComprobanteUri(foto.uri);
      setCamaraVisible(false);
    } catch (error) {
      Alert.alert(
        'No se pudo tomar la foto',
        error?.message || 'Inténtalo nuevamente.'
      );
    } finally {
      setCapturando(false);
    }
  };

  const handleGuardar = async () => {
    const montoNumerico = Number(String(monto || '').replace(/\D/g, ''));

    if (!montoNumerico || montoNumerico <= 0) {
      Alert.alert('Monto inválido', 'Ingresá un monto mayor a 0.');
      return;
    }

    if (!descripcion.trim()) {
      Alert.alert('Falta descripción', 'Escribí una breve descripción del movimiento.');
      return;
    }

    setGuardando(true);
    try {
      let comprobanteGuardado = null;
      if (tipo === 'gasto' && comprobanteUri) {
        const directorio = new Directory(Paths.document, 'comprobantes');
        if (!directorio.exists) directorio.create();

        const nombreArchivo = `comprobante-${Date.now()}-${Math.random()
          .toString(36)
          .slice(2, 8)}.jpg`;
        const archivoDestino = new File(directorio, nombreArchivo);
        await new File(comprobanteUri).copy(archivoDestino);
        comprobanteGuardado = archivoDestino.uri;
      }

      agregarMovimiento({
        tipo,
        monto: montoNumerico,
        descripcion: descripcion.trim(),
        categoria: categoria || 'Otros',
        cuentaId: cuentaId || cuentas[0]?.id || 'efectivo',
        comprobanteUri: comprobanteGuardado,
      });

      setMonto('');
      setDescripcion('');
      setComprobanteUri(null);
      setMostrarCrearCategoria(false);
      setNuevaCategoriaNombre('');

      Alert.alert('¡Guardado!', 'El movimiento se registró correctamente.');
      if (navigation?.navigate) {
        navigation.navigate('Inicio');
      }
    } catch (error) {
      Alert.alert(
        'No se pudo guardar',
        error?.message || 'Ocurrió un error al guardar el movimiento.'
      );
    } finally {
      setGuardando(false);
    }
  };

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
        size={40}
      />
    );
  };

  return (
    <AppLayout>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 30 }}>
        <Text style={styles.title}>Nuevo Movimiento</Text>

        {/* Selector de Tipo (Gasto / Ingreso) */}
        <View style={styles.typeRow}>
          <Pressable
            style={[styles.typeBtn, tipo === 'gasto' && styles.typeBtnGasto]}
            onPress={() => cambiarTipo('gasto')}
          >
            <Ionicons
              name="arrow-down-circle-outline"
              size={20}
              color={tipo === 'gasto' ? '#F4F7FA' : '#748198'}
            />
            <Text style={[styles.typeText, tipo === 'gasto' && styles.typeTextActive]}>
              Gasto
            </Text>
          </Pressable>

          <Pressable
            style={[styles.typeBtn, tipo === 'ingreso' && styles.typeBtnIngreso]}
            onPress={() => cambiarTipo('ingreso')}
          >
            <Ionicons
              name="arrow-up-circle-outline"
              size={20}
              color={tipo === 'ingreso' ? '#F4F7FA' : '#748198'}
            />
            <Text style={[styles.typeText, tipo === 'ingreso' && styles.typeTextActive]}>
              Ingreso
            </Text>
          </Pressable>
        </View>

        {/* Monto */}
        <Text style={styles.label}>Monto (Gs.)</Text>
        <TextInput
          style={styles.amountInput}
          placeholder="Ej: 50000"
          placeholderTextColor="#8693A5"
          keyboardType="numeric"
          value={monto}
          onChangeText={setMonto}
        />

        {/* Descripción */}
        <Text style={styles.label}>Descripción</Text>
        <TextInput
          style={styles.input}
          placeholder={tipo === 'gasto' ? 'Ej: Almuerzo, combustible...' : 'Ej: Pago de sueldo...'}
          placeholderTextColor="#8693A5"
          value={descripcion}
          onChangeText={setDescripcion}
        />

        {tipo === 'gasto' && (
          <View style={styles.receiptSection}>
            <Text style={styles.label}>Comprobante (opcional)</Text>
            {comprobanteUri ? (
              <View style={styles.receiptPreview}>
                <Image source={{ uri: comprobanteUri }} style={styles.receiptImage} />
                <Text style={styles.receiptCaption}>Foto lista para guardar</Text>
                <Pressable
                  accessibilityLabel="Quitar comprobante"
                  onPress={() => setComprobanteUri(null)}
                  hitSlop={8}
                  style={styles.removeReceiptButton}
                >
                  <Ionicons name="close-circle" size={22} color="#E8756F" />
                </Pressable>
              </View>
            ) : (
              <Pressable style={styles.cameraButton} onPress={abrirCamara}>
                <Ionicons name="camera-outline" size={20} color="#287DE1" />
                <Text style={styles.cameraButtonText}>Tomar foto del comprobante</Text>
              </Pressable>
            )}
          </View>
        )}

        {/* Categorías */}
        <View style={styles.categoryHeaderRow}>
          <Text style={styles.label}>Categoría</Text>
          <Text style={styles.categoryHint}>Tocá Otros para crear · × para borrar</Text>
        </View>

        <View style={styles.chipsWrap}>
          {categorias.map((cat) => {
            const activa = categoria === cat;
            const esPersonalizada =
              cat.toLowerCase() !== 'otros' &&
              !nombresBaseActuales.has(cat.toLowerCase());

            return (
              <View key={cat} style={[styles.chip, activa && styles.chipActive]}>
                <Pressable
                  style={styles.chipPressArea}
                  onPress={() => handleSeleccionarCategoria(cat)}
                  onLongPress={() => confirmarEliminarCategoria(cat)}
                >
                  <Text style={[styles.chipText, activa && styles.chipTextActive]}>
                    {cat}
                  </Text>
                </Pressable>

                {esPersonalizada && (
                  <Pressable
                    onPress={() => confirmarEliminarCategoria(cat)}
                    hitSlop={8}
                    style={styles.chipDeleteBtn}
                  >
                    <Ionicons
                      name="close"
                      size={14}
                      color={activa ? '#F4F7FA' : '#E8756F'}
                    />
                  </Pressable>
                )}
              </View>
            );
          })}
        </View>

        {/* Campo para crear categoría nueva al tocar "Otros" */}
        {mostrarCrearCategoria && (
          <View style={styles.newCategoryBox}>
            <Text style={styles.newCategoryTitle}>Nueva categoría de {tipo}</Text>
            <View style={styles.newCategoryRow}>
              <TextInput
                style={styles.newCategoryInput}
                placeholder="Ej: Gimnasio, Viáticos, Alquiler..."
                placeholderTextColor="#8693A5"
                value={nuevaCategoriaNombre}
                onChangeText={setNuevaCategoriaNombre}
                onSubmitEditing={handleCrearCategoria}
              />
              <Pressable style={styles.addCatBtn} onPress={handleCrearCategoria}>
                <Ionicons name="checkmark" size={18} color="#1D2D45" />
                <Text style={styles.addCatBtnText}>Crear</Text>
              </Pressable>
            </View>
          </View>
        )}

        {/* Selección de Cuenta */}
        <Text style={styles.label}>Cuenta</Text>
        <View style={{ gap: 8, marginBottom: 20 }}>
          {cuentas.map((c, index) => {
            if (!c) return null;
            const keyId = String(c.id || `cuenta-${index}`);
            const activa = cuentaId === c.id;
            const esEfectivo = esCuentaEfectivo(c);
            return (
              <Pressable
                key={keyId}
                style={[styles.accountOption, activa && styles.accountOptionActive]}
                onPress={() => setCuentaId(c.id)}
              >
                {renderAvatarCuenta(c)}
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text style={styles.accountName}>{c.nombre || 'Cuenta'}</Text>
                  <Text style={styles.accountAlias}>
                    {c.alias || (esEfectivo ? 'Billetera' : 'Cuenta principal')}
                  </Text>
                </View>
                {activa && <Ionicons name="checkmark-circle" size={20} color="#287DE1" />}
              </Pressable>
            );
          })}
        </View>

        {/* Botón Guardar */}
        <Pressable
          style={[styles.saveBtn, guardando && styles.saveBtnDisabled]}
          onPress={handleGuardar}
          disabled={guardando}
        >
          {guardando ? (
            <ActivityIndicator color="#1D2D45" />
          ) : (
            <Text style={styles.saveBtnText}>
              Guardar {tipo === 'gasto' ? 'Gasto' : 'Ingreso'}
            </Text>
          )}
        </Pressable>
      </ScrollView>

      <Modal
        visible={camaraVisible}
        animationType="slide"
        onRequestClose={() => setCamaraVisible(false)}
      >
        <View style={styles.cameraModal}>
          <CameraView
            ref={camaraRef}
            style={styles.cameraPreview}
            facing="back"
            onCameraReady={() => setCamaraLista(true)}
            onMountError={({ message }) => {
              setCamaraVisible(false);
              Alert.alert('Cámara no disponible', message);
            }}
          />
          <View style={styles.cameraControls}>
            <Pressable
              style={styles.cameraCancelButton}
              onPress={() => setCamaraVisible(false)}
              accessibilityLabel="Cerrar cámara"
            >
              <Ionicons name="close" size={28} color="#FFFFFF" />
            </Pressable>
            <Pressable
              style={[
                styles.shutterButton,
                (!camaraLista || capturando) && styles.shutterButtonDisabled,
              ]}
              onPress={tomarFoto}
              disabled={!camaraLista || capturando}
              accessibilityLabel="Tomar foto"
            >
              {capturando ? (
                <ActivityIndicator color="#1D2D45" />
              ) : (
                <Ionicons name="camera" size={28} color="#1D2D45" />
              )}
            </Pressable>
            <View style={styles.cameraControlSpacer} />
          </View>
        </View>
      </Modal>
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 26, fontWeight: '800', color: '#1D2D45', marginTop: 16, marginBottom: 20 },
  typeRow: { flexDirection: 'row', gap: 12, marginBottom: 22 },
  typeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 14,
    borderRadius: 15,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E3EAF1',
  },
  typeBtnGasto: { backgroundColor: '#E8756F', borderColor: '#E8756F' },
  typeBtnIngreso: { backgroundColor: '#20B883', borderColor: '#20B883' },
  typeText: { color: '#748198', fontWeight: '700', fontSize: 15 },
  typeTextActive: { color: '#1D2D45' },
  label: { color: '#53647A', fontSize: 14, fontWeight: '600', marginBottom: 8, marginTop: 6 },
  categoryHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
    marginBottom: 8,
  },
  categoryHint: { color: '#8693A5', fontSize: 11 },
  amountInput: {
    backgroundColor: '#FFFFFF',
    color: '#287DE1',
    fontSize: 27,
    fontWeight: '700',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E3EAF1',
  },
  input: {
    backgroundColor: '#FFFFFF',
    color: '#1D2D45',
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E3EAF1',
  },
  chipsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E3EAF1',
    overflow: 'hidden',
  },
  chipActive: { backgroundColor: '#287DE1', borderColor: '#287DE1' },
  chipPressArea: {
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  chipText: { color: '#53647A', fontSize: 13, fontWeight: '600' },
  chipTextActive: { color: '#1D2D45' },
  chipDeleteBtn: {
    paddingRight: 10,
    paddingLeft: 2,
    paddingVertical: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  newCategoryBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 12,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#DCEBFF',
    gap: 8,
  },
  newCategoryTitle: {
    color: '#34445B',
    fontSize: 13,
    fontWeight: '600',
  },
  newCategoryRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  newCategoryInput: {
    flex: 1,
    backgroundColor: '#F4F7FA',
    color: '#1D2D45',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#E3EAF1',
    fontSize: 13,
  },
  addCatBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#20B883',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
  },
  addCatBtnText: {
    color: '#1D2D45',
    fontWeight: '700',
    fontSize: 13,
  },
  accountOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 14,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#E3EAF1',
  },
  accountOptionActive: { borderColor: '#287DE1' },
  receiptSection: { marginBottom: 8 },
  cameraButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E3EAF1',
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
  },
  cameraButtonText: { color: '#53647A', fontSize: 14, fontWeight: '600' },
  receiptPreview: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 9,
    marginBottom: 12,
  },
  receiptImage: { width: 52, height: 52, borderRadius: 8 },
  receiptCaption: { flex: 1, color: '#53647A', fontSize: 13 },
  removeReceiptButton: { padding: 4 },
  cameraModal: { flex: 1, backgroundColor: '#000000' },
  cameraPreview: { flex: 1 },
  cameraControls: {
    position: 'absolute',
    bottom: 36,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 32,
  },
  cameraCancelButton: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: 'rgba(15, 23, 42, 0.72)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  shutterButton: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: '#287DE1',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: '#FFFFFF',
  },
  shutterButtonDisabled: { opacity: 0.55 },
  cameraControlSpacer: { width: 52, height: 52 },
  efectivoIconBox: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: 'rgba(32, 184, 131, 0.10)',
    borderWidth: 1,
    borderColor: 'rgba(32, 184, 131, 0.22)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  accountName: { color: '#1D2D45', fontSize: 14, fontWeight: '600' },
  accountAlias: { color: '#748198', fontSize: 12 },
  saveBtn: {
    backgroundColor: '#287DE1',
    paddingVertical: 17,
    borderRadius: 16,
    alignItems: 'center',
    marginTop: 4,
    marginBottom: 12,
  },
  saveBtnText: { color: '#1D2D45', fontSize: 16, fontWeight: '700' },
});