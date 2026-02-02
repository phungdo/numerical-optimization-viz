import { useState, useRef, useEffect } from 'react';

export default function Exercise5() {
    const [antennaPos, setAntennaPos] = useState({ x: 6, y: 8 });
    const [solutionView, setSolutionView] = useState('detailed');
    const canvasRef = useRef(null);

    const clients = [
        { id: 1, x: 5, y: 10, hours: 200 },
        { id: 2, x: 10, y: 5, hours: 150 },
        { id: 3, x: 0, y: 12, hours: 200 },
        { id: 4, x: 12, y: 0, hours: 300 },
    ];
    const existingAntennas = [{ x: -5, y: 10 }, { x: 5, y: 0 }];
    const minDistance = 10;

    const dist = (a, b) => Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);

    const isValid = existingAntennas.every(ea => dist(antennaPos, ea) >= minDistance);

    const objectiveValue = clients.reduce((sum, c) =>
        sum + c.hours * dist(antennaPos, c), 0);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const scale = 20, ox = 150, oy = 300;
        const toCanvas = (x, y) => [ox + x * scale, oy - y * scale];

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Grid
        ctx.strokeStyle = 'rgba(255,255,255,0.1)';
        for (let i = -10; i <= 15; i += 5) {
            ctx.beginPath();
            ctx.moveTo(...toCanvas(i, -5)); ctx.lineTo(...toCanvas(i, 15)); ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(...toCanvas(-10, i)); ctx.lineTo(...toCanvas(15, i)); ctx.stroke();
        }

        // Exclusion zones
        existingAntennas.forEach(ea => {
            const [cx, cy] = toCanvas(ea.x, ea.y);
            ctx.fillStyle = 'rgba(255,107,107,0.15)';
            ctx.beginPath();
            ctx.arc(cx, cy, minDistance * scale, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#ff6b6b';
            ctx.setLineDash([5, 5]);
            ctx.stroke();
            ctx.setLineDash([]);
            // Existing antenna
            ctx.fillStyle = '#ff6b6b';
            ctx.beginPath();
            ctx.arc(cx, cy, 8, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#e0e0e0';
            ctx.font = '10px Inter';
            ctx.fillText('Existing', cx - 20, cy + 20);
        });

        // Clients
        clients.forEach(c => {
            const [cx, cy] = toCanvas(c.x, c.y);
            // Connection line
            const [ax, ay] = toCanvas(antennaPos.x, antennaPos.y);
            ctx.strokeStyle = 'rgba(102,126,234,0.3)';
            ctx.beginPath();
            ctx.moveTo(cx, cy); ctx.lineTo(ax, ay); ctx.stroke();
            // Client dot
            ctx.fillStyle = '#667eea';
            ctx.beginPath();
            ctx.arc(cx, cy, 6 + c.hours / 100, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#e0e0e0';
            ctx.font = '11px Inter';
            ctx.fillText(`C${c.id}(${c.hours}h)`, cx + 10, cy - 5);
        });

        // New antenna
        const [ax, ay] = toCanvas(antennaPos.x, antennaPos.y);
        ctx.fillStyle = isValid ? '#00d9a5' : '#ffc107';
        ctx.beginPath();
        ctx.arc(ax, ay, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#1a1a2e';
        ctx.font = 'bold 12px Inter';
        ctx.fillText('📡', ax - 8, ay + 4);

        // HQ
        const [hx, hy] = toCanvas(0, 0);
        ctx.fillStyle = '#764ba2';
        ctx.fillRect(hx - 8, hy - 8, 16, 16);
        ctx.fillStyle = '#e0e0e0';
        ctx.font = '10px Inter';
        ctx.fillText('HQ', hx - 8, hy + 20);
    }, [antennaPos, isValid]);

    return (
        <div className="exercise">
            <div className="exercise-header">
                <h2><span className="exercise-number">5</span>SwissCom Antenna Placement</h2>
            </div>
            <div className="problem-statement">
                <p><strong>Bài toán:</strong> Đặt antenna mới gần 4 khách hàng (ưu tiên theo giờ sử dụng), nhưng cách antenna hiện tại ít nhất 10km.</p>
            </div>
            <div className="two-column">
                <div>
                    <div className="section">
                        <h3><span className="icon">📚</span> Cơ sở lý thuyết</h3>
                        <div className="section-content">
                            <ul>
                                <li>Weighted sum of distances</li>
                                <li>Weight = hours (usage priority)</li>
                                <li>Min distance constraint (exclusion)</li>
                            </ul>
                            <table className="data-table">
                                <thead><tr><th>Client</th><th>Coords</th><th>Hours</th></tr></thead>
                                <tbody>
                                    {clients.map(c => <tr key={c.id}><td>{c.id}</td><td>({c.x},{c.y})</td><td>{c.hours}</td></tr>)}
                                </tbody>
                            </table>
                        </div>
                    </div>
                    <div className="section">
                        <h3><span className="icon">📐</span> Framework</h3>
                        <div className="framework-box">
                            <div className="framework-item">
                                <span className="framework-label">Biến</span>
                                <span className="framework-value">(x, y) ∈ ℝ²</span>
                            </div>
                            <div className="framework-item">
                                <span className="framework-label">Mục tiêu</span>
                                <span className="framework-value">min Σ hᵢ·‖(x,y)-cᵢ‖</span>
                            </div>
                            <div className="framework-item">
                                <span className="framework-label">Ràng buộc</span>
                                <span className="framework-value">‖(x,y)-aⱼ‖ ≥ 10</span>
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
                                <div className="step-item"><div className="step-number"></div><div className="step-content"><h4>Mục tiêu</h4><p>f(x,y) = Σ hᵢ√((x-xᵢ)²+(y-yᵢ)²)</p></div></div>
                                <div className="step-item"><div className="step-number"></div><div className="step-content"><h4>Ràng buộc</h4><p>(x+5)²+(y-10)² ≥ 100, (x-5)²+y² ≥ 100</p></div></div>
                            </div>
                        ) : (
                            <div className="quick-solution"><h4>⚡ Nhanh</h4><p>SOCP (Second-Order Cone Programming)</p></div>
                        )}
                    </div>
                </div>
            </div>
            <div className="section">
                <h3><span className="icon">🎨</span> Bản đồ tương tác</h3>
                <div className="visualization">
                    <div className="controls">
                        <div className="control-group">
                            <label>Vị trí X</label>
                            <input type="range" min="-5" max="15" step="0.5" value={antennaPos.x} onChange={e => setAntennaPos({ ...antennaPos, x: Number(e.target.value) })} />
                            <span>{antennaPos.x}</span>
                        </div>
                        <div className="control-group">
                            <label>Vị trí Y</label>
                            <input type="range" min="-2" max="15" step="0.5" value={antennaPos.y} onChange={e => setAntennaPos({ ...antennaPos, y: Number(e.target.value) })} />
                            <span>{antennaPos.y}</span>
                        </div>
                    </div>
                    <div className="canvas-container"><canvas ref={canvasRef} width={600} height={400} /></div>
                    <div className="results">
                        <div className="result-item"><div className="result-label">Vị trí</div><div className="result-value">({antennaPos.x}, {antennaPos.y})</div></div>
                        <div className="result-item"><div className="result-label">Hợp lệ</div><div className="result-value" style={{ color: isValid ? '#00d9a5' : '#ff6b6b' }}>{isValid ? '✓ Có' : '✗ Không'}</div></div>
                        <div className="result-item"><div className="result-label">Tổng weighted dist</div><div className="result-value">{objectiveValue.toFixed(1)}</div></div>
                    </div>
                </div>
            </div>
        </div>
    );
}
