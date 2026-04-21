// Reusable Avatar component
// Shows profile photo if available, otherwise shows first letter of name
// Usage: <Avatar name="Nethmi" photo={user.profilePhoto} size={36} radius={10} />

export default function Avatar({ name, photo, size = 36, radius = 10, style = {} }) {
  const fontSize = size * 0.38;

  if (photo) {
    return (
      <div style={{
        width: size, height: size, borderRadius: radius,
        overflow: 'hidden', flexShrink: 0, ...style,
      }}>
        <img
          src={photo}
          alt={name || 'User'}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          onError={e => {
            // If image fails to load, hide it and show fallback
            e.target.style.display = 'none';
            e.target.parentNode.style.background = 'linear-gradient(135deg,#7C3AED,#EC4899)';
            e.target.parentNode.innerHTML = `<span style="font-size:${fontSize}px;font-weight:700;color:#fff;display:flex;align-items:center;justify-content:center;width:100%;height:100%">${(name || '?').charAt(0).toUpperCase()}</span>`;
          }}
        />
      </div>
    );
  }

  return (
    <div style={{
      width: size, height: size, borderRadius: radius,
      background: 'linear-gradient(135deg,#7C3AED,#EC4899)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize, fontWeight: 700, color: '#fff', flexShrink: 0, ...style,
    }}>
      {(name || '?').charAt(0).toUpperCase()}
    </div>
  );
}
