const API_BASE_URL = '/api';

export const api = {
    getMaterials: async () => {
        const res = await fetch(`${API_BASE_URL}/materials`);
        return res.json();
    },
    createMaterial: async (material: any) => {
        const res = await fetch(`${API_BASE_URL}/materials`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(material)
        });
        return res.json();
    },
    getMaterial: async (id: string) => {
        const res = await fetch(`${API_BASE_URL}/materials/${encodeURIComponent(id)}`);
        if (!res.ok) throw new Error('Material not found');
        return res.json();
    },
    updateStock: async (id: string, amount: number, type: 'inward' | 'outward') => {
        const res = await fetch(`${API_BASE_URL}/materials/${id}/stock`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ amount, type, user: 'App User' })
        });
        return res.json();
    },
    updateLimits: async (id: string, minLimit: number, criticalLimit: number) => {
        const res = await fetch(`${API_BASE_URL}/materials/${id}/limits`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ minLimit, criticalLimit })
        });
        return res.json();
    },
    getAlerts: async () => {
        const res = await fetch(`${API_BASE_URL}/alerts`);
        return res.json();
    },
    acknowledgeAlert: async (id: number) => {
        const res = await fetch(`${API_BASE_URL}/alerts/${id}/acknowledge`, {
            method: 'POST'
        });
        return res.json();
    },
    getTransactions: async () => {
        const res = await fetch(`${API_BASE_URL}/transactions`);
        return res.json();
    },
    createProduct: async (product: any) => {
        const res = await fetch(`${API_BASE_URL}/products`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(product)
        });
        return res.json();
    },
    getProduct: async (productId: string) => {
        const res = await fetch(`${API_BASE_URL}/products/${encodeURIComponent(productId)}`);
        if (!res.ok) throw new Error('Product not found');
        return res.json();
    },
    bulkCreateProducts: async (products: any[]) => {
        const res = await fetch(`${API_BASE_URL}/products/bulk`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ products })
        });
        return res.json();
    }
};
