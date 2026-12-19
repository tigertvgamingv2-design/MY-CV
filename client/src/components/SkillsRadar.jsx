import { useEffect, useRef } from 'react';

export default function SkillsRadar() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const maxRadius = 100;
    const levels = 5;

    const skills = [
      { label: 'Java', level: 9 },
      { label: 'Node.js', level: 8 },
      { label: 'React', level: 8 },
      { label: 'Leadership', level: 8 },
      { label: 'Networking', level: 7 },
      { label: 'Problem Solving', level: 9 },
    ];

    // Clear canvas
    ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw concentric circles
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = 1;
    for (let i = 1; i <= levels; i++) {
      ctx.beginPath();
      ctx.arc(centerX, centerY, (maxRadius / levels) * i, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Draw skill lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    for (let i = 0; i < skills.length; i++) {
      const angle = (i / skills.length) * Math.PI * 2 - Math.PI / 2;
      const x = centerX + Math.cos(angle) * maxRadius;
      const y = centerY + Math.sin(angle) * maxRadius;
      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.lineTo(x, y);
      ctx.stroke();
    }

    // Draw skill data
    ctx.fillStyle = 'rgba(124, 109, 252, 0.3)';
    ctx.beginPath();
    for (let i = 0; i < skills.length; i++) {
      const angle = (i / skills.length) * Math.PI * 2 - Math.PI / 2;
      const radius = (skills[i].level / 10) * maxRadius;
      const x = centerX + Math.cos(angle) * radius;
      const y = centerY + Math.sin(angle) * radius;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();

    // Draw outline
    ctx.strokeStyle = '#7c6dfc';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Draw skill points
    ctx.fillStyle = '#7c6dfc';
    for (let i = 0; i < skills.length; i++) {
      const angle = (i / skills.length) * Math.PI * 2 - Math.PI / 2;
      const radius = (skills[i].level / 10) * maxRadius;
      const x = centerX + Math.cos(angle) * radius;
      const y = centerY + Math.sin(angle) * radius;
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Draw labels
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.font = '12px Inter, sans-serif';
    ctx.textAlign = 'center';
    for (let i = 0; i < skills.length; i++) {
      const angle = (i / skills.length) * Math.PI * 2 - Math.PI / 2;
      const x = centerX + Math.cos(angle) * (maxRadius + 25);
      const y = centerY + Math.sin(angle) * (maxRadius + 25);
      ctx.fillText(skills[i].label, x, y);
    }
  }, []);

  return (
    <div className="skills-radar">
      <h3>Skills Proficiency</h3>
      <canvas
        ref={canvasRef}
        width={300}
        height={300}
        style={{ maxWidth: '100%', height: 'auto' }}
      />
    </div>
  );
}
