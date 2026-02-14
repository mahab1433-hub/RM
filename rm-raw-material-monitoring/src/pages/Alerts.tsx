import { AlertTriangle, AlertCircle, Info, CheckCircle, Bell, Clock } from 'lucide-react';
import { Card } from '../components/ui/Card';
import EmptyState from '../components/ui/EmptyState';
import { cn } from '../lib/utils';
import { useInventory } from '../context/InventoryContext';

const AlertIcon = ({ type }: { type: string }) => {
    switch (type) {
        case 'critical': return <AlertCircle className="text-red-600" size={24} />;
        case 'warning': return <AlertTriangle className="text-amber-600" size={24} />;
        case 'success': return <CheckCircle className="text-emerald-600" size={24} />;
        default: return <Info className="text-blue-600" size={24} />;
    }
};

const AlertItem = ({ alert }: { alert: any }) => {
    const styles = {
        critical: 'border-red-500/20 bg-red-500/5 text-red-600',
        warning: 'border-amber-500/20 bg-amber-500/5 text-amber-600',
        success: 'border-emerald-500/20 bg-emerald-500/5 text-emerald-600',
        info: 'border-blue-500/20 bg-blue-500/5 text-blue-600',
    };

    return (
        <Card className={cn(
            "p-5 border shadow-xl glass-panel transition-all hover:shadow-2xl hover:-translate-y-0.5 group",
            styles[alert.type as keyof typeof styles]
        )}>
            <div className="flex gap-5">
                <div className="mt-1 flex-shrink-0 p-2.5 rounded-xl bg-white/40 shadow-sm">
                    <AlertIcon type={alert.type} />
                </div>
                <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start gap-4">
                        <h3 className="font-bold text-gray-900 truncate tracking-tight">{alert.title}</h3>
                        <div className="flex items-center gap-1.5 text-[10px] font-bold text-gray-400 uppercase tracking-widest bg-white/50 px-2 py-0.5 rounded-md border border-white">
                            <Clock size={10} />
                            {alert.time}
                        </div>
                    </div>
                    <p className="text-sm text-gray-500 mt-2 leading-relaxed">
                        {alert.message}
                    </p>
                    {alert.emailSent && (
                        <div className="mt-4 flex flex-wrap items-center gap-3">
                            <span className="inline-flex items-center px-2 py-0.5 rounded-lg text-[10px] font-bold bg-blue-500/10 text-blue-600 border border-blue-500/20 uppercase tracking-widest">
                                <CheckCircle size={10} className="mr-1.5" />
                                Transmitted
                            </span>
                            <span className="text-[10px] font-medium text-gray-400 italic">
                                Logged: {alert.recipients}
                            </span>
                        </div>
                    )}
                </div>
            </div>
        </Card>
    );
};

const Alerts = () => {
    const { alerts } = useInventory();
    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <div className="flex items-center gap-3">
                <div className="p-3 bg-red-100 rounded-lg">
                    <Bell className="text-red-600 w-6 h-6" />
                </div>
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">System Alerts</h1>
                    <p className="text-gray-500 text-sm">Real-time notifications and warnings</p>
                </div>
            </div>

            <div className="space-y-4">
                {alerts.length > 0 ? (
                    alerts.map((alert, index) => (
                        <div key={alert.id} className="stagger-item" style={{ animationDelay: `${index * 0.1}s` }}>
                            <AlertItem alert={alert} />
                        </div>
                    ))
                ) : (
                    <EmptyState
                        icon={Bell}
                        title="No active alerts"
                        description="All systems are running smoothly. You'll be notified here when there are any issues."
                    />
                )}
            </div>

            <div className="text-center pt-8">
                <button className="text-gray-500 hover:text-gray-700 text-sm font-medium">
                    View Earlier Notifications
                </button>
            </div>
        </div>
    );
};

export default Alerts;
