import toast from 'react-hot-toast';

/**
 * Toast notification utilities
 * Centralized toast functions with consistent styling
 */

export const showSuccess = (message: string, duration = 3000) => {
  toast.success(message, { duration });
};

export const showError = (message: string, duration = 4000) => {
  toast.error(message, { duration });
};

export const showWarning = (message: string, duration = 4000) => {
  toast(message, {
    icon: '⚠️',
    duration,
    style: {
      background: '#FEF3C7',
      color: '#92400E',
      border: '1px solid #FCD34D',
    },
  });
};

export const showInfo = (message: string, duration = 3000) => {
  toast(message, {
    icon: 'ℹ️',
    duration,
    style: {
      background: '#DBEAFE',
      color: '#1E40AF',
      border: '1px solid #93C5FD',
    },
  });
};

export const showLoading = (message: string) => {
  return toast.loading(message);
};

export const dismissToast = (toastId: string) => {
  toast.dismiss(toastId);
};

export const dismissAllToasts = () => {
  toast.dismiss();
};
