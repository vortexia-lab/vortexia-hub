import React from 'react';
import { useAppContext } from '../context/AppContext';

const Toast: React.FC<{ message: string; type: 'success' | 'error' | 'info' }> = ({ message, type }) => {
  const baseClasses = "flex items-center w-full max-w-xs p-4 mb-4 text-gray-500 bg-white rounded-lg shadow dark:text-gray-400 dark:bg-gray-800";
  let iconClasses = "";
  // FIX: Explicitly use React.JSX.Element to avoid namespace error.
  let iconSvg: React.JSX.Element;

  switch (type) {
    case 'success':
      iconClasses = "bg-green-100 dark:bg-green-800 text-green-500 dark:text-green-200";
      iconSvg = <svg className="w-5 h-5" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 20 20"><path d="M10 .5a9.5 9.5 0 1 0 9.5 9.5A9.51 9.51 0 0 0 10 .5Zm3.707 8.207-4 4a1 1 0 0 1-1.414 0l-2-2a1 1 0 0 1 1.414-1.414L9 10.586l3.293-3.293a1 1 0 0 1 1.414 1.414Z"/></svg>;
      break;
    case 'error':
      iconClasses = "bg-red-100 dark:bg-red-800 text-red-500 dark:text-red-200";
      iconSvg = <svg className="w-5 h-5" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 20 20"><path d="M10 .5a9.5 9.5 0 1 0 9.5 9.5A9.51 9.51 0 0 0 10 .5Zm3.707 11.793a1 1 0 1 1-1.414 1.414L10 11.414l-2.293 2.293a1 1 0 0 1-1.414-1.414L8.586 10 6.293 7.707a1 1 0 0 1 1.414-1.414L10 8.586l2.293-2.293a1 1 0 0 1 1.414 1.414L11.414 10l2.293 2.293Z"/></svg>;
      break;
    default:
      iconClasses = "bg-blue-100 dark:bg-blue-800 text-blue-500 dark:text-blue-200";
      iconSvg = <svg className="w-5 h-5" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 20 20"><path d="M10 .5a9.5 9.5 0 1 0 9.5 9.5A9.51 9.51 0 0 0 10 .5ZM9.5 4a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3ZM12 15H8a1 1 0 0 1 0-2h1v-3H8a1 1 0 0 1 0-2h2a1 1 0 0 1 1 1v4h1a1 1 0 0 1 0 2Z"/></svg>;
      break;
  }

  return (
    <div className={baseClasses} role="alert">
      <div className={`inline-flex items-center justify-center flex-shrink-0 w-8 h-8 ${iconClasses} rounded-lg`}>
        {iconSvg}
        <span className="sr-only">{type} icon</span>
      </div>
      <div className="ms-3 text-sm font-normal">{message}</div>
    </div>
  );
};

const ToastContainer = () => {
    const { toasts } = useAppContext();

    return (
        <div className="fixed top-5 right-5 z-50">
            {toasts.map(toast => (
                <Toast key={toast.id} message={toast.message} type={toast.type} />
            ))}
        </div>
    );
};

export default ToastContainer;