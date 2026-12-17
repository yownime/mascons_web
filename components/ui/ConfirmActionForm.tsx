'use client';

import React, { useState, useTransition } from 'react';
import ConfirmModal, { ConfirmModalVariant } from './ConfirmModal';

interface ConfirmActionButtonProps {
  action: () => Promise<void>;
  modalTitle: string;
  modalDescription: React.ReactNode;
  confirmText?: string;
  cancelText?: string;
  variant?: ConfirmModalVariant;
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}

export default function ConfirmActionButton({
  action,
  modalTitle,
  modalDescription,
  confirmText = 'Ya, Lanjutkan',
  cancelText = 'Batal',
  variant = 'danger',
  className = '',
  style,
  children,
}: ConfirmActionButtonProps) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleConfirm() {
    startTransition(async () => {
      await action();
      setOpen(false);
    });
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`${className} cursor-pointer`}
        style={style}
      >
        {children}
      </button>

      <ConfirmModal
        open={open}
        title={modalTitle}
        description={modalDescription}
        confirmText={confirmText}
        cancelText={cancelText}
        variant={variant}
        loading={isPending}
        onConfirm={handleConfirm}
        onCancel={() => setOpen(false)}
      />
    </>
  );
}
