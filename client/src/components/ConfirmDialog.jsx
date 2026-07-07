import React from 'react';
import { HiExclamation } from 'react-icons/hi';

const ConfirmDialog = ({
  isOpen,
  title = "Confirm Action",
  message = "Are you sure you want to proceed?",
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  type = "default", // 'default' (blue), 'danger' (red), 'success' (green)
  onConfirm,
  onCancel,
}) => {
  if (!isOpen) return null;

  const getThemeClasses = () => {
    switch (type) {
      case 'danger':
        return {
          iconBg: 'bg-red-50 text-red-600',
          btnConfirm: 'bg-red-600 hover:bg-red-700 text-white',
        };
      case 'success':
        return {
          iconBg: 'bg-emerald-50 text-brand-success',
          btnConfirm: 'bg-brand-success hover:bg-emerald-600 text-white',
        };
      default:
        return {
          iconBg: 'bg-blue-50 text-brand-accent',
          btnConfirm: 'bg-brand-accent hover:bg-blue-700 text-white',
        };
    }
  };

  const theme = getThemeClasses();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-brand-dark/50 backdrop-blur-sm transition-opacity"
        onClick={onCancel}
      ></div>

      {/* Modal Box */}
      <div className="relative w-full max-w-md transform overflow-hidden rounded-2xl bg-white p-6 shadow-premium-hover border border-brand-gray-100 transition-all animate-fade-up">
        <div className="flex gap-4">
          <div className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl ${theme.iconBg}`}>
            <HiExclamation className="h-5 w-5" />
          </div>

          <div className="flex-grow">
            <h3 className="text-lg font-bold text-brand-gray-900 leading-6">
              {title}
            </h3>
            <p className="mt-2 text-sm text-brand-gray-500 leading-relaxed">
              {message}
            </p>
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-3 border-t border-brand-gray-100 pt-4">
          <button
            type="button"
            onClick={onCancel}
            className="btn-secondary text-sm px-4 py-2"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`font-semibold px-4 py-2 rounded-xl text-sm transition-all duration-200 transform hover:-translate-y-0.5 active:translate-y-0 shadow-sm ${theme.btnConfirm}`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmDialog;
