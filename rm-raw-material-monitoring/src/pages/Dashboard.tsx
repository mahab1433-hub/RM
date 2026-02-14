
import {
    ScanLine,
    Package,
    BarChart2,
    Settings,
    History,
    Bell
} from 'lucide-react';
import DashboardTile from '../components/dashboard/DashboardTile';
import { Card, CardContent } from '../components/ui/Card';
import type { UserRole } from '../context/ThemeContext';
import { useInventory } from '../context/InventoryContext';

type DashboardTileData = {
    icon: any;
    label: string;
    to: string;
    color: string;
    roles?: UserRole[]; // Optional: if not specified, available to all roles
};

const Dashboard = () => {
    const { materials, alerts } = useInventory();

    const totalLiquids = materials
        .filter(m => m.unit === 'L')
        .reduce((acc, m) => acc + m.stock, 0);

    const activeAlertsCount = alerts.length;
    const trackedCount = materials.length;

    const tiles: DashboardTileData[] = [
        { icon: ScanLine, label: 'Scan movement', to: '/scan', color: 'blue-500' },
        { icon: Package, label: 'Inventory list', to: '/inventory', color: 'emerald-500' },
        { icon: Settings, label: 'Limit Config', to: '/settings', color: 'slate-500' },
        { icon: BarChart2, label: 'Analytics', to: '/analytics', color: 'purple-500' },
        { icon: History, label: 'Transactions', to: '/transactions', color: 'amber-500' },
        { icon: Bell, label: 'Alert Center', to: '/alerts', color: 'red-500' },
    ];

    const visibleTiles = tiles;

    return (
        <div className="max-w-7xl mx-auto space-y-10 animate-fade-in">
            <header>
                <h1 className="text-3xl font-bold text-gray-900 tracking-tight">System Monitor</h1>
                <p className="text-gray-500 mt-1">Industrial raw material tracking & control unit</p>
            </header>

            <section className="space-y-4">
                <div className="flex items-center gap-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest pl-1">
                    <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                    Operational Control
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                    {visibleTiles.map((tile) => (
                        <DashboardTile
                            key={tile.label}
                            icon={tile.icon}
                            label={tile.label}
                            to={tile.to}
                        />
                    ))}
                </div>
            </section>

            <section className="space-y-4">
                <div className="flex items-center gap-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest pl-1">
                    Critical Metrics
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                    <Card className="border-none shadow-xl glass-panel bg-white/40 overflow-hidden relative group">
                        <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rounded-full -mr-12 -mt-12 blur-2xl" />
                        <CardContent className="p-6">
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-none mb-4">Liquid Assets</p>
                            <div className="flex items-baseline gap-2">
                                <h3 className="text-3xl font-bold text-gray-900">{totalLiquids.toLocaleString()}</h3>
                                <span className="text-sm font-bold text-gray-400">Liters</span>
                            </div>
                            <div className="mt-4 h-1 w-full bg-gray-100 rounded-full overflow-hidden">
                                <div className="h-full bg-primary w-2/3" />
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="border-none shadow-xl glass-panel bg-white/40 overflow-hidden relative group">
                        <div className="absolute top-0 right-0 w-24 h-24 bg-red-500/5 rounded-full -mr-12 -mt-12 blur-2xl" />
                        <CardContent className="p-6">
                            <p className="text-[10px] font-bold text-red-400 uppercase tracking-widest leading-none mb-4">Active Alerts</p>
                            <div className="flex items-baseline gap-2">
                                <h3 className="text-3xl font-bold text-red-600">{activeAlertsCount}</h3>
                                <span className="text-sm font-bold text-red-300">Materials</span>
                            </div>
                            <div className="mt-4 h-1 w-full bg-red-100 rounded-full overflow-hidden">
                                <div className="h-full bg-red-500 w-1/4" />
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="border-none shadow-xl glass-panel bg-white/40 overflow-hidden relative group">
                        <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full -mr-12 -mt-12 blur-2xl" />
                        <CardContent className="p-6">
                            <p className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest leading-none mb-4">Tracked Units</p>
                            <div className="flex items-baseline gap-2">
                                <h3 className="text-3xl font-bold text-gray-900">{trackedCount}</h3>
                                <span className="text-sm font-bold text-gray-400">SKUs</span>
                            </div>
                            <div className="mt-4 h-1 w-full bg-emerald-100 rounded-full overflow-hidden">
                                <div className="h-full bg-emerald-500 w-full" />
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </section>
        </div>
    );
};

export default Dashboard;
