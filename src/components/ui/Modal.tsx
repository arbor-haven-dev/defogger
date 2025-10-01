import React, { useEffect } from 'react';
import { cn } from '@/lib/utils';
import { X } from 'lucide-react';

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
  className?: string;
}

export function Modal({ isOpen, onClose, children, className }: ModalProps) {
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        className={cn(
          'bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-hidden',
          className
        )}
        onClick={(e) => e.stopPropagation()}
      >
        {children}
      </div>
    </div>
  );
}

export interface ModalHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export function ModalHeader({ className, children, ...props }: ModalHeaderProps) {
  return (
    <div
      className={cn(
        'px-6 py-6 border-b border-gray-200 flex justify-between items-center',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export interface ModalTitleProps extends React.HTMLAttributes<HTMLHeadingElement> {
  children: React.ReactNode;
}

export function ModalTitle({ className, children, ...props }: ModalTitleProps) {
  return (
    <h2
      className={cn(
        'text-xl font-semibold text-gray-900',
        className
      )}
      {...props}
    >
      {children}
    </h2>
  );
}

export interface ModalBodyProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export function ModalBody({ className, children, ...props }: ModalBodyProps) {
  return (
    <div
      className={cn(
        'px-6 py-6 overflow-y-auto max-h-[calc(90vh-140px)]',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export interface ModalFooterProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export function ModalFooter({ className, children, ...props }: ModalFooterProps) {
  return (
    <div
      className={cn(
        'px-6 py-6 border-t border-gray-200 flex justify-end gap-3',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export interface CloseButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  onClose: () => void;
}

export function CloseButton({ onClose, className, ...props }: CloseButtonProps) {
  return (
    <button
      onClick={onClose}
      className={cn(
        'p-2 hover:bg-gray-100 rounded-md transition-colors duration-150',
        className
      )}
      aria-label="Close modal"
      {...props}
    >
      <X className="w-5 h-5" />
    </button>
  );
}
