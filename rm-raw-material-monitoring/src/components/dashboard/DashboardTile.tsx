import { Link } from 'react-router-dom';
import type { LucideIcon } from 'lucide-react';

interface DashboardTileProps {
    icon: LucideIcon;
    label: string;
    to: string;
    description?: string;
    color?: string; // Optional color override for the icon/theme
}

const DashboardTile = ({ icon: Icon, label, to }: DashboardTileProps) => {
    return (
        <Link to={to} className="block group animate-fade-in transition-all duration-300 hover:-translate-y-1">
            <div className="relative h-28 w-full p-4 rounded-2xl glass-panel border border-white/40 shadow-lg shadow-gray-200/50 flex flex-col items-center justify-center overflow-hidden group-hover:shadow-primary/20 group-hover:border-primary/30 transition-all">
                {/* Subtle Glow Effect */}
                <div className="absolute -top-12 -right-12 w-24 h-24 bg-primary/5 rounded-full blur-2xl group-hover:bg-primary/10 transition-colors" />

                <div className="relative z-10 flex flex-col items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-gray-50/50 text-gray-400 group-hover:text-primary group-hover:bg-primary/5 transition-all duration-300">
                        <Icon size={24} />
                    </div>
                    <span className="text-[11px] font-bold text-gray-500 group-hover:text-gray-900 leading-tight uppercase tracking-widest text-center transition-colors">
                        {label}
                    </span>
                </div>

                {/* Bottom Indicator */}
                <div className="absolute bottom-0 inset-x-0 h-1 bg-primary scale-x-0 group-hover:scale-x-100 transition-transform origin-center duration-300" />
            </div>
        </Link>
    );
};

export default DashboardTile;
