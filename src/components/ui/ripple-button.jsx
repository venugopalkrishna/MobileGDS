import * as React from 'react';
import { cn } from '@/lib/utils';
import { buttonVariants } from '@/components/ui/button';

const RippleButton = React.forwardRef(
  (
    {
      className,
      children,
      variant = 'default',
      size = 'default',
      rippleColor,
      duration = 600,
      type = 'button',
      onClick,
      ...props
    },
    ref
  ) => {
    const [ripples, setRipples] = React.useState([]);
    const timersRef = React.useRef([]);

    React.useEffect(() => {
      return () => {
        timersRef.current.forEach((id) => clearTimeout(id));
      };
    }, []);

    const defaultRipple =
      variant === 'outline' || variant === 'secondary' || variant === 'ghost' || variant === 'link'
        ? 'rgba(var(--brand-rgb, 101, 163, 13), 0.28)'
        : 'rgba(255, 255, 255, 0.45)';

    const activeRippleColor = rippleColor || defaultRipple;

    const createRipple = (event) => {
      const button = event.currentTarget;
      const rect = button.getBoundingClientRect();
      const sizePx = Math.max(rect.width, rect.height);

      // Center ripple for keyboard activation (Enter / Space)
      const isKeyboard = event.clientX === 0 && event.clientY === 0;
      const x = isKeyboard ? rect.width / 2 - sizePx / 2 : event.clientX - rect.left - sizePx / 2;
      const y = isKeyboard ? rect.height / 2 - sizePx / 2 : event.clientY - rect.top - sizePx / 2;

      const key = Date.now() + Math.random();
      setRipples((prev) => [...prev, { x, y, size: sizePx, key }]);

      const timer = setTimeout(() => {
        setRipples((prev) => prev.filter((r) => r.key !== key));
      }, duration);
      timersRef.current.push(timer);
    };

    const handleClick = (event) => {
      createRipple(event);
      onClick?.(event);
    };

    return (
      <button
        ref={ref}
        type={type}
        onClick={handleClick}
        className={cn(
          buttonVariants({ variant, size }),
          'relative overflow-hidden cursor-pointer',
          className
        )}
        {...props}
      >
        <span className="relative z-10 inline-flex items-center justify-center gap-2">
          {children}
        </span>
        <span className="pointer-events-none absolute inset-0" aria-hidden="true">
          {ripples.map((ripple) => (
            <span
              key={ripple.key}
              className="animate-rippling absolute rounded-full opacity-40"
              style={{
                width: `${ripple.size}px`,
                height: `${ripple.size}px`,
                top: `${ripple.y}px`,
                left: `${ripple.x}px`,
                backgroundColor: activeRippleColor,
                transform: 'scale(0)',
                animationDuration: `${duration}ms`,
              }}
            />
          ))}
        </span>
      </button>
    );
  }
);
RippleButton.displayName = 'RippleButton';

export { RippleButton };
