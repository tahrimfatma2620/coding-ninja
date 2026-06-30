export default function Badge({ children, type = 'info', className = '' }) {
  const getBadgeClass = () => {
    switch (type.toLowerCase()) {
      case 'success':
      case 'resolved':
        return 'badge-success';
      case 'warning':
      case 'in progress':
      case 'open':
        return 'badge-warning';
      case 'danger':
        return 'badge-danger';
      default:
        return 'badge-info';
    }
  };

  return (
    <span className={`badge ${getBadgeClass()} ${className}`}>
      {children}
    </span>
  );
}
