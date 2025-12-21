// Simple toast notification utility
class Toast {
  constructor() {
    this.container = null;
    this.init();
  }

  init() {
    // Ensure only one toast container exists
    this.container = document.getElementById('toast-container');
    if (!this.container) {
      this.container = document.createElement('div');
      this.container.id = 'toast-container';
      this.container.className = 'position-fixed top-0 end-0 p-3';
      this.container.style.zIndex = '9999';
      document.body.appendChild(this.container);
    }
  }

  show(message, type = 'info', duration = 3000) {
    const isMobile = window.innerWidth < 768;
    if (isMobile && type === 'success' && message.toLowerCase().includes('added to cart')) {
      return;
    }
    
    const toastId = 'toast-' + Date.now();
    const toast = document.createElement('div');
    toast.id = toastId;
    toast.className = `toast show align-items-center text-white bg-${this.getBootstrapClass(type)} border-0`;
    toast.setAttribute('role', 'alert');
    toast.setAttribute('aria-live', 'assertive');
    toast.setAttribute('aria-atomic', 'true');

    const toastBody = document.createElement('div');
    toastBody.className = 'd-flex';
    
    const bodyContent = document.createElement('div');
    bodyContent.className = 'toast-body';
    
    const icon = document.createElement('i');
    icon.className = `fas ${this.getIcon(type)} me-2`;
    
    const messageText = document.createTextNode(message);
    
    bodyContent.appendChild(icon);
    bodyContent.appendChild(messageText);
    
    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'btn-close btn-close-white me-2 m-auto';
    closeBtn.setAttribute('data-bs-dismiss', 'toast');
    closeBtn.setAttribute('aria-label', 'Close');
    
    toastBody.appendChild(bodyContent);
    toastBody.appendChild(closeBtn);
    toast.appendChild(toastBody);

    this.container.appendChild(toast);

    // Auto remove after duration
    setTimeout(() => {
      if (document.getElementById(toastId)) {
        toast.classList.remove('show');
        setTimeout(() => {
          if (toast.parentNode) {
            toast.parentNode.removeChild(toast);
          }
        }, 300);
      }
    }, duration);

    // Add click to close functionality
    closeBtn.addEventListener('click', () => {
      toast.classList.remove('show');
      setTimeout(() => {
        if (toast.parentNode) {
          toast.parentNode.removeChild(toast);
        }
      }, 300);
    });
  }

  getBootstrapClass(type) {
    switch (type) {
      case 'success': return 'success';
      case 'error': return 'danger';
      case 'warning': return 'warning';
      case 'info': return 'info';
      default: return 'primary';
    }
  }

  getIcon(type) {
    switch (type) {
      case 'success': return 'fa-check-circle';
      case 'error': return 'fa-exclamation-circle';
      case 'warning': return 'fa-exclamation-triangle';
      case 'info': return 'fa-info-circle';
      default: return 'fa-bell';
    }
  }

  success(message, duration) {
    this.show(message, 'success', duration);
  }

  error(message, duration) {
    this.show(message, 'error', duration);
  }

  warning(message, duration) {
    this.show(message, 'warning', duration);
  }

  info(message, duration) {
    this.show(message, 'info', duration);
  }
}

// Create singleton instance
const toast = new Toast();

export { toast };
export default toast;