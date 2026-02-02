import { useState, useRef, useEffect } from 'react';

export default function Exercise3() {
    const [stocks, setStocks] = useState([
        { name: 'A', shares: 100, currentPrice: 50, expectedPrice: 55 },
        { name: 'B', shares: 150, currentPrice: 30, expectedPrice: 28 },
        { name: 'C', shares: 80, currentPrice: 100, expectedPrice: 120 },
    ]);
    const [targetAmount, setTargetAmount] = useState(5000);
    const [sellShares, setSellShares] = useState([0, 0, 0]);
    const [solutionView, setSolutionView] = useState('detailed');
    const canvasRef = useRef(null);

    const TRANSACTION_COST = 0.01;
    const CAPITAL_GAINS_TAX = 0.30;

    const calculateResults = () => {
        let revenue = 0, costs = 0, gains = 0;
        stocks.forEach((stock, i) => {
            const sold = sellShares[i] || 0;
            const saleValue = sold * stock.currentPrice;
            revenue += saleValue;
            costs += saleValue * TRANSACTION_COST;
            if (stock.expectedPrice > stock.currentPrice) {
                gains += sold * (stock.expectedPrice - stock.currentPrice);
            }
        });
        const tax = gains * CAPITAL_GAINS_TAX;
        const netRevenue = revenue - costs - tax;
        const expectedValue = stocks.reduce((sum, s, i) =>
            sum + (s.shares - (sellShares[i] || 0)) * s.expectedPrice, 0);
        return { revenue, costs, tax, netRevenue, expectedValue };
    };

    const results = calculateResults();

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        const barWidth = 60, gap = 40, startX = 80;
        stocks.forEach((stock, i) => {
            const x = startX + i * (barWidth * 2 + gap);
            // Current value
            ctx.fillStyle = '#667eea';
            const h1 = stock.shares * stock.currentPrice / 100;
            ctx.fillRect(x, 250 - h1, barWidth, h1);
            // Expected value
            ctx.fillStyle = '#764ba2';
            const h2 = stock.shares * stock.expectedPrice / 100;
            ctx.fillRect(x + barWidth + 5, 250 - h2, barWidth, h2);
            // Sold portion
            ctx.fillStyle = 'rgba(255,107,107,0.7)';
            const h3 = (sellShares[i] || 0) * stock.currentPrice / 100;
            ctx.fillRect(x, 250 - h3, barWidth, h3);
            // Labels
            ctx.fillStyle = '#e0e0e0';
            ctx.font = '12px Inter';
            ctx.fillText(`Stock ${stock.name}`, x + 30, 270);
        });
        // Legend
        ctx.fillStyle = '#667eea';
        ctx.fillRect(450, 30, 15, 15);
        ctx.fillStyle = '#e0e0e0';
        ctx.fillText('Current', 470, 42);
        ctx.fillStyle = '#764ba2';
        ctx.fillRect(450, 55, 15, 15);
        ctx.fillText('Expected', 470, 67);
    }, [stocks, sellShares]);

    return (
        <div className="exercise">
            <div className="exercise-header">
                <h2><span className="exercise-number">3</span>Stock Portfolio Optimization</h2>
            </div>
            <div className="problem-statement">
                <p><strong>Bài toán:</strong> Nhà đầu tư có n cổ phiếu, cần bán để thu K tiền mặt, minimize chi phí giao dịch (1%) và thuế lợi vốn (30%), maximize giá trị portfolio năm sau.</p>
            </div>
            <div className="two-column">
                <div>
                    <div className="section">
                        <h3><span className="icon">📚</span> Cơ sở lý thuyết</h3>
                        <div className="section-content">
                            <ul>
                                <li>Biến: sᵢ = số cổ phiếu i bán</li>
                                <li>Chi phí giao dịch: 1% × sᵢ × qᵢ</li>
                                <li>Thuế lợi vốn: 30% × max(0, sᵢ(rᵢ-qᵢ))</li>
                                <li>Giá trị tương lai: Σ(sᵢ-sold)×rᵢ</li>
                            </ul>
                        </div>
                    </div>
                    <div className="section">
                        <h3><span className="icon">📐</span> Framework</h3>
                        <div className="framework-box">
                            <div className="framework-item">
                                <span className="framework-label">Biến</span>
                                <span className="framework-value">s = (s₁,...,sₙ) ∈ ℤⁿ</span>
                            </div>
                            <div className="framework-item">
                                <span className="framework-label">Mục tiêu</span>
                                <span className="framework-value">max Σ(shares-sᵢ)rᵢ</span>
                            </div>
                            <div className="framework-item">
                                <span className="framework-label">Ràng buộc</span>
                                <span className="framework-value">Σsᵢqᵢ(1-0.01) ≥ K + tax</span>
                            </div>
                        </div>
                    </div>
                </div>
                <div>
                    <div className="section">
                        <h3><span className="icon">📝</span> Lời giải</h3>
                        <div className="solution-tabs">
                            <button className={`solution-tab ${solutionView === 'detailed' ? 'active' : ''}`} onClick={() => setSolutionView('detailed')}>Chi tiết</button>
                            <button className={`solution-tab ${solutionView === 'quick' ? 'active' : ''}`} onClick={() => setSolutionView('quick')}>Nhanh</button>
                        </div>
                        {solutionView === 'detailed' ? (
                            <div className="step-list">
                                <div className="step-item"><div className="step-number"></div><div className="step-content"><h4>Định nghĩa biến</h4><p>sᵢ = số shares bán của stock i</p></div></div>
                                <div className="step-item"><div className="step-number"></div><div className="step-content"><h4>Thu ròng</h4><p>Net = Σsᵢqᵢ(0.99) - 0.3×gains</p></div></div>
                                <div className="step-item"><div className="step-number"></div><div className="step-content"><h4>Ràng buộc</h4><p>Net ≥ K, 0 ≤ sᵢ ≤ shares_i</p></div></div>
                            </div>
                        ) : (
                            <div className="quick-solution"><h4>⚡ Nhanh</h4><p>Mixed Integer Linear Program (MILP)</p></div>
                        )}
                    </div>
                </div>
            </div>
            <div className="section">
                <h3><span className="icon">🎨</span> Trực quan hóa</h3>
                <div className="visualization">
                    <div className="controls">
                        <div className="control-group">
                            <label>Mục tiêu K ($)</label>
                            <input type="number" value={targetAmount} onChange={e => setTargetAmount(Number(e.target.value))} />
                        </div>
                        {stocks.map((s, i) => (
                            <div className="control-group" key={i}>
                                <label>Bán Stock {s.name}</label>
                                <input type="range" min="0" max={s.shares} value={sellShares[i] || 0} onChange={e => { const n = [...sellShares]; n[i] = Number(e.target.value); setSellShares(n); }} />
                                <span>{sellShares[i] || 0}/{s.shares}</span>
                            </div>
                        ))}
                    </div>
                    <div className="canvas-container"><canvas ref={canvasRef} width={600} height={300} /></div>
                    <div className="results">
                        <div className="result-item"><div className="result-label">Doanh thu</div><div className="result-value">${results.revenue.toFixed(0)}</div></div>
                        <div className="result-item"><div className="result-label">Chi phí GD</div><div className="result-value">${results.costs.toFixed(0)}</div></div>
                        <div className="result-item"><div className="result-label">Thuế</div><div className="result-value">${results.tax.toFixed(0)}</div></div>
                        <div className="result-item"><div className="result-label">Thu ròng</div><div className="result-value">${results.netRevenue.toFixed(0)}</div></div>
                    </div>
                </div>
            </div>
        </div>
    );
}
