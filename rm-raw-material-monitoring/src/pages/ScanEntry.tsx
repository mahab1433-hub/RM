import { useState, useEffect, useRef } from 'react';
import { Camera, Search, ArrowDownCircle, ArrowUpCircle, Package, RefreshCw } from 'lucide-react';
import { Html5Qrcode } from 'html5-qrcode';
import { Card, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { cn } from '../lib/utils';
import { useInventory } from '../context/InventoryContext';

type ScanMode = 'scan' | 'manual';

const SCAN_REGION_ID = "barcode-scanner-region";

const ScanEntry = () => {
    const { materials, updateStock } = useInventory();
    const [mode, setMode] = useState<ScanMode>('scan');
    const [scannedData, setScannedData] = useState<any>(null);
    const [scanError, setScanError] = useState<string | null>(null);
    const [manualId, setManualId] = useState('');
    const [updateQty, setUpdateQty] = useState<string>('');
    const [isScanning, setIsScanning] = useState(false);
    const [isInitializing, setIsInitializing] = useState(false);

    const scannerRef = useRef<Html5Qrcode | null>(null);

    // Initialize/Clean up scanner
    useEffect(() => {
        if (mode === 'scan' && !scannedData) {
            startScanner();
        }
        return () => {
            stopScanner();
        };
    }, [mode, scannedData]);

    const startScanner = async () => {
        if (scannerRef.current?.isScanning) return;

        setIsInitializing(true);
        setScanError(null);

        try {
            const scanner = new Html5Qrcode(SCAN_REGION_ID);
            scannerRef.current = scanner;

            const config = {
                fps: 20, // Increased FPS for faster response
                qrbox: { width: 300, height: 300 }, // Enlarged box
                aspectRatio: 1.0,
                experimentalFeatures: {
                    useBarCodeDetectorIfSupported: true
                }
            };

            await scanner.start(
                { facingMode: "environment" },
                config,
                (decodedText) => {
                    console.log("[DEBUG] QR Code Decoded:", decodedText);
                    handleScanSuccess(decodedText);
                },
                () => {
                    // Fail gracefully on frame-by-frame errors
                }
            );
            setIsScanning(true);
        } catch (err) {
            console.error("Camera Error:", err);
            setScanError("Could not access camera. Please check permissions.");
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
        // Try to extract the last part if it looks like a URL
        if (trimmed.startsWith('http')) {
            try {
                // Remove trailing slashes and get last segment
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

    const handleScanSuccess = async (decodedText: string) => {
        const cleanedText = decodedText.trim();
        const scanId = extractId(cleanedText);

        console.log("[DEBUG] Handle Scan Success. Raw:", decodedText, "Extraction:", scanId);
        setScanError(null);

        // 1. Try finding in loaded materials (Context)
        const material = materials.find(m => {
            const mBarcode = m.barcode?.trim() || '';
            const mId = m.id?.trim() || '';

            // Match raw text directly
            if (mId === cleanedText || mBarcode === cleanedText) return true;

            // Match extracted segments (handles URL vs ID mismatch)
            const dbBarcodeId = extractId(mBarcode);
            const dbId = extractId(mId);

            return (scanId && (dbId === scanId || dbBarcodeId === scanId));
        });

        if (material) {
            console.log("[DEBUG] Material found:", material.name);
            setScannedData({ ...material, type: 'material' });
            stopScanner();
        } else {
            console.log("[DEBUG] No local material match. Trying Product API for:", scanId || cleanedText);
            // 2. Try fetching from dedicated Product API (using extracted ID or raw text)
            try {
                const { api } = await import('../lib/api');
                // Try with extracted ID first, then raw if different
                let product = await api.getProduct(scanId).catch(() => null);
                if (!product && scanId !== cleanedText) {
                    product = await api.getProduct(cleanedText).catch(() => null);
                }

                if (product) {
                    console.log("[DEBUG] Product found in API:", product.name);
                    setScannedData({ ...product, type: 'product', barcode: product.productId });
                    stopScanner();
                } else {
                    console.log("[DEBUG] No product found for:", cleanedText);
                    // Keep scanning, or if it was a manual entry it would show error elsewhere
                }
            } catch (err) {
                console.log("[DEBUG] API Error or not a product:", err);
            }
        }
    };

    const handleManualLookup = async () => {
        setIsInitializing(true);
        setScanError(null);

        const lookupId = manualId.trim();
        const extractedLookupId = extractId(lookupId);

        // 1. Try finding in loaded materials
        const material = materials.find(m => {
            const mId = m.id?.trim() || '';
            const mBarcode = m.barcode?.trim() || '';
            const dbId = extractId(mId);
            const dbBarcodeId = extractId(mBarcode);

            return (
                mId === lookupId ||
                mBarcode === lookupId ||
                (extractedLookupId && (dbId === extractedLookupId || dbBarcodeId === extractedLookupId))
            );
        });

        if (material) {
            setScannedData({ ...material, type: 'material' });
            setIsInitializing(false);
        } else {
            // 2. Try Product API
            try {
                const { api } = await import('../lib/api');
                let product = await api.getProduct(extractedLookupId).catch(() => null);
                if (!product && extractedLookupId !== lookupId) {
                    product = await api.getProduct(lookupId).catch(() => null);
                }

                if (product) {
                    setScannedData({ ...product, type: 'product', barcode: product.productId });
                } else {
                    setScanError('Unknown Item');
                }
            } catch (err) {
                setScannedData(null);
                setScanError('Unknown Item');
            } finally {
                setIsInitializing(false);
            }
        }
    };

    const handleAction = (type: 'inward' | 'outward') => {
        if (!scannedData || !updateQty) return;
        if (scannedData.type === 'product') {
            alert('Stock movement for Finished Products is currently view-only.');
            return;
        }

        const qty = parseFloat(updateQty);
        if (isNaN(qty) || qty <= 0) return;

        updateStock(scannedData.id, qty, type);

        setScannedData((prev: any) => ({
            ...prev,
            stock: type === 'inward' ? prev.stock + qty : prev.stock - qty
        }));

        setUpdateQty('');
    };

    const clearScan = () => {
        setScannedData(null);
        setScanError(null);
        setManualId('');
        setUpdateQty('');
        if (mode === 'scan') {
            startScanner();
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
            <h1 className="text-2xl font-bold text-gray-800 tracking-tight">Material Movement</h1>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-5 space-y-4">
                    <div className="flex p-1 bg-gray-200/50 backdrop-blur-sm rounded-xl w-fit">
                        <button
                            onClick={() => { setMode('scan'); clearScan(); }}
                            className={cn(
                                "px-4 py-2 rounded-lg text-sm font-bold transition-all",
                                mode === 'scan' ? "bg-white shadow-sm text-primary" : "text-gray-500 hover:text-gray-700"
                            )}
                        >
                            Camera
                        </button>
                        <button
                            onClick={() => { setMode('manual'); clearScan(); }}
                            className={cn(
                                "px-4 py-2 rounded-lg text-sm font-bold transition-all",
                                mode === 'manual' ? "bg-white shadow-sm text-primary" : "text-gray-500 hover:text-gray-700"
                            )}
                        >
                            Text Search
                        </button>
                    </div>

                    <Card className="overflow-hidden border-none shadow-xl glass-panel min-h-[400px]">
                        <CardContent className="p-0 h-full">
                            {mode === 'scan' ? (
                                <div className="relative aspect-square bg-slate-900 flex flex-col items-center justify-center overflow-hidden">
                                    {/* The Scanner Region */}
                                    {!scannedData && (
                                        <div id={SCAN_REGION_ID} className="absolute inset-0 w-full h-full object-cover"></div>
                                    )}

                                    {/* Scanning Graphics Overlay */}
                                    {isScanning && !scannedData && (
                                        <div className="absolute inset-0 pointer-events-none z-10">
                                            <div className="absolute inset-x-0 top-0 h-1 bg-primary shadow-[0_0_15px_var(--primary)] animate-[scan-line_2s_linear_infinite]" />
                                            {/* Corner Accents */}
                                            <div className="absolute top-8 left-8 w-12 h-12 border-t-4 border-l-4 border-primary/40 rounded-tl-xl" />
                                            <div className="absolute top-8 right-8 w-12 h-12 border-t-4 border-r-4 border-primary/40 rounded-tr-xl" />
                                            <div className="absolute bottom-8 left-8 w-12 h-12 border-b-4 border-l-4 border-primary/40 rounded-bl-xl" />
                                            <div className="absolute bottom-8 right-8 w-12 h-12 border-b-4 border-r-4 border-primary/40 rounded-br-xl" />
                                        </div>
                                    )}

                                    {isInitializing && (
                                        <div className="absolute inset-0 bg-slate-900 flex flex-col items-center justify-center z-20 text-white gap-4">
                                            <RefreshCw className="w-10 h-10 animate-spin text-primary" />
                                            <p className="text-sm font-medium animate-pulse">Initializing Lens...</p>
                                        </div>
                                    )}

                                    {scanError && !isInitializing && (
                                        <div className="absolute inset-0 bg-slate-900 flex flex-col items-center justify-center z-20 text-center px-6">
                                            <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center text-red-500 mb-4">
                                                <Camera size={32} />
                                            </div>
                                            <p className="text-white font-bold mb-2">Camera Access Failed</p>
                                            <p className="text-slate-400 text-sm mb-6">{scanError}</p>
                                            <Button variant="ghost" onClick={startScanner} className="border border-slate-700 text-white hover:bg-slate-800">
                                                Retry Camera
                                            </Button>
                                        </div>
                                    )}

                                    {/* Placeholder when not scanning/error */}
                                    {!isScanning && !isInitializing && !scanError && (
                                        <div className="flex flex-col items-center gap-4 text-slate-500 z-10">
                                            <Camera size={48} className="opacity-20" />
                                            <p className="text-sm font-medium">Ready for capture</p>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <div className="p-6 space-y-4">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest pl-1">
                                            Industrial ID / Barcode
                                        </label>
                                        <div className="relative">
                                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                            <input
                                                type="text"
                                                className="w-full pl-10 pr-4 py-4 bg-white/50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-primary focus:bg-white transition-all outline-none font-bold placeholder:text-gray-300"
                                                placeholder="e.g. 8901234..."
                                                value={manualId}
                                                onChange={(e) => setManualId(e.target.value)}
                                                onKeyDown={(e) => e.key === 'Enter' && handleManualLookup()}
                                            />
                                        </div>
                                    </div>
                                    <Button
                                        className="w-full py-6 rounded-2xl text-lg font-bold shadow-lg shadow-primary/10 transition-transform active:scale-[0.98]"
                                        onClick={handleManualLookup}
                                        disabled={!manualId || isInitializing}
                                    >
                                        {isInitializing ? (
                                            <RefreshCw className="mr-2 h-5 w-5 animate-spin" />
                                        ) : 'LOOKUP MATERIAL'}
                                    </Button>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>

                <div className="lg:col-span-7">
                    {scannedData ? (
                        <Card className="h-full border-none shadow-2xl glass-panel animate-fade-in relative overflow-hidden">
                            <div className="absolute -top-24 -right-24 w-64 h-64 bg-primary/5 rounded-full blur-3xl animate-pulse" />

                            <CardContent className="p-8 space-y-8 relative z-10">
                                <div className="flex items-start gap-6">
                                    {scannedData.image ? (
                                        <img
                                            src={scannedData.image}
                                            alt={scannedData.name}
                                            className="w-24 h-24 rounded-2xl object-cover shadow-lg border-2 border-white animate-scale-in"
                                        />
                                    ) : (
                                        <div className="w-24 h-24 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shadow-inner animate-scale-in">
                                            <Package size={40} />
                                        </div>
                                    )}
                                    <div className="flex-1 space-y-1">
                                        <div className="flex items-center justify-between">
                                            <span className="text-[10px] font-bold text-primary uppercase tracking-widest bg-primary/10 px-2 py-0.5 rounded-md">
                                                {scannedData.type === 'product' ? 'Finished Product' : scannedData.category}
                                            </span>
                                            <span className="text-xs font-mono text-gray-400">ID: {scannedData.productId || scannedData.id}</span>
                                        </div>
                                        <h3 className="text-2xl font-bold text-gray-900 leading-tight tracking-tight">{scannedData.name}</h3>
                                        {scannedData.type === 'product' && (
                                            <p className="text-lg font-bold text-gray-900 mt-1">
                                                Price: <span className="text-primary">${scannedData.price?.toFixed(2)}</span>
                                            </p>
                                        )}
                                        <div className="flex items-center gap-2 mt-2">
                                            <div className={cn(
                                                "w-2 h-2 rounded-full animate-pulse",
                                                scannedData.type === 'product' ? 'bg-primary' : (
                                                    scannedData.status === 'good' ? 'bg-emerald-500' :
                                                        scannedData.status === 'low' ? 'bg-amber-500' : 'bg-red-500'
                                                )
                                            )} />
                                            <span className="text-sm font-bold text-gray-600">
                                                In Stock: {scannedData.qty !== undefined ? scannedData.qty : scannedData.stock} {scannedData.unit || 'pcs'}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="p-4 rounded-2xl bg-white/40 border border-white/60 group hover:border-primary/20 transition-colors">
                                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Scanned ID</p>
                                            <p className="font-mono text-xs text-primary font-bold">{scannedData.productId || scannedData.barcode}</p>
                                        </div>
                                        <div className="p-4 rounded-2xl bg-white/40 border border-white/60">
                                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                                                {scannedData.type === 'product' ? 'Status' : 'Min. Limit'}
                                            </p>
                                            <p className="font-bold text-sm text-gray-700">
                                                {scannedData.type === 'product' ? 'Registered' : `${scannedData.minLimit} ${scannedData.unit}`}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="pt-4 space-y-3">
                                        <div className="flex items-center justify-between px-1">
                                            <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">Movement Quantity</label>
                                            <span className="text-xs font-bold text-primary">{scannedData.unit}</span>
                                        </div>
                                        <input
                                            type="number"
                                            className="w-full px-6 py-5 bg-white border-2 border-gray-50 rounded-2xl text-3xl font-bold focus:border-primary focus:ring-0 transition-all outline-none shadow-inner"
                                            placeholder="0.00"
                                            value={updateQty}
                                            onChange={(e) => setUpdateQty(e.target.value)}
                                            autoFocus
                                        />
                                    </div>

                                    <div className="grid grid-cols-2 gap-4 pt-2">
                                        <Button
                                            onClick={() => handleAction('inward')}
                                            disabled={!updateQty}
                                            className="h-20 rounded-2xl bg-emerald-500 hover:bg-emerald-600 shadow-xl shadow-emerald-200/50 text-white font-bold text-xl transition-all active:scale-95"
                                        >
                                            <ArrowDownCircle className="mr-2" size={24} />
                                            INWARD
                                        </Button>
                                        <Button
                                            onClick={() => handleAction('outward')}
                                            disabled={!updateQty}
                                            variant="destructive"
                                            className="h-20 rounded-2xl shadow-xl shadow-red-200/50 font-bold text-xl transition-all active:scale-95"
                                        >
                                            <ArrowUpCircle className="mr-2" size={24} />
                                            OUTWARD
                                        </Button>
                                    </div>
                                    <Button variant="ghost" onClick={clearScan} className="w-full text-gray-400 hover:text-primary font-bold tracking-tight py-4">
                                        CANCEL & RESET
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    ) : scanError ? (
                        <Card className="h-full border-none shadow-xl glass-panel flex flex-col items-center justify-center p-12 text-center space-y-4 animate-scale-in">
                            <div className="w-20 h-20 rounded-3xl bg-red-100 flex items-center justify-center text-red-500 mb-2 rotate-12">
                                <Search size={40} />
                            </div>
                            <h3 className="text-2xl font-bold text-gray-900 tracking-tight">Material Not Found</h3>
                            <p className="text-gray-500 max-w-xs leading-relaxed">
                                The code <span className="font-mono font-bold text-primary">{manualId || "scanned"}</span> is not registered in our inventory database.
                            </p>
                            <Button onClick={clearScan} className="px-10 py-6 rounded-2xl font-bold">
                                Try Again
                            </Button>
                        </Card>
                    ) : (
                        <Card className="h-full border-none shadow-xl glass-panel flex flex-col items-center justify-center p-12 text-center text-gray-300">
                            <div className="w-24 h-24 border-4 border-dashed border-gray-100 rounded-3xl flex items-center justify-center mb-6 group transition-colors">
                                <Package size={48} className="opacity-10 group-hover:opacity-20 transition-opacity" />
                            </div>
                            <p className="font-bold text-lg tracking-tight text-gray-400">Waiting for Capture</p>
                            <p className="text-sm text-gray-400">Position the camera over the material label</p>
                        </Card>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ScanEntry;
