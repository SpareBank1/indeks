import { cn } from '../../../../cn';
import { forwardRef } from 'react';
import type { FormHTMLAttributes, ReactNode } from 'react';

export type FormProps = {
    children?: ReactNode;
    className?: string;
} & Omit<FormHTMLAttributes<HTMLFormElement>, 'className' | 'children'>;

export const Form = forwardRef<HTMLFormElement, FormProps>(function Form({ children, className, ...restProps }, ref) {
    return (
        <form ref={ref} className={cn('ix-form', className)} {...restProps}>
            {children}
        </form>
    );
});
