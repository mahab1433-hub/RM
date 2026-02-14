import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    AreaChart, Area, PieChart, Pie, Cell, Legend
} from 'recharts';
import { TrendingUp, Package, ArrowRightLeft } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { useInventory } from '../context/InventoryContext';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

const Analytics = () => {
    const { materials } = useInventory();

    // Data for Stock Levels Chart
    const stockData = materials.map(m => ({
        name: m.name.split(' ')[0], // Shorten name
        stock: m.stock,
        min: m.minLimit
    }));

    // Data for Categories Pie Chart
    const categoryDataMap = materials.reduce((acc: any, curr) => {
        acc[curr.category] = (acc[curr.category] || 0) + 1;
        return acc;
    }, {});
    const categoryData = Object.keys(categoryDataMap).map(name => ({
        name,
        value: categoryDataMap[name]
    }));

    // Data for Inward vs Outward Trend
    const movementData = [
        { name: '08:00', inward: 120, outward: 80 },
        { name: '10:00', inward: 300, outward: 150 },
        { name: '12:00', inward: 200, outward: 400 },
        { name: '14:00', inward: 450, outward: 200 },
        { name: '16:00', inward: 150, outward: 350 },
        { name: '18:00', inward: 100, outward: 120 },
    ];

    return (
        <div className="max-w-7xl mx-auto space-y-6 animate-fade-in">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800 tracking-tight">Performance Analytics</h1>
                    <p className="text-sm text-gray-500">Visual data trends and inventory health</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Main Stock Chart */}
                <Card className="lg:col-span-8 border-none shadow-xl glass-panel">
                    <CardHeader className="p-6 border-b border-gray-100">
                        <CardTitle className="text-sm font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
                            <Package size={16} className="text-primary" />
                            Inventory Health (Stock vs Limit)
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-6 h-[400px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={stockData}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                <XAxis dataKey="name" fontSize={10} axisLine={false} tickLine={false} tick={{ fill: '#94a3b8' }} />
                                <YAxis fontSize={10} axisLine={false} tickLine={false} tick={{ fill: '#94a3b8' }} />
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#fff', borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                                    itemStyle={{ fontSize: '12px', fontWeight: 'bold' }}
                                />
                                <Bar dataKey="stock" fill="var(--color-primary)" radius={[4, 4, 0, 0]} barSize={32} />
                                <Bar dataKey="min" fill="#cbd5e1" radius={[4, 4, 0, 0]} barSize={10} />
                            </BarChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>

                {/* Categories Breakdown */}
                <Card className="lg:col-span-4 border-none shadow-xl glass-panel">
                    <CardHeader className="p-6 border-b border-gray-100">
                        <CardTitle className="text-sm font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
                            <TrendingUp size={16} className="text-primary" />
                            Material Categories
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-6 h-[400px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={categoryData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={70}
                                    outerRadius={90}
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {categoryData.map((_, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip />
                                <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '12px', fontWeight: 'bold' }} />
                            </PieChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>

                {/* Movement Trend */}
                <Card className="lg:col-span-12 border-none shadow-xl glass-panel">
                    <CardHeader className="p-6 border-b border-gray-100">
                        <CardTitle className="text-sm font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
                            <ArrowRightLeft size={16} className="text-primary" />
                            Inward vs Outward Movement (24h)
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-6 h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={movementData}>
                                <defs>
                                    <linearGradient id="colorIn" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.2} />
                                        <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                                    </linearGradient>
                                    <linearGradient id="colorOut" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#ef4444" stopOpacity={0.2} />
                                        <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                <XAxis dataKey="name" fontSize={10} axisLine={false} tickLine={false} />
                                <YAxis fontSize={10} axisLine={false} tickLine={false} />
                                <Tooltip />
                                <Area type="monotone" dataKey="inward" stroke="#10b981" fillOpacity={1} fill="url(#colorIn)" strokeWidth={3} />
                                <Area type="monotone" dataKey="outward" stroke="#ef4444" fillOpacity={1} fill="url(#colorOut)" strokeWidth={3} />
                            </AreaChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};

export default Analytics;
