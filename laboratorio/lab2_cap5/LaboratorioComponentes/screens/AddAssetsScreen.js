import React from 'react';
import { ExpenseProvider } from '../context/ExpenseContext';
import AddAssets from '../components/AddAssets';
export default function AddAssetsScreen() {
    return (
        <ExpenseProvider>
            <AddAssets />
        </ExpenseProvider>
    );
}