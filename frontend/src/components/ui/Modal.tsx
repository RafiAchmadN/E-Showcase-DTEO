'use client';

import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  className?: string;
}

export default function Modal({ open, onClose, title, children, className }: ModalProps) {
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  if (!open) return null;

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={(e) => { if (e.target === overlayRef.current) onClose(); }}
    >
      <div className={cn('relative w-full max-w-lg rounded-2xl bg-white shadow-xl', className)}>
        {title && (
          <div className="flex items-center justify-between border-b border-surface-border px-6 py-4">
            <h2 className="text-lg font-bold text-gray-900">{title}</h2>
            <button onClick={onClose} className="rounded-lg p-1 hover:bg-surface-hover">
              <X className="h-5 w-5 text-gray-400" />
            </button>
          </div>
        )}
        {!title && (
          <button onClick={onClose} className="absolute right-4 top-4 rounded-lg p-1 hover:bg-surface-hover">
            <X className="h-5 w-5 text-gray-400" />
          </button>
        )}
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}
