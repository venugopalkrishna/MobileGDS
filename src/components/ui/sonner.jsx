import { Toaster as Sonner, toast } from 'sonner';

const Toaster = ({ ...props }) => {
  return (
    <Sonner
      theme="light"
      className="toaster group"
      toastOptions={{
        classNames: {
          toast:
            'group toast bg-white text-slate-800 border border-slate-200 shadow-lg rounded-2xl font-sans',
          description: 'text-slate-500 text-xs',
          actionButton: 'gradient-primary text-white font-semibold',
          cancelButton: 'bg-slate-100 text-slate-600',
        },
      }}
      {...props}
    />
  );
};

export { Toaster, toast };
