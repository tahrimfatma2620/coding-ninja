export default function Card({ children, className = '', style = {}, onClick }) {
  return (
    <div 
      className={`glass-card ${className}`} 
      style={{ padding: '1.5rem', ...style }}
      onClick={onClick}
    >
      {children}
    </div>
  );
}
