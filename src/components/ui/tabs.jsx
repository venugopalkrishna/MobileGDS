import * as React from 'react';
import * as TabsPrimitive from '@radix-ui/react-tabs';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

const TabsMotionContext = React.createContext({
  activeValue: undefined,
  layoutId: 'tabs-indicator',
});

const Tabs = React.forwardRef(
  ({ value, defaultValue, onValueChange, children, ...props }, ref) => {
    const [internalValue, setInternalValue] = React.useState(defaultValue);
    const activeValue = value !== undefined ? value : internalValue;
    const layoutId = React.useId();

    const handleValueChange = (nextVal) => {
      if (value === undefined) {
        setInternalValue(nextVal);
      }
      onValueChange?.(nextVal);
    };

    return (
      <TabsMotionContext.Provider value={{ activeValue, layoutId: `tab-pill-${layoutId}` }}>
        <TabsPrimitive.Root
          ref={ref}
          value={value}
          defaultValue={defaultValue}
          onValueChange={handleValueChange}
          {...props}
        >
          {children}
        </TabsPrimitive.Root>
      </TabsMotionContext.Provider>
    );
  }
);
Tabs.displayName = TabsPrimitive.Root.displayName;

const TabsList = React.forwardRef(({ className, ...props }, ref) => (
  <TabsPrimitive.List
    ref={ref}
    className={cn(
      'relative inline-flex flex-wrap items-center gap-1 rounded-2xl bg-slate-100/80 p-1.5 text-slate-600 border border-slate-200/70',
      className
    )}
    {...props}
  />
));
TabsList.displayName = TabsPrimitive.List.displayName;

const TabsTrigger = React.forwardRef(({ className, value, children, ...props }, ref) => {
  const { activeValue, layoutId } = React.useContext(TabsMotionContext);
  const isActive = activeValue !== undefined && String(activeValue) === String(value);

  return (
    <TabsPrimitive.Trigger
      ref={ref}
      value={value}
      className={cn(
        'relative inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-bold ring-offset-background transition-colors duration-200 ease-in-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50',
        isActive ? 'text-white' : 'text-slate-600 hover:text-brand-700 hover:bg-white/70',
        className
      )}
      {...props}
    >
      {isActive && (
        <motion.span
          layoutId={layoutId}
          transition={{
            type: 'spring',
            stiffness: 420,
            damping: 32,
            mass: 0.85,
          }}
          className="absolute inset-0 rounded-xl gradient-primary shadow-sm"
          aria-hidden="true"
        />
      )}
      <span className="relative z-10 inline-flex items-center gap-1.5">{children}</span>
    </TabsPrimitive.Trigger>
  );
});
TabsTrigger.displayName = TabsPrimitive.Trigger.displayName;

const TabsContent = React.forwardRef(({ className, children, ...props }, ref) => (
  <TabsPrimitive.Content
    ref={ref}
    className={cn(
      'mt-4 ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
      className
    )}
    {...props}
  >
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  </TabsPrimitive.Content>
));
TabsContent.displayName = TabsPrimitive.Content.displayName;

export { Tabs, TabsList, TabsTrigger, TabsContent };
