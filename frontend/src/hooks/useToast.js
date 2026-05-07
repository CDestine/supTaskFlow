import useToastStore from '../store/toastStore';

const useToast = () => {
  const addToast = useToastStore((state) => state.addToast);

  return {
    success: (message) => addToast(message, 'success'),
    error: (message) => addToast(message, 'error')
  };
};

export default useToast;
