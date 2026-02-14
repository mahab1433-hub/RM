import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
    LayoutDashboard,
    ScanLine,
    Package,
    BarChart2,
    Bell,
    User,
    Settings,
    LogOut,
    ChevronLeft,
    ChevronRight,
    HelpCircle,
    History,
    Tag
} from 'lucide-react';
import { cn } from '../../lib/utils';
import type { UserRole } from '../../context/ThemeContext';

interface SidebarProps {
    isOpen: boolean;
    setIsOpen: (isOpen: boolean) => void;
    isMobile: boolean;
}

type NavItem = {
    path: string;
    icon: any;
    label: string;
    roles?: UserRole[]; // Optional: if not specified, available to all roles
};

const navItems: NavItem[] = [
    { path: '/', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/inventory', icon: Package, label: 'Inventory' },
    { path: '/scan', icon: ScanLine, label: 'Scan movement', roles: ['store', 'manager'] },
    { path: '/product-lookup', icon: Tag, label: 'Product Finder' },
    { path: '/analytics', icon: BarChart2, label: 'Analytics', roles: ['engineer', 'manager'] },
    { path: '/alerts', icon: Bell, label: 'Alerts' },
    { path: '/transactions', icon: History, label: 'Transactions' },
];

const bottomItems: NavItem[] = [
    { path: '/profile', icon: User, label: 'User Profile' },
    { path: '/settings', icon: Settings, label: 'Account Settings' },
    { path: '/guide', icon: HelpCircle, label: 'User Guide' },
];

interface SidebarContentProps {
    collapsed?: boolean;
    toggleCollapse?: () => void;
    isMobile?: boolean;
    closeMobileMenu?: () => void;
}

const SidebarContent = ({ collapsed = false, toggleCollapse, isMobile = false, closeMobileMenu }: SidebarContentProps) => {
    const location = useLocation();

    // Filter items based on role (Note: Phase 4 says NOT to block, so we show all or keep it flexible)
    const visibleNavItems = navItems;
    const visibleBottomItems = bottomItems;

    return (
        <div className="flex flex-col h-full glass-panel border-r border-gray-200/50 transition-all duration-300">
            {/* Header */}
            <div className={cn("flex items-center h-16 px-4 border-b border-gray-100/50", collapsed ? "justify-center" : "justify-between")}>
                {!collapsed && (
                    <span className="text-xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent truncate uppercase tracking-tighter">
                        RM Monitor
                    </span>
                )}
                {!isMobile && toggleCollapse && (
                    <button
                        onClick={toggleCollapse}
                        className={cn("p-1.5 rounded-md hover:bg-gray-100/50 text-gray-500", collapsed && "mx-auto")}
                    >
                        {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
                    </button>
                )}
                {isMobile && closeMobileMenu && (
                    <button onClick={closeMobileMenu} className="p-2 -mr-2 text-gray-500">
                        <ChevronLeft />
                    </button>
                )}
            </div>

            {/* Navigation */}
            <div className="flex-1 overflow-y-auto py-4 space-y-1">
                {visibleNavItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = location.pathname === item.path;
                    return (
                        <Link
                            key={item.path}
                            to={item.path}
                            onClick={isMobile ? closeMobileMenu : undefined}
                            className={cn(
                                "flex items-center px-4 py-3 mx-2 rounded-xl transition-all group",
                                isActive
                                    ? "bg-primary text-white shadow-lg shadow-primary/20"
                                    : "text-gray-600 hover:bg-primary/10 hover:text-primary",
                                collapsed && "justify-center px-2"
                            )}
                        >
                            <Icon size={20} className={cn(isActive ? "text-white" : "text-gray-500 group-hover:text-primary")} />
                            {!collapsed && <span className="ml-3 font-semibold text-sm">{item.label}</span>}
                        </Link>
                    );
                })}
            </div>

            {/* Bottom Items */}
            <div className="border-t border-gray-100/50 p-2 space-y-1">
                {visibleBottomItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = location.pathname === item.path;
                    return (
                        <Link
                            key={item.path}
                            to={item.path}
                            onClick={isMobile ? closeMobileMenu : undefined}
                            className={cn(
                                "flex items-center px-4 py-3 mx-2 rounded-xl transition-all group",
                                isActive
                                    ? "bg-primary/10 text-primary"
                                    : "text-gray-600 hover:bg-primary/5 hover:text-primary",
                                collapsed && "justify-center px-2"
                            )}
                        >
                            <Icon size={20} />
                            {!collapsed && <span className="ml-3 font-semibold text-sm">{item.label}</span>}
                        </Link>
                    );
                })}


                <Link
                    to="/login"
                    onClick={isMobile ? closeMobileMenu : undefined}
                    className={cn(
                        "flex w-full items-center px-4 py-3 mx-2 rounded-xl transition-all text-red-600 hover:bg-red-50 hover:text-red-700",
                        collapsed && "justify-center px-2"
                    )}
                >
                    <LogOut size={20} />
                    {!collapsed && <span className="ml-3 font-semibold text-sm">Logout</span>}
                </Link>
            </div>
        </div >
    );
};

const Sidebar = ({ isOpen, setIsOpen, isMobile }: SidebarProps) => {
    const [collapsed, setCollapsed] = useState(false);

    const toggleCollapse = () => {
        setCollapsed(!collapsed);
    };

    if (isMobile) {
        return (
            <>
                {isOpen && (
                    <div
                        className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
                        onClick={() => setIsOpen(false)}
                    />
                )}
                <div className={cn(
                    "fixed inset-y-0 left-0 z-50 w-64 transform transition-transform duration-300 ease-in-out bg-white",
                    isOpen ? "translate-x-0" : "-translate-x-full"
                )}>
                    <SidebarContent isMobile={true} closeMobileMenu={() => setIsOpen(false)} />
                </div>
            </>
        )
    }

    // Desktop Sidebar
    return (
        <div className={cn(
            "hidden md:block h-screen sticky top-0 transition-all duration-300",
            collapsed ? "w-20" : "w-64"
        )}>
            <SidebarContent collapsed={collapsed} toggleCollapse={toggleCollapse} />
        </div>
    );
};

export default Sidebar;
