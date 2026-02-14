import { Menu, User, Bell } from 'lucide-react';
// import { Button } from '../ui/Button';

interface TopbarProps {
    onMenuClick: () => void;
}

import { useTheme } from '../../context/ThemeContext';

const Topbar = ({ onMenuClick }: TopbarProps) => {
    const { role } = useTheme();

    const roleLabels: Record<string, string> = {
        store: 'Store Worker',
        engineer: 'Production Engineer',
        manager: 'Production Manager'
    };

    return (
        <header className="h-16 glass-panel border-b border-gray-200/50 sticky top-0 z-30 px-4 flex items-center justify-between">
            <div className="flex items-center">
                <button
                    onClick={onMenuClick}
                    className="md:hidden p-2 -ml-2 mr-2 text-gray-600 hover:bg-gray-100 rounded-md"
                >
                    <Menu size={24} />
                </button>
                {/* Breadcrumb or Page Title could go here */}
            </div>

            <div className="flex items-center space-x-4">
                <button className="relative p-2 text-gray-500 hover:bg-gray-100 rounded-full transition-colors">
                    <Bell size={20} />
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border border-white"></span>
                </button>

                <div className="flex items-center space-x-3 pl-4 border-l border-gray-200">
                    <div className="text-right hidden sm:block">
                        <p className="text-sm font-bold text-gray-900 leading-none">John Doe</p>
                        <p className="text-[11px] font-bold text-primary uppercase tracking-wider mt-0.5">{roleLabels[role]}</p>
                    </div>
                    <div className="h-9 w-9 bg-primary/10 rounded-full flex items-center justify-center border border-primary/20 text-primary">
                        <User size={20} />
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Topbar;
