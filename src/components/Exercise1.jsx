import { useState, useEffect, useRef } from 'react';

export default function Exercise1() {
    const [numSegments, setNumSegments] = useState(5);
    const [numLamps, setNumLamps] = useState(3);
    const [lampPowers, setLampPowers] = useState([0.8, 1.0, 0.6]);
    const [desiredIlluminations, setDesiredIlluminations] = useState([1, 1.2, 0.8, 1, 1.1]);
    const [coefficients, setCoefficients] = useState([]);
    const [solutionView, setSolutionView] = useState('detailed');
    const canvasRef = useRef(null);

    // Initialize coefficients matrix (how much each lamp affects each segment)
    useEffect(() => {
        const newCoeffs = [];
        for (let i = 0; i < numSegments; i++) {
            const row = [];
            for (let j = 0; j < numLamps; j++) {
                // Coefficient based on distance: closer = higher influence
                const distance = Math.abs(i / numSegments - j / numLamps);
                const coeff = Math.max(0.1, 1 - distance * 1.5);
                row.push(parseFloat(coeff.toFixed(2)));
            }
            newCoeffs.push(row);
        }
        setCoefficients(newCoeffs);

        // Reset lamp powers
        setLampPowers(Array(numLamps).fill(0.8));

        // Reset desired illuminations
        setDesiredIlluminations(Array(numSegments).fill(1));
    }, [numSegments, numLamps]);

    // Calculate actual illuminations
    const actualIlluminations = coefficients.map((row, i) => {
        return row.reduce((sum, coeff, j) => sum + coeff * (lampPowers[j] || 0), 0);
    });

    // Calculate objective function (sum of squared differences)
    const objectiveValue = actualIlluminations.reduce((sum, actual, i) => {
        const diff = actual - (desiredIlluminations[i] || 0);
        return sum + diff * diff;
    }, 0);

    // Analyze segment status
    const segmentStatus = actualIlluminations.map((actual, i) => {
        const desired = desiredIlluminations[i] || 0;
        const ratio = desired > 0 ? actual / desired : 1;
        const diff = Math.abs(actual - desired);

        if (ratio >= 0.9 && ratio <= 1.1) {
            return { status: 'optimal', label: 'Tối ưu', color: '#00d9a5', icon: '✓' };
        } else if (ratio < 0.9) {
            return { status: 'under', label: 'Thiếu sáng', color: '#ffc107', icon: '⚠', deficit: (desired - actual).toFixed(2) };
        } else {
            return { status: 'over', label: 'Quá sáng', color: '#ff6b6b', icon: '⚡', excess: (actual - desired).toFixed(2) };
        }
    });

    const underLitSegments = segmentStatus.filter(s => s.status === 'under').length;
    const overLitSegments = segmentStatus.filter(s => s.status === 'over').length;
    const optimalSegments = segmentStatus.filter(s => s.status === 'optimal').length;

    // Draw visualization
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        const width = canvas.width;
        const height = canvas.height;

        ctx.clearRect(0, 0, width, height);

        // Draw road
        const roadY = height - 80;
        const roadHeight = 40;

        ctx.fillStyle = '#2a2a4a';
        ctx.fillRect(40, roadY, width - 80, roadHeight);

        // Draw road markings
        ctx.strokeStyle = '#ffc107';
        ctx.setLineDash([20, 10]);
        ctx.beginPath();
        ctx.moveTo(40, roadY + roadHeight / 2);
        ctx.lineTo(width - 40, roadY + roadHeight / 2);
        ctx.stroke();
        ctx.setLineDash([]);

        // Draw segments
        const segmentWidth = (width - 80) / numSegments;
        for (let i = 0; i < numSegments; i++) {
            const x = 40 + i * segmentWidth;

            // Segment background with illumination
            const illumination = actualIlluminations[i] || 0;
            const desiredIll = desiredIlluminations[i] || 0;
            const alpha = Math.min(1, Math.max(0.1, illumination * 0.6));

            ctx.fillStyle = `rgba(255, 236, 179, ${alpha})`;
            ctx.beginPath();
            ctx.moveTo(x, roadY);
            ctx.lineTo(x + segmentWidth / 2, roadY - 60 - illumination * 30);
            ctx.lineTo(x + segmentWidth, roadY);
            ctx.closePath();
            ctx.fill();

            // Segment label
            ctx.fillStyle = '#b0b0b0';
            ctx.font = '11px Inter';
            ctx.textAlign = 'center';
            ctx.fillText(`Seg ${i + 1}`, x + segmentWidth / 2, roadY + roadHeight + 15);

            // Actual vs Desired comparison
            const barX = x + segmentWidth / 2;
            const barMaxHeight = 60;

            // Desired bar
            ctx.fillStyle = 'rgba(102, 126, 234, 0.5)';
            ctx.fillRect(barX - 12, roadY - 10 - desiredIll * barMaxHeight, 10, desiredIll * barMaxHeight);

            // Actual bar
            ctx.fillStyle = illumination > desiredIll * 1.1 ? '#ff6b6b' :
                illumination < desiredIll * 0.9 ? '#ffc107' : '#00d9a5';
            ctx.fillRect(barX + 2, roadY - 10 - illumination * barMaxHeight, 10, illumination * barMaxHeight);
        }

        // Draw lamps
        const lampSpacing = (width - 80) / (numLamps + 1);
        for (let j = 0; j < numLamps; j++) {
            const x = 40 + (j + 1) * lampSpacing;
            const power = lampPowers[j] || 0;

            // Lamp pole
            ctx.strokeStyle = '#7a7a8c';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(x, roadY);
            ctx.lineTo(x, roadY - 130);
            ctx.stroke();

            // Lamp arm
            ctx.beginPath();
            ctx.moveTo(x, roadY - 130);
            ctx.lineTo(x + 15, roadY - 130);
            ctx.lineTo(x + 15, roadY - 120);
            ctx.stroke();

            // Lamp head (glow based on power)
            const glowRadius = 15 + power * 15;
            const gradient = ctx.createRadialGradient(x + 15, roadY - 110, 0, x + 15, roadY - 110, glowRadius);
            gradient.addColorStop(0, `rgba(255, 236, 179, ${power})`);
            gradient.addColorStop(1, 'rgba(255, 236, 179, 0)');
            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.arc(x + 15, roadY - 110, glowRadius, 0, Math.PI * 2);
            ctx.fill();

            // Lamp bulb
            ctx.fillStyle = power > 0.5 ? '#ffeb3b' : '#7a7a8c';
            ctx.beginPath();
            ctx.arc(x + 15, roadY - 110, 8, 0, Math.PI * 2);
            ctx.fill();

            // Power label
            ctx.fillStyle = '#e0e0e0';
            ctx.font = 'bold 12px Inter';
            ctx.textAlign = 'center';
            ctx.fillText(`p${j + 1}=${power.toFixed(1)}`, x + 15, roadY - 145);
        }

        // Legend
        ctx.fillStyle = '#b0b0b0';
        ctx.font = '11px Inter';
        ctx.textAlign = 'left';
        ctx.fillRect(width - 150, 20, 10, 10);
        ctx.fillStyle = 'rgba(102, 126, 234, 0.5)';
        ctx.fillRect(width - 150, 20, 10, 10);
        ctx.fillStyle = '#b0b0b0';
        ctx.fillText('Desired I*', width - 135, 29);

        ctx.fillStyle = '#00d9a5';
        ctx.fillRect(width - 150, 40, 10, 10);
        ctx.fillStyle = '#b0b0b0';
        ctx.fillText('Actual I', width - 135, 49);

    }, [numSegments, numLamps, lampPowers, actualIlluminations, desiredIlluminations, coefficients]);

    const handlePowerChange = (index, value) => {
        const newPowers = [...lampPowers];
        newPowers[index] = parseFloat(value);
        setLampPowers(newPowers);
    };

    const handleDesiredChange = (index, value) => {
        const newDesired = [...desiredIlluminations];
        newDesired[index] = parseFloat(value);
        setDesiredIlluminations(newDesired);
    };

    return (
        <div className="exercise">
            <div className="exercise-header">
                <h2>
                    <span className="exercise-number">1</span>
                    Road Illumination Problem
                </h2>
            </div>

            <div className="problem-statement">
                <p>
                    <strong>Bài toán:</strong> Xét một con đường chia thành <em>n</em> đoạn được chiếu sáng bởi <em>m</em> đèn.
                    Gọi <span className="math-inline">pⱼ</span> là công suất đèn thứ <em>j</em>.
                    Độ chiếu sáng của đoạn thứ <em>i</em> là <span className="math-inline">Iᵢ = Σⱼ αᵢⱼpⱼ</span>.
                    Tìm công suất các đèn sao cho độ chiếu sáng thực tế gần với mức mong muốn <span className="math-inline">Iᵢ*</span> nhất.
                </p>
            </div>

            <div className="two-column">
                <div>
                    <div className="section">
                        <h3><span className="icon">📚</span> Cơ sở lý thuyết</h3>
                        <div className="section-content">
                            <p>Đây là bài toán <strong>Least Squares</strong> (Bình phương tối thiểu):</p>
                            <ul>
                                <li>Mô hình tuyến tính: <span className="math-inline">I = Ap</span> với A là ma trận hệ số αᵢⱼ</li>
                                <li>Mục tiêu: Minimize khoảng cách giữa I và I*</li>
                                <li>Là bài toán tối ưu lồi (convex) vì hàm mục tiêu là norm bình phương</li>
                                <li>Luôn tồn tại nghiệm duy nhất nếu A có rank đầy đủ</li>
                            </ul>
                        </div>
                    </div>

                    <div className="section">
                        <h3><span className="icon">📐</span> Khung Framework</h3>
                        <div className="framework-box">
                            <div className="framework-item">
                                <span className="framework-label">Biến quyết định</span>
                                <span className="framework-value">p = (p₁, p₂, ..., pₘ) ∈ ℝᵐ</span>
                            </div>
                            <div className="framework-item">
                                <span className="framework-label">Hàm mục tiêu</span>
                                <span className="framework-value">min ‖Ap - I*‖² = Σᵢ(Iᵢ - Iᵢ*)²</span>
                            </div>
                            <div className="framework-item">
                                <span className="framework-label">Ràng buộc</span>
                                <span className="framework-value">pⱼ ≥ 0 (công suất không âm)</span>
                            </div>
                            <div className="framework-item">
                                <span className="framework-label">Dạng chuẩn</span>
                                <span className="framework-value">Unconstrained Least Squares</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div>
                    <div className="section">
                        <h3><span className="icon">📝</span> Lời giải</h3>
                        <div className="solution-tabs">
                            <button
                                className={`solution-tab ${solutionView === 'detailed' ? 'active' : ''}`}
                                onClick={() => setSolutionView('detailed')}
                            >
                                Chi tiết
                            </button>
                            <button
                                className={`solution-tab ${solutionView === 'quick' ? 'active' : ''}`}
                                onClick={() => setSolutionView('quick')}
                            >
                                Giải nhanh
                            </button>
                        </div>

                        {solutionView === 'detailed' ? (
                            <div className="step-list">
                                <div className="step-item">
                                    <div className="step-number"></div>
                                    <div className="step-content">
                                        <h4>Xác định biến quyết định</h4>
                                        <p>p = (p₁, ..., pₘ)ᵀ ∈ ℝᵐ là vector công suất các đèn</p>
                                    </div>
                                </div>
                                <div className="step-item">
                                    <div className="step-number"></div>
                                    <div className="step-content">
                                        <h4>Xây dựng hàm mục tiêu</h4>
                                        <p>f(p) = Σᵢ (Iᵢ - Iᵢ*)² = ‖Ap - I*‖₂²</p>
                                    </div>
                                </div>
                                <div className="step-item">
                                    <div className="step-number"></div>
                                    <div className="step-content">
                                        <h4>Khai triển và tối giản</h4>
                                        <p>f(p) = pᵀAᵀAp - 2(I*)ᵀAp + ‖I*‖²</p>
                                    </div>
                                </div>
                                <div className="step-item">
                                    <div className="step-number"></div>
                                    <div className="step-content">
                                        <h4>Viết dạng chuẩn</h4>
                                        <div className="math-block">
                                            minimize ‖Ap - I*‖²<br />
                                            subject to: p ≥ 0 (tùy chọn)
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="quick-solution">
                                <h4>⚡ Giải nhanh</h4>
                                <div className="math-block">
                                    min ‖Ap - b‖²<br />
                                    A ∈ ℝⁿˣᵐ, b = I* ∈ ℝⁿ, p ∈ ℝᵐ
                                </div>
                                <p>→ Nghiệm: p* = (AᵀA)⁻¹Aᵀb (normal equations)</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <div className="section">
                <h3><span className="icon">🎨</span> Trực quan hóa tương tác</h3>
                <div className="visualization">
                    <div className="visualization-header">
                        <h4>Mô phỏng hệ thống chiếu sáng đường</h4>
                    </div>

                    <div className="controls">
                        <div className="control-group">
                            <label>Số đoạn đường (n)</label>
                            <input
                                type="range"
                                min="3"
                                max="8"
                                value={numSegments}
                                onChange={(e) => setNumSegments(parseInt(e.target.value))}
                            />
                            <span>{numSegments}</span>
                        </div>
                        <div className="control-group">
                            <label>Số đèn (m)</label>
                            <input
                                type="range"
                                min="2"
                                max="6"
                                value={numLamps}
                                onChange={(e) => setNumLamps(parseInt(e.target.value))}
                            />
                            <span>{numLamps}</span>
                        </div>
                    </div>

                    <div className="canvas-container">
                        <canvas ref={canvasRef} width={800} height={350} />
                    </div>

                    <div className="controls" style={{ marginTop: '1rem' }}>
                        {lampPowers.map((power, i) => (
                            <div className="control-group" key={i}>
                                <label>Công suất đèn {i + 1}</label>
                                <input
                                    type="range"
                                    min="0"
                                    max="2"
                                    step="0.1"
                                    value={power}
                                    onChange={(e) => handlePowerChange(i, e.target.value)}
                                />
                                <span>{power.toFixed(1)}</span>
                            </div>
                        ))}
                    </div>

                    {/* Segment Status Alerts */}
                    <div style={{
                        marginTop: '1rem',
                        padding: '1rem',
                        background: 'var(--bg-secondary)',
                        borderRadius: 'var(--radius-md)',
                        border: '1px solid var(--border-color)'
                    }}>
                        <h4 style={{ marginBottom: '0.75rem', fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            📊 Trạng thái các đoạn đường
                        </h4>

                        {/* Summary badges */}
                        <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
                            <span style={{
                                padding: '0.35rem 0.75rem',
                                borderRadius: '20px',
                                background: 'rgba(0, 217, 165, 0.2)',
                                color: '#00d9a5',
                                fontSize: '0.85rem',
                                fontWeight: '500'
                            }}>
                                ✓ Tối ưu: {optimalSegments}
                            </span>
                            <span style={{
                                padding: '0.35rem 0.75rem',
                                borderRadius: '20px',
                                background: 'rgba(255, 193, 7, 0.2)',
                                color: '#ffc107',
                                fontSize: '0.85rem',
                                fontWeight: '500'
                            }}>
                                ⚠ Thiếu sáng: {underLitSegments}
                            </span>
                            <span style={{
                                padding: '0.35rem 0.75rem',
                                borderRadius: '20px',
                                background: 'rgba(255, 107, 107, 0.2)',
                                color: '#ff6b6b',
                                fontSize: '0.85rem',
                                fontWeight: '500'
                            }}>
                                ⚡ Quá sáng: {overLitSegments}
                            </span>
                        </div>

                        {/* Detailed segment list */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '0.5rem' }}>
                            {segmentStatus.map((seg, i) => (
                                <div key={i} style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '0.5rem',
                                    padding: '0.5rem 0.75rem',
                                    background: `${seg.color}15`,
                                    borderLeft: `3px solid ${seg.color}`,
                                    borderRadius: '4px',
                                    fontSize: '0.85rem'
                                }}>
                                    <span style={{ color: seg.color, fontWeight: 'bold' }}>{seg.icon}</span>
                                    <span style={{ color: '#e0e0e0' }}>Đoạn {i + 1}:</span>
                                    <span style={{ color: seg.color, fontWeight: '500' }}>{seg.label}</span>
                                    {seg.deficit && <span style={{ color: '#b0b0b0', fontSize: '0.8rem' }}>(−{seg.deficit})</span>}
                                    {seg.excess && <span style={{ color: '#b0b0b0', fontSize: '0.8rem' }}>(+{seg.excess})</span>}
                                </div>
                            ))}
                        </div>

                        {/* Optimization tip */}
                        {(underLitSegments > 0 || overLitSegments > 0) && (
                            <div style={{
                                marginTop: '1rem',
                                padding: '0.75rem',
                                background: 'rgba(102, 126, 234, 0.1)',
                                borderRadius: '8px',
                                fontSize: '0.85rem',
                                color: '#b0b0b0'
                            }}>
                                💡 <strong style={{ color: '#667eea' }}>Gợi ý:</strong>{' '}
                                {underLitSegments > 0 && `Tăng công suất đèn gần các đoạn thiếu sáng. `}
                                {overLitSegments > 0 && `Giảm công suất đèn gần các đoạn quá sáng.`}
                            </div>
                        )}

                        {optimalSegments === numSegments && (
                            <div style={{
                                marginTop: '1rem',
                                padding: '0.75rem',
                                background: 'rgba(0, 217, 165, 0.15)',
                                borderRadius: '8px',
                                fontSize: '0.9rem',
                                color: '#00d9a5',
                                textAlign: 'center',
                                fontWeight: '500'
                            }}>
                                🎉 Tất cả đoạn đường đã được chiếu sáng tối ưu!
                            </div>
                        )}
                    </div>

                    <div className="results">
                        <div className="result-item">
                            <div className="result-label">Giá trị hàm mục tiêu</div>
                            <div className="result-value">{objectiveValue.toFixed(4)}</div>
                        </div>
                        <div className="result-item">
                            <div className="result-label">Tổng công suất</div>
                            <div className="result-value">{lampPowers.reduce((a, b) => a + b, 0).toFixed(2)}</div>
                        </div>
                        <div className="result-item">
                            <div className="result-label">Sai số trung bình</div>
                            <div className="result-value">{(Math.sqrt(objectiveValue / numSegments)).toFixed(3)}</div>
                        </div>
                        <div className="result-item">
                            <div className="result-label">Tỷ lệ tối ưu</div>
                            <div className="result-value" style={{ color: optimalSegments === numSegments ? '#00d9a5' : '#ffc107' }}>
                                {Math.round(optimalSegments / numSegments * 100)}%
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
