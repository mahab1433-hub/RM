import { useState, useEffect, useRef } from 'react';
import { Search, RefreshCw, ArrowLeft, Tag, DollarSign, Box } from 'lucide-react';
import { Html5Qrcode } from 'html5-qrcode';
import { Card, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { api } from '../lib/api';
import { Link } from 'react-router-dom';

const SCAN_REGION_ID = "product-scanner-region";

const Scan = () => {
    const [scannedProduct, setScannedProduct] = useState<any>(null);
    const [scanError, setScanError] = useState<string | null>(null);
    const [manualId, setManualId] = useState('');
    const [isScanning, setIsScanning] = useState(false);
    const [isInitializing, setIsInitializing] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const scannerRef = useRef<Html5Qrcode | null>(null);

    useEffect(() => {
        if (!scannedProduct) {
            startScanner();
        }
        return () => {
            stopScanner();
        };
    }, [scannedProduct]);

    const startScanner = async () => {
        if (scannerRef.current?.isScanning) return;

        setIsInitializing(true);
        setScanError(null);

        try {
            const scanner = new Html5Qrcode(SCAN_REGION_ID);
            scannerRef.current = scanner;

            const config = {
                fps: 10,
                qrbox: { width: 250, height: 250 },
                aspectRatio: 1.0
            };

            await scanner.start(
                { facingMode: "environment" },
                config,
                (decodedText) => {
                    handleLookup(decodedText);
                },
                () => { }
            );
            setIsScanning(true);
        } catch (err) {
            console.error("Camera Error:", err);
            setScanError("Camera access denied or device not found.");
        } finally {
            setIsInitializing(false);
        }
    };

    const stopScanner = async () => {
        if (scannerRef.current && scannerRef.current.isScanning) {
            try {
                await scannerRef.current.stop();
                setIsScanning(false);
            } catch (err) {
                console.error("Failed to stop scanner", err);
            }
        }
    };

    const extractId = (text: string) => {
        const trimmed = text.trim();
        if (!trimmed) return '';
        if (trimmed.startsWith('http')) {
            try {
                const url = new URL(trimmed);
                const pathname = url.pathname.replace(/\/+$/, '');
                const segment = pathname.split('/').pop();
                return segment || trimmed;
            } catch (e) {
                return trimmed.replace(/\/+$/, '').split('/').pop() || trimmed;
            }
        }
        return trimmed;
    };

    const handleLookup = async (id: string) => {
        setIsLoading(true);
        setScanError(null);
        const lookupId = extractId(id);

        try {
            // Try looking up product by extracted ID
            let product = await api.getProduct(lookupId).catch(() => null);

            // If not found and it was a URL, try raw text just in case
            if (!product && lookupId !== id.trim()) {
                product = await api.getProduct(id.trim()).catch(() => null);
            }

            if (product) {
                setScannedProduct(product);
                await stopScanner();
            } else {
                // Try looking up as a Material
                try {
                    const material = await api.getMaterial(lookupId).catch(() => null) ||
                        await api.getMaterial(id.trim()).catch(() => null);

                    if (material) {
                        // Map material to product structure for display
                        setScannedProduct({
                            name: material.name,
                            productId: material.barcode || material.id,
                            qty: material.stock,
                            price: material.price,
                            isMaterial: true
                        });
                        await stopScanner();
                    } else {
                        setScanError("Item not found in Product or Material registry.");
                        setScannedProduct(null);
                    }
                } catch (err) {
                    setScanError("Item not found in Product or Material registry.");
                    setScannedProduct(null);
                }
            }
        } catch (err) {
            setScanError("Product not found or database error.");
            setScannedProduct(null);
        } finally {
            setIsLoading(false);
        }
    };

    const clearScan = () => {
        setScannedProduct(null);
        setScanError(null);
        setManualId('');
        startScanner();
    };

    return (
        <div className="max-w-2xl mx-auto space-y-6 pt-4 px-4 animate-fade-in pb-20">
            <div className="flex items-center justify-between">
                <Link to="/" className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-500">
                    <ArrowLeft size={20} />
                </Link>
                <h1 className="text-xl font-bold text-gray-900 tracking-tight">Product Finder</h1>
                <div className="w-9" /> {/* Spacer */}
            </div>

            {!scannedProduct ? (
                <div className="space-y-6">
                    {/* Scanner Section */}
                    <Card className="overflow-hidden border-none shadow-2xl glass-panel aspect-square relative">
                        <div id={SCAN_REGION_ID} className="absolute inset-0 w-full h-full object-cover bg-black" />

                        {/* Overlay Graphics */}
                        {isScanning && (
                            <div className="absolute inset-0 pointer-events-none z-10">
                                <div className="absolute inset-x-0 top-0 h-1 bg-primary shadow-[0_0_15px_var(--primary)] animate-[scan-line_2s_linear_infinite]" />
                                <div className="absolute top-10 left-10 w-12 h-12 border-t-4 border-l-4 border-primary rounded-tl-2xl" />
                                <div className="absolute top-10 right-10 w-12 h-12 border-t-4 border-r-4 border-primary rounded-tr-2xl" />
                                <div className="absolute bottom-10 left-10 w-12 h-12 border-b-4 border-l-4 border-primary rounded-bl-2xl" />
                                <div className="absolute bottom-10 right-10 w-12 h-12 border-b-4 border-r-4 border-primary rounded-br-2xl" />
                            </div>
                        )}

                        {isInitializing && (
                            <div className="absolute inset-0 bg-slate-900 flex flex-col items-center justify-center z-20 text-white gap-4">
                                <RefreshCw className="w-10 h-10 animate-spin text-primary" />
                                <p className="text-sm font-medium">Opening Camera...</p>
                            </div>
                        )}

                        {scanError && (
                            <div className="absolute inset-0 bg-slate-900/90 backdrop-blur-md flex flex-col items-center justify-center z-30 p-8 text-center">
                                <div className="w-16 h-16 rounded-2xl bg-red-500/10 flex items-center justify-center text-red-500 mb-4">
                                    <Tag size={32} />
                                </div>
                                <h3 className="text-white font-bold text-lg mb-2">Item Unknown</h3>
                                <p className="text-slate-400 text-sm mb-6">{scanError}</p>
                                <Button onClick={() => setScanError(null)} variant="secondary" className="border-slate-700 text-white hover:bg-slate-800">
                                    Try Scanning Again
                                </Button>
                            </div>
                        )}
                    </Card>

                    {/* Manual Entry */}
                    <div className="space-y-4">
                        <div className="flex flex-col gap-2">
                            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest pl-2">
                                Manual Identity Check
                            </label>
                            <div className="relative">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                                <input
                                    type="text"
                                    className="w-full pl-12 pr-4 py-4 bg-white border border-gray-100 rounded-2xl focus:ring-2 focus:ring-primary outline-none font-bold shadow-sm transition-all text-gray-800"
                                    placeholder="Enter Registry ID (e.g. RM-173...)"
                                    value={manualId}
                                    onChange={(e) => setManualId(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && handleLookup(manualId)}
                                />
                            </div>
                        </div>
                        <Button
                            className="w-full py-6 rounded-2xl text-lg font-bold shadow-xl shadow-primary/20 transition-transform active:scale-[0.98]"
                            onClick={() => handleLookup(manualId)}
                            disabled={!manualId || isLoading}
                        >
                            {isLoading ? <RefreshCw className="animate-spin" /> : 'FETCH PRODUCT REGISTRY'}
                        </Button>
                    </div>
                </div>
            ) : (
                <div className="space-y-6 animate-scale-in">
                    <Card className="border-none shadow-2xl overflow-hidden bg-white">
                        <div className="h-32 bg-primary flex flex-col items-center justify-center text-white relative">
                            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10" />
                            <Tag size={48} className="mb-2 relative z-10" />
                            <p className="text-[10px] font-bold uppercase tracking-widest opacity-80 relative z-10">Product Registry</p>
                        </div>

                        <CardContent className="p-8 space-y-8">
                            <div className="text-center space-y-2">
                                <h2 className="text-3xl font-black text-gray-900 tracking-tight">{scannedProduct.name}</h2>
                                <p className="font-mono text-sm font-bold text-primary bg-primary/5 inline-block px-4 py-1 rounded-full border border-primary/10">
                                    {scannedProduct.productId}
                                </p>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="p-6 rounded-3xl bg-gray-50 border border-gray-100 flex flex-col items-center">
                                    <Box className="text-primary mb-3" size={24} />
                                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Stock Level</p>
                                    <p className="text-2xl font-black text-gray-900">{scannedProduct.qty} <span className="text-sm font-bold text-gray-400">PCS</span></p>
                                </div>
                                <div className="p-6 rounded-3xl bg-gray-50 border border-gray-100 flex flex-col items-center">
                                    <DollarSign className="text-emerald-500 mb-3" size={24} />
                                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Unit Price</p>
                                    <p className="text-2xl font-black text-gray-900">${scannedProduct.price?.toFixed(2)}</p>
                                </div>
                            </div>

                            <div className="pt-4 space-y-3">
                                <Button onClick={clearScan} className="w-full py-6 rounded-2xl font-bold bg-primary shadow-lg shadow-primary/20">
                                    SCAN ANOTHER ITEM
                                </Button>
                                <Link to="/inventory">
                                    <Button variant="ghost" className="w-full py-4 text-gray-500 font-bold">
                                        VIEW INVENTORY
                                    </Button>
                                </Link>
                            </div>
                        </CardContent>
                    </Card>

                    <div className="p-4 rounded-2xl bg-amber-50 border border-amber-100 flex gap-4">
                        <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center text-amber-600 shrink-0">
                            <RefreshCw size={20} />
                        </div>
                        <div>
                            <p className="text-sm font-bold text-amber-900">Real-time Data</p>
                            <p className="text-xs text-amber-700 font-medium">This information is fetched live from the central database and is always up to date.</p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Scan;
