import { useState, useRef, useEffect } from 'react';

export default function Exercise7() {
    const [n, setN] = useState(2);
    const [solutionView, setSolutionView] = useState('detailed');
    const canvasRef = useRef(null);

    // Rosenbrock: f(x) = Σ[100(x_{i+1} - x_i^2)^2 + (1 - x_i)^2]
    const rosenbrock = (x, y) => 100 * (y - x * x) ** 2 + (1 - x) ** 2;

    // Gradient
    const gradient = (x, y) => [
        -400 * x * (y - x * x) - 2 * (1 - x),
        200 * (y - x * x)
    ];

    // Hessian
    const hessian = (x, y) => [
        [1200 * x * x - 400 * y + 2, -400 * x],
        [-400 * x, 200]
    ];

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const w = canvas.width, h = canvas.height;
        ctx.clearRect(0, 0, w, h);

        const scale = 100, cx = 200, cy = h - 100;
        const toCanvas = (x, y) => [cx + x * scale, cy - y * scale];

        // Contour plot
        const imgData = ctx.createImageData(w, h);
        for (let px = 0; px < w; px++) {
            for (let py = 0; py < h; py++) {
                const x = (px - cx) / scale;
                const y = (cy - py) / scale;
                const val = rosenbrock(x, y);
                const logVal = Math.log10(val + 1);
                const intensity = Math.min(255, logVal * 40);
                const idx = (py * w + px) * 4;
                imgData.data[idx] = intensity * 0.4;
                imgData.data[idx + 1] = intensity * 0.5;
                imgData.data[idx + 2] = intensity;
                imgData.data[idx + 3] = 255;
            }
        }
        ctx.putImageData(imgData, 0, 0);

        // Contour lines
        const levels = [0.1, 1, 5, 20, 100, 500];
        levels.forEach((level, li) => {
            ctx.strokeStyle = `hsla(${60 + li * 30}, 80%, 60%, 0.8)`;
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            let started = false;
            for (let px = 10; px < w - 10; px += 3) {
                for (let py = 10; py < h - 10; py += 3) {
                    const x = (px - cx) / scale;
                    const y = (cy - py) / scale;
                    const val = rosenbrock(x, y);
                    if (Math.abs(val - level) < level * 0.15) {
                        if (!started) { ctx.moveTo(px, py); started = true; }
                        else ctx.lineTo(px, py);
                    }
                }
            }
            ctx.stroke();
        });

        // Minimum point
        const [mx, my] = toCanvas(1, 1);
        ctx.fillStyle = '#00d9a5';
        ctx.beginPath();
        ctx.arc(mx, my, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#e0e0e0';
        ctx.font = 'bold 12px Inter';
        ctx.fillText('Min (1,1)', mx + 12, my + 4);

        // Gradient descent path
        ctx.strokeStyle = '#ff6b6b';
        ctx.lineWidth = 2;
        ctx.beginPath();
        let px = -0.5, py = 2;
        ctx.moveTo(...toCanvas(px, py));
        const stepSize = 0.001;
        for (let i = 0; i < 500; i++) {
            const [gx, gy] = gradient(px, py);
            px -= gx * stepSize;
            py -= gy * stepSize;
            if (px < -2 || px > 2 || py < -1 || py > 3) break;
            ctx.lineTo(...toCanvas(px, py));
        }
        ctx.stroke();

        // Start point
        const [sx, sy] = toCanvas(-0.5, 2);
        ctx.fillStyle = '#ffc107';
        ctx.beginPath();
        ctx.arc(sx, sy, 6, 0, Math.PI * 2);
        ctx.fill();
    }, []);

    const H = hessian(1, 1);

    return (
        <div className="exercise">
            <div className="exercise-header">
                <h2><span className="exercise-number">7</span>Rosenbrock Function</h2>
            </div>
            <div className="problem-statement">
                <p><strong>Bài toán:</strong> Hàm Rosenbrock n biến: f(x) = Σᵢ[100(xᵢ₊₁ - xᵢ²)² + (1 - xᵢ)²]. Tính gradient và Hessian.</p>
            </div>
            <div className="two-column">
                <div>
                    <div className="section">
                        <h3><span className="icon">📚</span> Cơ sở lý thuyết</h3>
                        <div className="section-content">
                            <p><strong>Rosenbrock function</strong> (banana function):</p>
                            <ul>
                                <li>Classic test function for optimization</li>
                                <li>Minimum tại x* = (1,1,...,1)</li>
                                <li>f(x*) = 0</li>
                                <li>Valley hẹp, khó tối ưu</li>
                            </ul>
                        </div>
                    </div>
                    <div className="section">
                        <h3><span className="icon">📐</span> Framework (n=2)</h3>
                        <div className="framework-box">
                            <div className="framework-item">
                                <span className="framework-label">f(x,y)</span>
                                <span className="framework-value">100(y-x²)² + (1-x)²</span>
                            </div>
                            <div className="framework-item">
                                <span className="framework-label">∂f/∂x</span>
                                <span className="framework-value">-400x(y-x²) - 2(1-x)</span>
                            </div>
                            <div className="framework-item">
                                <span className="framework-label">∂f/∂y</span>
                                <span className="framework-value">200(y-x²)</span>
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
                                <div className="step-item"><div className="step-number"></div><div className="step-content"><h4>Gradient</h4><p>∇f = [-400x(y-x²)-2(1-x), 200(y-x²)]ᵀ</p></div></div>
                                <div className="step-item"><div className="step-number"></div><div className="step-content"><h4>Hessian</h4><p>H = [[1200x²-400y+2, -400x], [-400x, 200]]</p></div></div>
                                <div className="step-item"><div className="step-number"></div><div className="step-content"><h4>Tại x*=(1,1)</h4><p>∇f = 0, H = [[802,-400],[-400,200]]</p></div></div>
                            </div>
                        ) : (
                            <div className="quick-solution">
                                <h4>⚡ Python Code</h4>
                                <div className="math-block" style={{ fontSize: '0.8rem' }}>
                                    def rosenbrock(x):<br />
                                    &nbsp;&nbsp;return sum(100*(x[i+1]-x[i]**2)**2 + (1-x[i])**2 for i in range(len(x)-1))
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
            <div className="section">
                <h3><span className="icon">🎨</span> Contour & Gradient Descent</h3>
                <div className="visualization">
                    <div className="canvas-container"><canvas ref={canvasRef} width={600} height={450} /></div>
                    <div className="results">
                        <div className="result-item"><div className="result-label">Minimum</div><div className="result-value">(1, 1)</div></div>
                        <div className="result-item"><div className="result-label">f(1,1)</div><div className="result-value">0</div></div>
                        <div className="result-item"><div className="result-label">Hessian tại (1,1)</div><div className="result-value">[[802,-400],[-400,200]]</div></div>
                    </div>
                </div>
            </div>
        </div>
    );
}
