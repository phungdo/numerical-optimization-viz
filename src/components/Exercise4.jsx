import { useState, useRef, useEffect } from 'react';

export default function Exercise4() {
    const [length, setLength] = useState(0.6);
    const [width, setWidth] = useState(0.5);
    const [solutionView, setSolutionView] = useState('detailed');
    const canvasRef = useRef(null);

    const SURFACE_AREA = 1; // 1 m²
    // Surface = 2lw + 2lh + 2wh - lw (no top) = lw + 2lh + 2wh
    // Given l, w: h = (S - lw) / (2l + 2w)
    const height = Math.max(0, (SURFACE_AREA - length * width) / (2 * length + 2 * width));
    const volume = length * width * height;

    // Optimal: l = w, h = l/2, Surface = 3l² → l = sqrt(S/3)
    const optLength = Math.sqrt(SURFACE_AREA / 3);
    const optHeight = optLength / 2;
    const optVolume = optLength * optLength * optHeight;

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        const scale = 200, cx = 300, cy = 200;
        const drawBox = (l, w, h, offsetX, color, label) => {
            const x = cx + offsetX, y = cy;
            // 3D projection
            const proj = (bx, by, bz) => [x + (bx - bz * 0.5) * scale, y - (by + bz * 0.3) * scale];

            // Bottom
            ctx.fillStyle = color;
            ctx.globalAlpha = 0.3;
            ctx.beginPath();
            ctx.moveTo(...proj(0, 0, 0));
            ctx.lineTo(...proj(l, 0, 0));
            ctx.lineTo(...proj(l, 0, w));
            ctx.lineTo(...proj(0, 0, w));
            ctx.closePath();
            ctx.fill();

            // Front
            ctx.globalAlpha = 0.5;
            ctx.beginPath();
            ctx.moveTo(...proj(0, 0, 0));
            ctx.lineTo(...proj(l, 0, 0));
            ctx.lineTo(...proj(l, h, 0));
            ctx.lineTo(...proj(0, h, 0));
            ctx.closePath();
            ctx.fill();

            // Side
            ctx.globalAlpha = 0.4;
            ctx.beginPath();
            ctx.moveTo(...proj(l, 0, 0));
            ctx.lineTo(...proj(l, 0, w));
            ctx.lineTo(...proj(l, h, w));
            ctx.lineTo(...proj(l, h, 0));
            ctx.closePath();
            ctx.fill();

            ctx.globalAlpha = 1;
            ctx.strokeStyle = color;
            ctx.lineWidth = 2;
            // Edges
            [[0, 0, 0], [l, 0, 0], [l, 0, w], [0, 0, w], [0, 0, 0]].forEach((p, i, arr) => {
                if (i === 0) { ctx.beginPath(); ctx.moveTo(...proj(...p)); }
                else ctx.lineTo(...proj(...p));
            });
            ctx.stroke();
            [[0, h, 0], [l, h, 0], [l, h, w], [0, h, w], [0, h, 0]].forEach((p, i) => {
                if (i === 0) { ctx.beginPath(); ctx.moveTo(...proj(...p)); }
                else ctx.lineTo(...proj(...p));
            });
            ctx.stroke();
            [[0, 0, 0], [0, h, 0]].forEach((p, i) => { if (i === 0) { ctx.beginPath(); ctx.moveTo(...proj(...p)); } else ctx.lineTo(...proj(...p)); }); ctx.stroke();
            [[l, 0, 0], [l, h, 0]].forEach((p, i) => { if (i === 0) { ctx.beginPath(); ctx.moveTo(...proj(...p)); } else ctx.lineTo(...proj(...p)); }); ctx.stroke();
            [[l, 0, w], [l, h, w]].forEach((p, i) => { if (i === 0) { ctx.beginPath(); ctx.moveTo(...proj(...p)); } else ctx.lineTo(...proj(...p)); }); ctx.stroke();
            [[0, 0, w], [0, h, w]].forEach((p, i) => { if (i === 0) { ctx.beginPath(); ctx.moveTo(...proj(...p)); } else ctx.lineTo(...proj(...p)); }); ctx.stroke();

            ctx.fillStyle = '#e0e0e0';
            ctx.font = '14px Inter';
            ctx.fillText(label, x - 20, y + 80);
        };

        drawBox(length, width, height, -150, '#667eea', 'Your Box');
        drawBox(optLength, optLength, optHeight, 150, '#00d9a5', 'Optimal');
    }, [length, width, height]);

    return (
        <div className="exercise">
            <div className="exercise-header">
                <h2><span className="exercise-number">4</span>Box Without Cover Optimization</h2>
            </div>
            <div className="problem-statement">
                <p><strong>Bài toán:</strong> Tìm kích thước hộp không nắp với thể tích lớn nhất, biết tổng diện tích vật liệu (đáy + 4 mặt bên) = 1m².</p>
            </div>
            <div className="two-column">
                <div>
                    <div className="section">
                        <h3><span className="icon">📚</span> Cơ sở lý thuyết</h3>
                        <div className="section-content">
                            <ul>
                                <li>V = lwh (thể tích)</li>
                                <li>S = lw + 2lh + 2wh = 1 (diện tích)</li>
                                <li>Lagrange: ∇V = λ∇S</li>
                                <li>Nghiệm: l = w, h = l/2</li>
                            </ul>
                        </div>
                    </div>
                    <div className="section">
                        <h3><span className="icon">📐</span> Framework</h3>
                        <div className="framework-box">
                            <div className="framework-item">
                                <span className="framework-label">Biến</span>
                                <span className="framework-value">(l, w, h) ∈ ℝ³₊</span>
                            </div>
                            <div className="framework-item">
                                <span className="framework-label">Mục tiêu</span>
                                <span className="framework-value">max V = lwh</span>
                            </div>
                            <div className="framework-item">
                                <span className="framework-label">Ràng buộc</span>
                                <span className="framework-value">lw + 2lh + 2wh = 1</span>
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
                                <div className="step-item"><div className="step-number"></div><div className="step-content"><h4>Lagrangian</h4><p>L = lwh - λ(lw+2lh+2wh-1)</p></div></div>
                                <div className="step-item"><div className="step-number"></div><div className="step-content"><h4>KKT</h4><p>∂L/∂l = wh - λ(w+2h) = 0</p></div></div>
                                <div className="step-item"><div className="step-number"></div><div className="step-content"><h4>Giải</h4><p>l* = w* = √(1/3), h* = l*/2</p></div></div>
                            </div>
                        ) : (
                            <div className="quick-solution"><h4>⚡ Nhanh</h4><p>l=w=√(S/3), h=l/2, V*=S√S/(6√3)</p></div>
                        )}
                    </div>
                </div>
            </div>
            <div className="section">
                <h3><span className="icon">🎨</span> Trực quan hóa 3D</h3>
                <div className="visualization">
                    <div className="controls">
                        <div className="control-group">
                            <label>Chiều dài l</label>
                            <input type="range" min="0.1" max="0.9" step="0.01" value={length} onChange={e => setLength(Number(e.target.value))} />
                            <span>{length.toFixed(2)}m</span>
                        </div>
                        <div className="control-group">
                            <label>Chiều rộng w</label>
                            <input type="range" min="0.1" max="0.9" step="0.01" value={width} onChange={e => setWidth(Number(e.target.value))} />
                            <span>{width.toFixed(2)}m</span>
                        </div>
                    </div>
                    <div className="canvas-container"><canvas ref={canvasRef} width={600} height={350} /></div>
                    <div className="results">
                        <div className="result-item"><div className="result-label">Chiều cao h</div><div className="result-value">{height.toFixed(3)}m</div></div>
                        <div className="result-item"><div className="result-label">Thể tích V</div><div className="result-value">{volume.toFixed(4)}m³</div></div>
                        <div className="result-item"><div className="result-label">V tối ưu</div><div className="result-value">{optVolume.toFixed(4)}m³</div></div>
                        <div className="result-item"><div className="result-label">Hiệu suất</div><div className="result-value">{(volume / optVolume * 100).toFixed(1)}%</div></div>
                    </div>
                </div>
            </div>
        </div>
    );
}
