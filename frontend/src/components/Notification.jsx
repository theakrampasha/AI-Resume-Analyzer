import { CheckCircle, XCircle, X } from 'lucide-react';
import { useEffect } from 'react';

const Notification = ({ message, type = 'success', onClose }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 5000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const bgColor = type === 'success' ? 'rgba(16, 185, 129, 0.95)' : 'rgba(239, 68, 68, 0.95)';
  const icon = type === 'success' ? <CheckCircle size={20} /> : <XCircle size={20} />;

  return (
    <div style={{
      position: 'fixed',
      top: '30px',
      right: '30px',
      zIndex: 9999,
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      padding: '16px 24px',
      borderRadius: '16px',
      background: bgColor,
      color: 'white',
      boxShadow: '0 10px 30px rgba(0, 0, 0, 0.2)',
      animation: 'slideInRight 0.4s cubic-bezier(0.68, -0.55, 0.265, 1.55)',
      minWidth: '300px',
      backdropFilter: 'blur(10px)',
      border: '1px solid rgba(255, 255, 255, 0.1)'
    }}>
      <div style={{
        background: 'rgba(255, 255, 255, 0.2)',
        padding: '8px',
        borderRadius: '10px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        {icon}
      </div>
      <div style={{ flex: 1, fontWeight: '600', fontSize: '15px' }}>
        {message}
      </div>
      <button 
        onClick={onClose}
        style={{
          background: 'transparent',
          border: 'none',
          color: 'rgba(255, 255, 255, 0.6)',
          cursor: 'pointer',
          padding: '4px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transition: 'color 0.2s'
        }}
        onMouseOver={(e) => e.target.style.color = 'white'}
        onMouseOut={(e) => e.target.style.color = 'rgba(255, 255, 255, 0.6)'}
      >
        <X size={18} />
      </button>

      <style>
        {`
          @keyframes slideInRight {
            from {
              transform: translateX(100%);
              opacity: 0;
            }
            to {
              transform: translateX(0);
              opacity: 1;
            }
          }
        `}
      </style>
    </div>
  );
};

export default Notification;
