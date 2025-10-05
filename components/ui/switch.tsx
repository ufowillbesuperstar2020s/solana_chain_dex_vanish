import { forwardRef } from 'react';
import { cn } from '@/utils';

interface SwitchProps {
    checked: boolean;
    onCheckedChange: (checked: boolean) => void;
    disabled?: boolean;
    size?: 'sm' | 'md' | 'lg';
    variant?: 'default' | 'cyan' | 'green';
    label?: string;
    className?: string;
}

const Switch = forwardRef<HTMLButtonElement, SwitchProps>(
    ({
        checked,
        onCheckedChange,
        disabled = false,
        size = 'md',
        variant = 'default',
        label,
        className,
        ...props
    }, ref) => {
        const sizeClasses = {
            sm: {
                track: 'h-[10px] w-5 p-[1px]',
                thumb: 'h-2 w-2'
            },
            md: {
                track: 'h-5 w-9 p-[2px]',
                thumb: 'h-4 w-4'
            },
            lg: {
                track: 'h-6 w-11 p-[2px]',
                thumb: 'h-5 w-5'
            }
        };

        const variantClasses = {
            default: {
                on: 'bg-blue-500',
                off: 'bg-black-100'
            },
            cyan: {
                on: 'bg-[#42FFFC]',
                off: 'bg-black-100'
            },
            green: {
                on: 'bg-[#3DFF74]',
                off: 'bg-black-100'
            }
        };

        const currentSize = sizeClasses[size];
        const currentVariant = variantClasses[variant];

        return (
            <button
                ref={ref}
                type="button"
                role="switch"
                aria-checked={checked}
                aria-label={label}
                disabled={disabled}
                className={cn(
                    'flex cursor-pointer items-center rounded-full transition-all duration-200 ease-in-out focus:outline-none disabled:cursor-not-allowed disabled:opacity-50',
                    currentSize.track,
                    checked ? `justify-end ${currentVariant.on}` : `justify-start ${currentVariant.off}`,
                    className
                )}
                onClick={() => !disabled && onCheckedChange(!checked)}
                {...props}
            >
                <div
                    className={cn(
                        'aspect-square rounded-full bg-white shadow-sm transition-all duration-200 ease-in-out',
                        currentSize.thumb
                    )}
                />
            </button>
        );
    }
);

Switch.displayName = 'Switch';

export { Switch };
export type { SwitchProps };
