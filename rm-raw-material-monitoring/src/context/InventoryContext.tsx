import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../lib/api';

export type MaterialStatus = 'good' | 'low' | 'critical';

export interface RawMaterial {
    id: string;
    barcode: string;
    name: string;
    category: string;
    stock: number;
    unit: string;
    minLimit: number;
    criticalLimit: number;
    status: MaterialStatus;
    price: number;
    image?: string;
}

export interface Alert {
    id: number;
    type: 'critical' | 'warning' | 'info' | 'success';
    title: string;
    message: string;
    time: string;
    emailSent?: boolean;
    recipients?: string;
}

export interface Transaction {
    id: string;
    materialId: string;
    materialName: string;
    type: 'inward' | 'outward';
    quantity: number;
    user: string;
    timestamp: string;
}

interface InventoryContextType {
    materials: RawMaterial[];
    alerts: Alert[];
    transactions: Transaction[];
    updateStock: (id: string, amount: number, type: 'inward' | 'outward') => void;
    updateMaterialLimits: (id: string, minLimit: number, criticalLimit: number) => void;
    acknowledgeAlert: (id: number) => void;
    addMaterial: (material: Omit<RawMaterial, 'status'>) => Promise<void>;
    loading: boolean;
}

const InventoryContext = createContext<InventoryContextType | undefined>(undefined);



export const InventoryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [materials, setMaterials] = useState<RawMaterial[]>([]);
    const [alerts, setAlerts] = useState<Alert[]>([]);
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [mats, alrts, txs] = await Promise.all([
                    api.getMaterials() || [],
                    api.getAlerts() || [],
                    api.getTransactions() || []
                ]);
                console.log("[DEBUG] Inventory data fetched. Materials:", mats?.length || 0);
                setMaterials(Array.isArray(mats) ? mats : []);
                setAlerts(Array.isArray(alrts) ? alrts : []);
                setTransactions(Array.isArray(txs) ? txs : []);
            } catch (error) {
                console.error("[DEBUG] Failed to fetch inventory data:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const updateStock = async (id: string, amount: number, type: 'inward' | 'outward') => {
        try {
            const result = await api.updateStock(id, amount, type);
            if (result.material) {
                setMaterials(prev => prev.map(m => m.id === id ? result.material : m));
                setTransactions(prev => [result.transaction, ...prev]);
                // Refresh alerts to get potential new ones from backend
                const newAlerts = await api.getAlerts();
                setAlerts(newAlerts);
            }
        } catch (error) {
            console.error("Failed to update stock:", error);
        }
    };

    const updateMaterialLimits = async (id: string, minLimit: number, criticalLimit: number) => {
        try {
            const updatedMaterial = await api.updateLimits(id, minLimit, criticalLimit);
            setMaterials(prev => prev.map(m => m.id === id ? updatedMaterial : m));
            // Refresh alerts to get potential new ones based on limit changes
            const newAlerts = await api.getAlerts();
            setAlerts(newAlerts);
        } catch (error) {
            console.error("Failed to update limits:", error);
        }
    };

    const acknowledgeAlert = async (id: number) => {
        try {
            await api.acknowledgeAlert(id);
            setAlerts(prev => prev.filter(a => a.id !== id));
        } catch (error) {
            console.error("Failed to acknowledge alert:", error);
        }
    };

    const addMaterial = async (newMaterial: Omit<RawMaterial, 'status'>) => {
        try {
            const result = await api.createMaterial(newMaterial);
            setMaterials(prev => [...prev, result]);
        } catch (error) {
            console.error("Failed to add material:", error);
            throw error;
        }
    };

    return (
        <InventoryContext.Provider value={{
            materials,
            alerts,
            transactions,
            updateStock,
            updateMaterialLimits,
            acknowledgeAlert,
            addMaterial,
            loading
        }}>
            {children}
        </InventoryContext.Provider>
    );
};

export const useInventory = () => {
    const context = useContext(InventoryContext);
    if (!context) throw new Error('useInventory must be used within an InventoryProvider');
    return context;
};
