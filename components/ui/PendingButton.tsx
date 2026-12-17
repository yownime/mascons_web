'use client';

import React from 'react';
import { useFormStatus } from 'react-dom';
import { Loader2 } from 'lucide-react';

interface PendingButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  pendingContent?: React.ReactNode;
}

export default function PendingButton({
  children,
  pendingContent,
  disabled,
  className = '',
  ...props
}: PendingButtonProps) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending || disabled}
      aria-busy={pending}
      className={`${className} disabled:opacity-70 disabled:cursor-wait`}
      {...props}
    >
      {pending ? (
        pendingContent ?? (
          <>
            <Loader2 size={16} className="animate-spin" />
            <span>Memproses...</span>
          </>
        )
      ) : (
        children
      )}
    </button>
  );
}
