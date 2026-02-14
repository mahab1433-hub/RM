import { useState } from 'react';
import { Search, Package, FileDown, QrCode, Plus } from 'lucide-react';
import QRCodeModal from '../components/ui/QRCodeModal';
import AddMaterialModal from '../components/ui/AddMaterialModal';
import BulkImportModal from '../components/ui/BulkImportModal';
import { Card } from '../components/ui/Card';
import EmptyState from '../components/ui/EmptyState';
import { cn } from '../lib/utils';
import { useInventory } from '../context/InventoryContext';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const StatusBadge = ({ status }: { status: string }) => {
    // ... same logic
    const styles = {
        good: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20',
        low: 'bg-amber-500/10 text-amber-600 border-amber-500/20',
        critical: 'bg-red-500/10 text-red-600 border-red-500/20',
    };

    const labels = {
        good: 'OK',
        low: 'Low Stock',
        critical: 'Critical',
    };

    return (
        <span className={cn(
            "px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider border",
            styles[status as keyof typeof styles]
        )}>
            {labels[status as keyof typeof labels]}
        </span>
    );
};

const Inventory = () => {
    const { materials } = useInventory();
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedMaterial, setSelectedMaterial] = useState<{ name: string; id: string; barcode: string } | null>(null);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);

    const filteredData = materials.filter(item =>
        item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.barcode.includes(searchTerm)
    );

    const handleDownloadPDF = () => {
        const doc = new jsPDF();

        doc.setFontSize(20);
        doc.text('Inventory Report', 14, 22);
        doc.setFontSize(11);
        doc.setTextColor(100);
        doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 30);

        const tableColumn = ["Material ID", "Name", "Barcode", "Current Stock", "Min. Limit", "Status"];
        const tableRows: any[] = [];

        filteredData.forEach(item => {
            const rowData = [
                item.id,
                item.name,
                item.barcode,
                `${item.stock} ${item.unit}`,
                `${item.minLimit} ${item.unit}`,
                item.status.toUpperCase()
            ];
            tableRows.push(rowData);
        });

        autoTable(doc, {
            head: [tableColumn],
            body: tableRows,
            startY: 40,
            theme: 'grid',
            headStyles: { fillColor: [37, 99, 235] }, // Primary color
        });

        doc.save(`Inventory_Report_${new Date().toISOString().split('T')[0]}.pdf`);
    };

    return (
        <div className="max-w-7xl mx-auto space-y-6 animate-fade-in text-foreground">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-foreground tracking-tight">Inventory Control</h1>
                    <p className="text-sm text-gray-500">Real-time raw material monitoring</p>
                </div>

                <div className="flex gap-2 w-full md:w-auto">
                    <button
                        onClick={handleDownloadPDF}
                        className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-100 text-gray-600 rounded-xl text-sm font-bold hover:bg-gray-50 transition-all shadow-sm"
                    >
                        <FileDown size={18} />
                        Download PDF
                    </button>
                    <button
                        onClick={() => setIsBulkModalOpen(true)}
                        className="flex items-center gap-2 px-4 py-2 bg-primary/10 text-primary rounded-xl text-sm font-bold hover:bg-primary/20 transition-all shadow-sm"
                    >
                        <Plus size={18} />
                        Bulk Import
                    </button>
                    <button
                        onClick={() => setIsAddModalOpen(true)}
                        className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-xl text-sm font-bold hover:opacity-90 transition-all shadow-lg"
                    >
                        <Plus size={18} />
                        Add Material
                    </button>
                    <div className="relative flex-1 md:w-72">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search Name, ID, or Barcode..."
                            className="w-full pl-10 pr-4 py-2 bg-white/50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-primary focus:bg-white transition-all outline-none text-sm font-medium text-foreground"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>
            </div>

            <Card className="border-none shadow-xl glass-panel overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-50/50 border-b border-gray-100">
                                <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-none">Material</th>
                                <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-none">Barcode</th>
                                <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-none">Price</th>
                                <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-none">Current Stock</th>
                                <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-none">Min. Limit</th>
                                <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-none text-center">Status</th>
                                <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-none text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {filteredData.map((item) => (
                                <tr key={item.id} className="group hover:bg-primary/5 transition-colors">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-lg bg-card-bg/60 border border-white flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                                                {item.image ? (
                                                    <img src={item.image} alt="" className="w-full h-full object-cover rounded-lg" />
                                                ) : (
                                                    <Package size={20} />
                                                )}
                                            </div>
                                            <div>
                                                <p className="font-bold text-foreground leading-tight">{item.name}</p>
                                                <p className="text-[10px] font-mono text-gray-400">{item.id}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                        <code className="text-xs font-mono text-gray-500 bg-gray-100/50 px-2 py-1 rounded">
                                            {item.barcode}
                                        </code>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className="text-sm font-bold text-gray-900">${item.price?.toFixed(2) || '0.00'}</span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-baseline gap-1">
                                            <span className="text-base font-bold text-foreground">{item.stock.toLocaleString()}</span>
                                            <span className="text-[10px] font-bold text-gray-400 uppercase">{item.unit}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-baseline gap-1">
                                            <span className="text-sm font-medium text-gray-600">{item.minLimit}</span>
                                            <span className="text-[10px] font-bold text-gray-400 uppercase">{item.unit}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                        <StatusBadge status={item.status} />
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <button
                                            onClick={() => setSelectedMaterial({ name: item.name, id: item.id, barcode: item.barcode })}
                                            className="p-2 hover:bg-white rounded-lg text-gray-400 hover:text-primary transition-colors"
                                            title="View QR Code"
                                        >
                                            <QrCode size={18} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                {filteredData.length === 0 && (
                    <div className="p-16">
                        <EmptyState
                            icon={Search}
                            title="No Results"
                            description={searchTerm ? `Nothing found for "${searchTerm}"` : "Inventory is empty"}
                        />
                    </div>
                )}
            </Card>

            {/* QR Code Modal */}
            <QRCodeModal
                isOpen={selectedMaterial !== null}
                onClose={() => setSelectedMaterial(null)}
                materialName={selectedMaterial?.name || ''}
                materialId={selectedMaterial?.id || ''}
                barcode={selectedMaterial?.barcode || ''}
            />

            {/* Add Material Modal */}
            <AddMaterialModal
                isOpen={isAddModalOpen}
                onClose={() => setIsAddModalOpen(false)}
            />

            {/* Bulk Import Modal */}
            <BulkImportModal
                isOpen={isBulkModalOpen}
                onClose={() => setIsBulkModalOpen(false)}
                onSuccess={() => {
                    // Logic to refresh or notify success
                    window.location.reload(); // Simple refresh for now to update list
                }}
            />
        </div>
    );
};

export default Inventory;
