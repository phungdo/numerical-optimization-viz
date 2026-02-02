import { useState, useRef, useEffect } from 'react';

export default function Exercise6() {
    const [matrixA, setMatrixA] = useState([[2, 1], [1, 3]]);
    const [vectorB, setVectorB] = useState([1, 2]);
    const [solutionView, setSolutionView] = useState('detailed');
    const canvasRef = useRef(null);

    // f(x) = x^T A x
    const evalQuadratic = (x, y) => {
        const [[a11, a12], [a21, a22]] = matrixA;
        return a11 * x * x + (a12 + a21) * x * y + a22 * y * y;
    };

    // Gradient of x^T A x = (A + A^T)x = 2Ax (if symmetric)
    const gradient = (x, y) => {
        const [[a11, a12], [a21, a22]] = matrixA;
        return [2 * a11 * x + (a12 + a21) * y, (a12 + a21) * x + 2 * a22 * y];
    };

    // Hessian = A + A^T
    const hessian = () => {
        const [[a11, a12], [a21, a22]] = matrixA;
        return [[2 * a11, a12 + a21], [a12 + a21, 2 * a22]];
    };

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const w = canvas.width, h = canvas.height;
        ctx.clearRect(0, 0, w, h);

        const scale = 40, cx = w / 2, cy = h / 2;
        const toCanvas = (x, y) => [cx + x * scale, cy - y * scale];

        // Draw contours
        const levels = [0.5, 1, 2, 4, 8, 16];
        levels.forEach((level, li) => {
            ctx.strokeStyle = `hsla(${240 - li * 30}, 70%, 60%, 0.6)`;
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            for (let theta = 0; theta <= 2 * Math.PI; theta += 0.05) {
                // Find x,y where f(x,y) = level (approximate)
                const dir = [Math.cos(theta), Math.sin(theta)];
                // Binary search for radius
                let lo = 0, hi = 5;
                for (let i = 0; i < 20; i++) {
                    const mid = (lo + hi) / 2;
                    const val = evalQuadratic(dir[0] * mid, dir[1] * mid);
                    if (val < level) lo = mid; else hi = mid;
                }
                const r = (lo + hi) / 2;
                const [px, py] = toCanvas(dir[0] * r, dir[1] * r);
                if (theta === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
            }
            ctx.closePath();
            ctx.stroke();
        });

        // Draw gradient arrows
        for (let x = -3; x <= 3; x += 1.5) {
            for (let y = -3; y <= 3; y += 1.5) {
                if (x === 0 && y === 0) continue;
                const [gx, gy] = gradient(x, y);
                const mag = Math.sqrt(gx * gx + gy * gy);
                if (mag < 0.1) continue;
                const [px, py] = toCanvas(x, y);
                const arrowLen = Math.min(20, mag * 3);
                const [dx, dy] = [-gx / mag * arrowLen, gy / mag * arrowLen];
                ctx.strokeStyle = 'rgba(255,107,107,0.7)';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(px, py);
                ctx.lineTo(px + dx, py + dy);
                ctx.stroke();
                // Arrow head
                const angle = Math.atan2(dy, dx);
                ctx.beginPath();
                ctx.moveTo(px + dx, py + dy);
                ctx.lineTo(px + dx - 6 * Math.cos(angle - 0.5), py + dy - 6 * Math.sin(angle - 0.5));
                ctx.moveTo(px + dx, py + dy);
                ctx.lineTo(px + dx - 6 * Math.cos(angle + 0.5), py + dy - 6 * Math.sin(angle + 0.5));
                ctx.stroke();
            }
        }

        // Axes
        ctx.strokeStyle = '#7a7a8c';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, cy); ctx.lineTo(w, cy);
        ctx.moveTo(cx, 0); ctx.lineTo(cx, h);
        ctx.stroke();

        // Origin
        ctx.fillStyle = '#00d9a5';
        ctx.beginPath();
        ctx.arc(cx, cy, 5, 0, Math.PI * 2);
        ctx.fill();
    }, [matrixA]);

    const H = hessian();

    return (
        <div className="exercise">
            <div className="exercise-header">
                <h2><span className="exercise-number">6</span>Quadratic Forms</h2>
            </div>
            <div className="problem-statement">
                <p><strong>Bài toán:</strong> (a) Với A ∈ ℝⁿˣⁿ, f(x) = xᵀAx, tính gradient và Hessian. (b) Với B ∈ ℝᵐˣⁿ, b ∈ ℝᵐ, f(x) = ‖Bx-b‖², tính gradient và Hessian.</p>
            </div>
            <div className="two-column">
                <div>
                    <div className="section">
                        <h3><span className="icon">📚</span> Cơ sở lý thuyết</h3>
                        <div className="section-content">
                            <p><strong>(a) f(x) = xᵀAx:</strong></p>
                            <ul>
                                <li>∇f(x) = (A + Aᵀ)x</li>
                                <li>∇²f(x) = A + Aᵀ</li>
                            </ul>
                            <p><strong>(b) f(x) = ‖Bx-b‖²:</strong></p>
                            <ul>
                                <li>∇f(x) = 2Bᵀ(Bx - b)</li>
                                <li>∇²f(x) = 2BᵀB</li>
                            </ul>
                        </div>
                    </div>
                    <div className="section">
                        <h3><span className="icon">📐</span> Framework</h3>
                        <div className="framework-box">
                            <div className="framework-item">
                                <span className="framework-label">Gradient</span>
                                <span className="framework-value">∇(xᵀAx) = (A+Aᵀ)x</span>
                            </div>
                            <div className="framework-item">
                                <span className="framework-label">Hessian</span>
                                <span className="framework-value">∇²(xᵀAx) = A+Aᵀ</span>
                            </div>
                            <div className="framework-item">
                                <span className="framework-label">Least Sq</span>
                                <span className="framework-value">∇‖Bx-b‖² = 2Bᵀ(Bx-b)</span>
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
                                <div className="step-item"><div className="step-number"></div><div className="step-content"><h4>Khai triển xᵀAx</h4><p>= Σᵢⱼ aᵢⱼxᵢxⱼ</p></div></div>
                                <div className="step-item"><div className="step-number"></div><div className="step-content"><h4>Đạo hàm ∂f/∂xₖ</h4><p>= Σⱼ aₖⱼxⱼ + Σᵢ aᵢₖxᵢ = [(A+Aᵀ)x]ₖ</p></div></div>
                                <div className="step-item"><div className="step-number"></div><div className="step-content"><h4>Hessian ∂²f/∂xₖ∂xₗ</h4><p>= aₖₗ + aₗₖ</p></div></div>
                            </div>
                        ) : (
                            <div className="quick-solution"><h4>⚡ Nhanh</h4><p>∇(xᵀAx)=(A+Aᵀ)x, ∇²=(A+Aᵀ)</p></div>
                        )}
                    </div>
                </div>
            </div>
            <div className="section">
                <h3><span className="icon">🎨</span> Contour Plot & Gradient</h3>
                <div className="visualization">
                    <div className="controls">
                        <div className="control-group">
                            <label>A[1,1]</label>
                            <input type="range" min="0.5" max="5" step="0.5" value={matrixA[0][0]} onChange={e => { const m = [...matrixA]; m[0][0] = Number(e.target.value); setMatrixA(m); }} />
                            <span>{matrixA[0][0]}</span>
                        </div>
                        <div className="control-group">
                            <label>A[2,2]</label>
                            <input type="range" min="0.5" max="5" step="0.5" value={matrixA[1][1]} onChange={e => { const m = [...matrixA]; m[1][1] = Number(e.target.value); setMatrixA(m); }} />
                            <span>{matrixA[1][1]}</span>
                        </div>
                    </div>
                    <div className="canvas-container"><canvas ref={canvasRef} width={500} height={400} /></div>
                    <div className="results">
                        <div className="result-item"><div className="result-label">Hessian</div><div className="result-value">[[{H[0][0]},{H[0][1]}],[{H[1][0]},{H[1][1]}]]</div></div>
                        <div className="result-item"><div className="result-label">Min tại</div><div className="result-value">(0, 0)</div></div>
                    </div>
                </div>
            </div>
        </div>
    );
}
