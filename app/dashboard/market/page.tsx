'use client';

import React, { useState, useEffect } from 'react';
import { ArrowLeft, Check } from 'lucide-react';
import styles from './market.module.css';

// Mock Data Types
interface Stock {
    id: string;
    name: string;
    symbol: string;
    latestPrice: number;
    change: number;
    changePercent: number;
    qty: number;
    cost: number;
}

export default function MarketPage() {
    const [stocks, setStocks] = useState<Stock[]>([]);
    const [selectedStock, setSelectedStock] = useState<Stock | null>(null);

    // Modals
    const [showSellConfirm, setShowSellConfirm] = useState(false);
    const [showAddModal, setShowAddModal] = useState(false);
    const [showTrimModal, setShowTrimModal] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);

    // Form State
    const [inputQty, setInputQty] = useState('');
    const [successMessage, setSuccessMessage] = useState('');
    const [actionAmount, setActionAmount] = useState(0); // For success message detail if needed

    useEffect(() => {
        fetchStocks();
    }, []);

    const fetchStocks = async () => {
        try {
            const res = await fetch('/api/market');
            if (res.ok) {
                const data = await res.json();
                setStocks(data);
                if (selectedStock) {
                    // Update selected stock if it still exists
                    const updated = data.find((s: Stock) => s.id === selectedStock.id);
                    if (updated) setSelectedStock(updated);
                }
            }
        } catch (error) {
            console.error('Failed to fetch stocks', error);
        }
    };

    const handleStockClick = (stock: Stock) => {
        setSelectedStock(stock);
        setShowSellConfirm(false);
        setShowSuccess(false);
        setShowAddModal(false);
        setShowTrimModal(false);
        setInputQty('');
    };

    const handleCloseDetail = () => {
        setSelectedStock(null);
    };

    // --- Actions ---

    const handleSellClick = () => {
        setShowSellConfirm(true);
    };

    const handleAddClick = () => {
        setInputQty('');
        setShowAddModal(true);
    };

    const handleTrimClick = () => {
        setInputQty('');
        setShowTrimModal(true);
    };

    const handleConfirmTrade = async (type: 'ADD' | 'TRIM' | 'SELL_ALL') => {
        if (!selectedStock) return;

        let qty = 0;
        if (type === 'ADD' || type === 'TRIM') {
            qty = parseFloat(inputQty);
            if (!qty || qty <= 0) {
                alert('Please enter a valid quantity');
                return;
            }
        }

        try {
            const res = await fetch('/api/market/trade', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    stockId: selectedStock.id,
                    type,
                    quantity: qty
                })
            });

            if (res.ok) {
                const result = await res.json();

                // Close all input modals
                setShowSellConfirm(false);
                setShowAddModal(false);
                setShowTrimModal(false);

                // Show success
                setSuccessMessage(result.message);
                setShowSuccess(true);

                // Refresh data
                fetchStocks();
            } else {
                const err = await res.json();
                alert(err.error || 'Trade failed');
            }
        } catch (error) {
            console.error('Trade error', error);
            alert('Trade failed');
        }
    };

    const handleCloseSuccess = () => {
        setShowSuccess(false);
        if (successMessage.includes('Account Credited') && successMessage.includes('Account Debited') === false) {
            // If we sold everything (assuming 'SELL_ALL'), close detail
            // Actually backend logic for trim might remove stock if qty=0.
            // We'll rely on fetchStocks to update the list.
            // If selectedStock qty is 0, we should close detail.
            if (selectedStock && selectedStock.qty === 0) {
                setSelectedStock(null);
            }
        }
    };

    // Helper to calculate P&L
    const getPLAmount = (stock: Stock) => {
        return (stock.latestPrice - stock.cost) * stock.qty;
    };

    const getPLRatio = (stock: Stock) => {
        if (stock.cost === 0) return 0;
        return ((stock.latestPrice - stock.cost) / stock.cost) * 100;
    };

    return (
        <div className={styles.container}>
            {/* Main Watchlist View */}
            <div className={styles.header}>
                <h1 className={styles.title}>Watchlist</h1>
            </div>

            <div className={styles.listHeader}>
                <span className={styles.headerName}>Stock Name</span>
                <span className={styles.headerLatest}>Latest</span>
                <span className={styles.headerChange}>Change%</span>
            </div>

            <div className={styles.stockList}>
                {stocks.map((stock) => (
                    <div key={stock.id} className={styles.stockItem} onClick={() => handleStockClick(stock)}>
                        <div className={styles.stockInfo}>
                            <span className={styles.stockName}>{stock.name}</span>
                            <span className={styles.stockSymbol}>{stock.symbol}</span>
                        </div>
                        <div className={`${styles.stockLatest} ${stock.change >= 0 ? styles.greenText : styles.redText}`}>
                            {stock.latestPrice.toFixed(2)}
                        </div>
                        <div className={`${styles.stockChange} ${stock.change >= 0 ? styles.greenText : styles.redText}`}>
                            {stock.change >= 0 ? '+' : ''}{stock.changePercent.toFixed(2)}%
                        </div>
                    </div>
                ))}
            </div>

            {/* Detail Overlay */}
            {selectedStock && (
                <div className={styles.overlay}>
                    <div className={styles.detailCard}>
                        <div className={styles.detailHeader}>
                            <button className={styles.backButton} onClick={handleCloseDetail}>
                                <ArrowLeft size={24} color="#000" />
                            </button>
                            <div className={styles.stockTitleContainer}>
                                <div className={styles.detailStockName}>{selectedStock.name.toUpperCase()}</div>
                                <div className={styles.detailStockSymbol}>{selectedStock.symbol}</div>
                            </div>
                        </div>

                        <div className={styles.divider}></div>

                        <div className={styles.statsGrid}>
                            {/* Left Column */}
                            <div className={styles.gridCol}>
                                <div className={styles.statRow}>
                                    <span className={styles.statLabel}>Position Qty</span>
                                    <span className={styles.statValue}>{selectedStock.qty}</span>
                                </div>
                                <div className={styles.statRow}>
                                    <span className={styles.statLabel}>Cost</span>
                                    <span className={styles.statValue}>{selectedStock.cost.toFixed(2)}</span>
                                </div>
                                <div className={styles.statRow}>
                                    <span className={styles.statLabel}>Latest</span>
                                    <span className={styles.statValue}>{selectedStock.latestPrice.toFixed(2)}</span>
                                </div>
                            </div>

                            {/* Right Column */}
                            <div className={styles.gridCol}>
                                <div className={styles.statRow}>
                                    <span className={styles.statLabel}>P&L Amount</span>
                                    <span className={`${styles.statValue} ${getPLAmount(selectedStock) >= 0 ? styles.greenText : styles.redText}`}>
                                        {getPLAmount(selectedStock).toFixed(2)}
                                    </span>
                                </div>
                                <div className={styles.statRow}>
                                    <span className={styles.statLabel}>P&L Ratio</span>
                                    <span className={`${styles.statValue} ${getPLRatio(selectedStock) >= 0 ? styles.greenText : styles.redText}`}>
                                        {getPLRatio(selectedStock).toFixed(2)}%
                                    </span>
                                </div>
                                <div className={styles.statRow}>
                                    <span className={styles.statLabel}>Amplitude</span>
                                    <span className={styles.statValue}>2.4%</span>
                                </div>
                            </div>
                        </div>

                        <div className={styles.divider} style={{ marginTop: 0 }}></div>

                        {/* Action Buttons */}
                        <div className={styles.actionArea}>
                            <div className={styles.sellBtnContainer}>
                                <button className={styles.actionBtn} style={{ height: '100%' }} onClick={handleSellClick}>
                                    Sell
                                </button>
                            </div>
                            <div className={styles.rightBtnsContainer}>
                                <button className={styles.actionBtn} onClick={handleAddClick}>Add Position</button>
                                <button className={styles.actionBtn} onClick={handleTrimClick}>Trim Position</button>
                            </div>
                        </div>

                    </div>
                </div>
            )}

            {/* Sell Confirmation Modal */}
            {showSellConfirm && (
                <div className={styles.modalOverlay}>
                    <div className={styles.modalContent}>
                        <button className={styles.closeModalBtn} onClick={() => setShowSellConfirm(false)}>
                            <ArrowLeft size={24} color="#000" />
                        </button>
                        <div className={styles.modalTitle}>Should all stocks be sold?</div>
                        <button className={styles.confirmSellBtn} onClick={() => handleConfirmTrade('SELL_ALL')}>
                            Sell
                        </button>
                    </div>
                </div>
            )}

            {/* Add Position Modal */}
            {showAddModal && (
                <div className={styles.modalOverlay}>
                    <div className={styles.modalContent}>
                        <button className={styles.closeModalBtn} onClick={() => setShowAddModal(false)}>
                            <ArrowLeft size={24} color="#000" />
                        </button>
                        <div className={styles.modalDescription}>
                            Please enter the additional position quantity.
                        </div>
                        <input
                            type="number"
                            className={styles.quantityInput}
                            value={inputQty}
                            onChange={(e) => setInputQty(e.target.value)}
                            placeholder="0"
                        />
                        <button className={styles.nextBtn} onClick={() => handleConfirmTrade('ADD')}>
                            Next
                        </button>
                    </div>
                </div>
            )}

            {/* Trim Position Modal */}
            {showTrimModal && (
                <div className={styles.modalOverlay}>
                    <div className={styles.modalContent}>
                        <button className={styles.closeModalBtn} onClick={() => setShowTrimModal(false)}>
                            <ArrowLeft size={24} color="#000" />
                        </button>
                        <div className={styles.modalDescription}>
                            Please enter the reduced position quantity.
                        </div>
                        <input
                            type="number"
                            className={styles.quantityInput}
                            value={inputQty}
                            onChange={(e) => setInputQty(e.target.value)}
                            placeholder="0"
                        />
                        <button className={styles.nextBtn} onClick={() => handleConfirmTrade('TRIM')}>
                            Next
                        </button>
                    </div>
                </div>
            )}

            {/* Success Modal */}
            {showSuccess && (
                <div className={styles.modalOverlay} onClick={handleCloseSuccess}>
                    <div className={styles.modalContent}>
                        <button className={styles.closeModalBtn} onClick={handleCloseSuccess}>
                            <ArrowLeft size={24} color="#000" />
                        </button>

                        <div className={styles.successIcon}>
                            <Check size={60} color="white" strokeWidth={3} />
                        </div>

                        <div className={styles.successText}>Succeed!</div>
                        <div className={styles.accountCredited}>{successMessage}</div>
                    </div>
                </div>
            )}

        </div>
    );
}
