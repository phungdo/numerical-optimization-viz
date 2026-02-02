import { useState, useEffect, useRef } from 'react';

export default function Exercise2() {
    const [center, setCenter] = useState({ x: 1.5, y: 1.5 });
    const [radius, setRadius] = useState(0);
    const [maxRadius, setMaxRadius] = useState(0);
    const [optimalCenter, setOptimalCenter] = useState({ x: 1.5, y: 1.5 });
    const [solutionView, setSolutionView] = useState('detailed');
    const canvasRef = useRef(null);

    const constraints = [
        { a: [1, 0], b: 3 }, { a: [-1, 0], b: 0 },
        { a: [0, 1], b: 3 }, { a: [0, -1], b: 0 },
        { a: [1, 1], b: 4 }, { a: [-1, 1], b: 2 }
    ];

    const distanceToHyperplane = (point, a, b) => {
        const norm = Math.sqrt(a[0] * a[0] + a[1] * a[1]);
        return norm > 0 ? (b - (a[0] * point.x + a[1] * point.y)) / norm : Infinity;
    };

    const calculateMaxRadius = (pt) => {
        return Math.max(0, Math.min(...constraints.map(({ a, b }) => distanceToHyperplane(pt, a, b))));
    };

    useEffect(() => {
        let best = { x: 1.5, y: 1.5 }, bestR = 0;
        for (let x = 0; x <= 4; x += 0.1) {
            for (let y = 0; y <= 4; y += 0.1) {
                const r = calculateMaxRadius({ x, y });
                if (r > bestR) { bestR = r; best = { x, y }; }
            }
        }
        setOptimalCenter(best);
        setMaxRadius(bestR);
    }, []);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const scale = 80, offsetX = 100, offsetY = canvas.height - 80;
        const toCanvas = (x, y) => [offsetX + x * scale, offsetY - y * scale];

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Grid
        ctx.strokeStyle = 'rgba(255,255,255,0.1)';
        for (let i = 0; i <= 5; i++) {
            ctx.beginPath();
            ctx.moveTo(...toCanvas(i, 0)); ctx.lineTo(...toCanvas(i, 5)); ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(...toCanvas(0, i)); ctx.lineTo(...toCanvas(5, i)); ctx.stroke();
        }

        // Polytope
        ctx.beginPath();
        [[0, 0], [3, 0], [3, 1], [2, 2], [0, 2]].forEach(([x, y], i) => {
            const [px, py] = toCanvas(x, y);
            i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
        });
        ctx.closePath();
        ctx.fillStyle = 'rgba(102,126,234,0.2)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(102,126,234,0.8)';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Ball
        if (radius > 0) {
            const [cx, cy] = toCanvas(center.x, center.y);
            ctx.fillStyle = 'rgba(0,217,165,0.3)';
            ctx.beginPath();
            ctx.arc(cx, cy, radius * scale, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#00d9a5';
            ctx.stroke();
        }

        // Center
        const [cx, cy] = toCanvas(center.x, center.y);
        ctx.fillStyle = '#ff6b6b';
        ctx.beginPath();
        ctx.arc(cx, cy, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#e0e0e0';
        ctx.font = 'bold 12px Inter';
        ctx.fillText(`y=(${center.x.toFixed(1)},${center.y.toFixed(1)}) r=${radius.toFixed(2)}`, cx + 10, cy - 10);
    }, [center, radius]);

    return (
        <div className="exercise">
            <div className="exercise-header">
                <h2><span className="exercise-number">2</span>Chebyshev Ball Problem</h2>
            </div>
            <div className="problem-statement">
                <p><strong>Bài toán:</strong> Tìm quả cầu lớn nhất nằm trong polytope P = {'{x | aᵢᵀx ≤ bᵢ}'}.</p>
            </div>
            <div className="two-column">
                <div>
                    <div className="section">
                        <h3><span className="icon">📚</span> Cơ sở lý thuyết</h3>
                        <div className="section-content">
                            <ul>
                                <li>Chebyshev Ball: quả cầu inscribed lớn nhất</li>
                                <li>Khoảng cách từ tâm đến siêu phẳng: (bᵢ - aᵢᵀy)/‖aᵢ‖</li>
                                <li>Bán kính = min các khoảng cách</li>
                            </ul>
                        </div>
                    </div>
                    <div className="section">
                        <h3><span className="icon">📐</span> Framework</h3>
                        <div className="framework-box">
                            <div className="framework-item">
                                <span className="framework-label">Biến</span>
                                <span className="framework-value">(y, r) ∈ ℝⁿ × ℝ</span>
                            </div>
                            <div className="framework-item">
                                <span className="framework-label">Mục tiêu</span>
                                <span className="framework-value">max r</span>
                            </div>
                            <div className="framework-item">
                                <span className="framework-label">Ràng buộc</span>
                                <span className="framework-value">aᵢᵀy + r‖aᵢ‖ ≤ bᵢ</span>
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
                                <div className="step-item"><div className="step-number"></div><div className="step-content"><h4>Điều kiện</h4><p>B(y,r)⊆P ⟺ aᵢᵀy + r‖aᵢ‖ ≤ bᵢ</p></div></div>
                                <div className="step-item"><div className="step-number"></div><div className="step-content"><h4>LP Form</h4><p>max r s.t. Ay + r‖A‖≤b</p></div></div>
                            </div>
                        ) : (
                            <div className="quick-solution"><h4>⚡ Nhanh</h4><p>LP với n+1 biến, m ràng buộc</p></div>
                        )}
                    </div>
                </div>
            </div>
            <div className="section">
                <h3><span className="icon">🎨</span> Trực quan hóa</h3>
                <div className="visualization">
                    <div className="controls">
                        <div className="control-group">
                            <label>Tâm x₁</label>
                            <input type="range" min="0" max="3" step="0.1" value={center.x} onChange={e => { const x = parseFloat(e.target.value); setCenter({ ...center, x }); setRadius(calculateMaxRadius({ x, y: center.y })); }} />
                        </div>
                        <div className="control-group">
                            <label>Tâm x₂</label>
                            <input type="range" min="0" max="3" step="0.1" value={center.y} onChange={e => { const y = parseFloat(e.target.value); setCenter({ ...center, y }); setRadius(calculateMaxRadius({ x: center.x, y })); }} />
                        </div>
                        <button className="btn" onClick={() => { setCenter(optimalCenter); setRadius(maxRadius); }}>🎯 Tối ưu</button>
                    </div>
                    <div className="canvas-container"><canvas ref={canvasRef} width={600} height={400} /></div>
                    <div className="results">
                        <div className="result-item"><div className="result-label">Bán kính</div><div className="result-value">{radius.toFixed(3)}</div></div>
                        <div className="result-item"><div className="result-label">Tối ưu r*</div><div className="result-value">{maxRadius.toFixed(3)}</div></div>
                    </div>
                </div>
            </div>
        </div>
    );
}
