import { StatusBar } from 'expo-status-bar';
import {
    StyleSheet,
    Text,
    View,
    TextInput,
    Button,
    FlatList,
    TouchableOpacity,
} from 'react-native';
import React, { useState } from 'react';
import { useExpenses } from '../context/ExpenseContext';
export default function AddAssets() {
    const { expenses, addExpense, deleteExpense } = useExpenses();
    const [type, setType] = useState('Expense'); // 'Expense' or 'Income'
    const [name, setName] = useState('');
    const [amount, setAmount] = useState('');
    const [category, setCategory] = useState('');
    const [date, setDate] = useState('');
    const handleAddExpense = () => {
        if (!name || !amount || !category || !date) return;
        addExpense({ type, name, amount, category, date });
        setName('');
        setAmount('');
        setCategory('');
        setDate('');
    };
    return (
        <View style={styles.container}>
            <View style={styles.typeRow}>
                <TouchableOpacity
                    style={[styles.typeBtn, type === 'Expense' && styles.typeBtnActive]}
                    onPress={() => setType('Expense')}
                >
                    <Text
                        style={[
                            styles.typeBtnText,
                            type === 'Expense' && styles.typeBtnTextActive,
                        ]}
                    >
                        Expense
                    </Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.typeBtn, type === 'Income' && styles.typeBtnActive]}
                    onPress={() => setType('Income')}
                >
                    <Text
                        style={[
                            styles.typeBtnText,
                            type === 'Income' && styles.typeBtnTextActive,
                        ]}
                    >
                        Income
                    </Text>
                </TouchableOpacity>
            </View>
            <Text style={styles.title}>Add {type}</Text>
            <View style={styles.box}>
                <TextInput
                    style={styles.input}
                    placeholder='Name'
                    value={name}
                    onChangeText={setName}
                />
                <TextInput
                    style={styles.input}
                    placeholder='Amount'
                    keyboardType='numeric'
                    value={amount}
                    onChangeText={setAmount}
                />
                <View style={styles.categoryRow}>
                    {['Travel', 'Fuel', 'Food', 'Utility', 'Others'].map((cat) => (
                        <TouchableOpacity
                            key={cat}
                            style={[
                                styles.categoryBtn,
                                category === cat && styles.categoryBtnActive,
                            ]}
                            onPress={() => setCategory(cat)}
                        >
                            <Text
                                style={[
                                    styles.categoryBtnText,
                                    category === cat && styles.categoryBtnTextActive,
                                ]}
                            >
                                {cat}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>
                <TextInput
                    style={styles.input}
                    placeholder='Date (YYYY-MM-DD)'
                    value={date}
                    onChangeText={setDate}
                />
                <Button title='Add Expense' onPress={handleAddExpense} />
            </View>
            <Text style={styles.title}>Expenses</Text>
            <FlatList
                data={expenses}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                    <View style={styles.expenseItem}>
                        <Text style={styles.expenseText}>
                            {item.type} | {item.name} | {item.amount} | {item.category} -{' '}
                            {item.date}
                        </Text>
                        <TouchableOpacity onPress={() => deleteExpense(item.id)}>
                            <Text style={styles.deleteBtn}>Delete</Text>
                        </TouchableOpacity>
                    </View>
                )}
                ListEmptyComponent={<Text>No expenses yet.</Text>}
            />
            <StatusBar style='auto' />
        </View>
    );
}
const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingTop: 60,
        paddingHorizontal: 20,
    },
    box: {
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 20,
        marginBottom: 32,
        shadowColor: '#000',
        shadowOpacity: 0.04,
        shadowRadius: 6,
        elevation: 1,
    },
    title: {
        fontSize: 22,
        fontWeight: 'bold',
        marginVertical: 16,
    },
    input: {
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 5,
        padding: 10,
        marginBottom: 10,
        width: '100%',
    },
    expenseItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
        width: '100%',
    },
    deleteBtn: {
        color: 'red',
        marginLeft: 10,
    },
    typeRow: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
        gap: 12,
    },
    typeBtn: {
        paddingVertical: 8,
        paddingHorizontal: 24,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#ccc',
        backgroundColor: '#f6f6f6',
        marginHorizontal: 4,
    },
    typeBtnActive: {
        backgroundColor: '#964B00',
        borderColor: '#007AFF',
    },
    typeBtnText: {
        color: '#222',
        fontWeight: '500',
        fontSize: 15,
    },
    typeBtnTextActive: {
        color: '#fff',
    },
    categoryRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'center',
        marginBottom: 12,
        gap: 8,
    },
    categoryBtn: {
        paddingVertical: 6,
        paddingHorizontal: 16,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: '#ccc',
        backgroundColor: '#f6f6f6',
        marginHorizontal: 4,
        marginBottom: 6,
    },
    categoryBtnActive: {
        backgroundColor: '#007AFF',
        borderColor: '#007AFF',
    },
    categoryBtnText: {
        color: '#222',
        fontWeight: '500',
        fontSize: 15,
    },
    categoryBtnTextActive: {
        color: '#fff',
    },
});