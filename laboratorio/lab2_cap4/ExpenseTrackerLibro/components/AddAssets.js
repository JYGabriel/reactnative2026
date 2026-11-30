import { StatusBar } from 'expo-status-bar';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  Button,
  FlatList,
  TouchableOpacity,
  Image,
} from 'react-native';
import React, { useState, useRef } from 'react';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useExpenses } from '../context/ExpenseContext';

export default function AddAssets() {
  const { expenses, addExpense, deleteExpense } = useExpenses();

  // Existing form state
  const [type, setType] = useState('Expense');
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [date, setDate] = useState('');

  // Camera state
  const [permission, requestPermission] = useCameraPermissions();
  const [showCamera, setShowCamera] = useState(false);
  const [receiptUri, setReceiptUri] = useState(null);
  const cameraRef = useRef(null);

  // Request camera permission contextually when user presses Attach Receipt
  const handleAttachReceipt = async () => {
    if (!permission?.granted) {
      const { granted } = await requestPermission();
      if (!granted) {
        alert('Camera permission is required to attach receipts.');
        return;
      }
    }
    setShowCamera(true);
  };

  // Capture photo and close camera overlay
  const handleCapture = async () => {
    if (cameraRef.current) {
      const photo = await cameraRef.current.takePictureAsync({ quality: 0.5 });
      setReceiptUri(photo.uri);
      setShowCamera(false);
    }
  };

  // Save expense including receiptUri and reset state
  const handleAddExpense = () => {
    if (!name || !amount || !category || !date) return;
    addExpense({ type, name, amount, category, date, receiptUri });
    setName('');
    setAmount('');
    setCategory('');
    setDate('');
    setReceiptUri(null);
  };

  // Fullscreen camera overlay when active
  if (showCamera) {
    return (
      <View style={styles.cameraContainer}>
        <CameraView style={styles.cameraView} ref={cameraRef} />
        <View style={styles.cameraControls}>
          <TouchableOpacity style={styles.captureBtn} onPress={handleCapture}>
            <Text style={styles.captureBtnText}>Capture Receipt</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.cancelBtn}
            onPress={() => setShowCamera(false)}
          >
            <Text style={styles.cancelBtnText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar style="auto" />

      {/* Form box */}
      <View style={styles.box}>
        {/* Mantén aquí tus TextInput, botones de categoría y botón de guardar */}
        <TextInput
          style={styles.input}
          placeholder="Name"
          value={name}
          onChangeText={setName}
        />
        <TextInput
          style={styles.input}
          placeholder="Amount"
          value={amount}
          onChangeText={setAmount}
          keyboardType="numeric"
        />
        <TextInput
          style={styles.input}
          placeholder="Category"
          value={category}
          onChangeText={setCategory}
        />
        <TextInput
          style={styles.input}
          placeholder="Date (YYYY-MM-DD)"
          value={date}
          onChangeText={setDate}
        />

        {/* Botón Attach Receipt + miniatura previa */}
        <TouchableOpacity
          style={styles.receiptBtn}
          onPress={handleAttachReceipt}
        >
          <Text style={styles.receiptBtnText}>
            {receiptUri ? '✅ Receipt Attached' : 'Attach Receipt'}
          </Text>
        </TouchableOpacity>

        {receiptUri && (
          <Image
            source={{ uri: receiptUri }}
            style={styles.receiptThumbnail}
            resizeMode="cover"
          />
        )}

        <Button title="Add Expense" onPress={handleAddExpense} />
      </View>

      {/* Lista de gastos con miniatura del comprobante */}
      <FlatList
        data={expenses}
        keyExtractor={(item, index) => item.id?.toString() ?? index.toString()}
        renderItem={({ item }) => (
          <View style={styles.expenseItem}>
            <View style={styles.expenseInfo}>
              <Text>
                {item.type} | {item.name} | {item.amount} | {item.category}
              </Text>
            </View>
            {item.receiptUri && (
              <Image
                source={{ uri: item.receiptUri }}
                style={styles.listThumbnail}
                resizeMode="cover"
              />
            )}
            <TouchableOpacity onPress={() => deleteExpense(item.id)}>
              <Text style={styles.deleteBtn}>Delete</Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  box: {
    marginBottom: 16,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 8,
    marginBottom: 8,
  },
  deleteBtn: {
    color: '#FF3B30',
    fontWeight: '600',
    marginLeft: 8,
  },
  cameraContainer: {
    flex: 1,
  },
  cameraView: {
    flex: 1,
  },
  cameraControls: {
    position: 'absolute',
    bottom: 40,
    left: 0,
    right: 0,
    alignItems: 'center',
    gap: 12,
  },
  captureBtn: {
    backgroundColor: '#007AFF',
    paddingVertical: 14,
    paddingHorizontal: 40,
    borderRadius: 30,
  },
  captureBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  cancelBtn: {
    backgroundColor: '#FF3B30',
    paddingVertical: 10,
    paddingHorizontal: 30,
    borderRadius: 20,
  },
  cancelBtnText: {
    color: '#fff',
    fontSize: 14,
  },
  receiptBtn: {
    backgroundColor: '#f0f0f0',
    padding: 10,
    borderRadius: 8,
    marginBottom: 10,
    alignItems: 'center',
  },
  receiptBtnText: {
    color: '#007AFF',
    fontWeight: '500',
  },
  receiptThumbnail: {
    width: '100%',
    height: 120,
    borderRadius: 8,
    marginBottom: 10,
  },
  expenseItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  expenseInfo: {
    flex: 1,
  },
  listThumbnail: {
    width: 48,
    height: 48,
    borderRadius: 6,
    marginLeft: 8,
  },
});
