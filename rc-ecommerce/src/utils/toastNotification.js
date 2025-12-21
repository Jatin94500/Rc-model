import toast from 'react-hot-toast';

const isMobile = () => window.innerWidth < 768;

export const showSuccess = (message) => {
  if (isMobile() && message.toLowerCase().includes('added to cart')) {
    return;
  }
  toast.success(message, {
    duration: 3000,
    position: 'top-center',
    style: {
      background: '#10b981',
      color: '#fff',
      fontWeight: '600'
    },
    icon: '✅'
  });
};

export const showError = (message) => {
  toast.error(message, {
    duration: 4000,
    position: 'top-center',
    style: {
      background: '#ef4444',
      color: '#fff',
      fontWeight: '600'
    }
  });
};

export const showLoading = (message) => {
  return toast.loading(message, {
    position: 'top-center'
  });
};

export const showPromise = (promise, messages) => {
  return toast.promise(promise, {
    loading: messages.loading,
    success: messages.success,
    error: messages.error
  }, {
    position: 'top-center'
  });
};

export default { showSuccess, showError, showLoading, showPromise };
