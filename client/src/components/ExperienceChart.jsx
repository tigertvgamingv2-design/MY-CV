import { useEffect, useRef } from 'react';

export default function ExperienceChart({ experience }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    
    // Calculate experience by company
    const companies = {};
    experience.forEach(exp => {
      if (!exp.minor) {
        companies[exp.company] = (companies[exp.company] || 0) + 1;
      }
    });

    const data = Object.entries(companies).map(([name, years]) => ({
      label: name.length > 15 ? name.substring(0, 12) + '...' : name,
      value: years,
      color: `hsl(${Math.random() * 360}, 70%, 60%)`
    }));

    const total = data.reduce((sum, d) => sum + d.value, 0);
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = 80;

    let currentAngle = -Math.PI / 2;

    data.forEach((item) => {
      const sliceAngle = (item.value / total) * Math.PI * 2;
      
      // Draw slice
      ctx.fillStyle = item.color;
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, currentAngle, currentAngle + sliceAngle);
      ctx.lineTo(centerX, centerY);
      ctx.closePath();
      ctx.fill();

      // Draw label
      const labelAngle = currentAngle + sliceAngle / 2;
      const labelX = centerX + Math.cos(labelAngle) * (radius * 0.65);
      const labelY = centerY + Math.sin(labelAngle) * (radius * 0.65);
      
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 11px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${item.value}y`, labelX, labelY);

      currentAngle += sliceAngle;
    });

    // Draw legend
    ctx.font = '12px Inter, sans-serif';
    ctx.textAlign = 'left';
    const legendX = centerX + radius + 30;
    let legendY = centerY - (data.length * 15) / 2;

    data.forEach((item, i) => {
      ctx.fillStyle = item.color;
      ctx.fillRect(legendX, legendY + i * 15, 12, 12);
      
      ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
      ctx.fillText(`${item.label}`, legendX + 18, legendY + i * 15 + 6);
    });
  }, [experience]);

  return (
    <div className="experience-chart">
      <h3>Experience Distribution</h3>
      <canvas
        ref={canvasRef}
        width={400}
        height={280}
        style={{ maxWidth: '100%', height: 'auto' }}
      />
    </div>
  );
}
