'use client';

import { useId, useLayoutEffect, useRef } from 'react';
import type { ComponentProps, PointerEvent } from 'react';

type IconName = 'door' | 'mail' | 'location' | 'flip' | 'pen' | 'keyboard' | 'reset';

export function Icon({ name }: { name: IconName }) {
  return <i className={`icon icon-${name}`} aria-hidden="true" />;
}

export function PrimaryButton({ className, ...props }: ComponentProps<'button'>) {
  return <button className={`btn primary${className ? ' ' + className : ''}`} {...props} />;
}

export function SecondaryButton({ className, ...props }: ComponentProps<'button'>) {
  return <button type="button" className={`secondary${className ? ' ' + className : ''}`} {...props} />;
}

export function isOutside(element: Element, x: number, y: number) {
  const { left, right, top, bottom } = element.getBoundingClientRect();
  return x < left || x > right || y < top || y > bottom;
}

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const headingId = useId();
  const backdropPress = useRef<number | null>(null);

  function isBackdrop(event: PointerEvent<HTMLDialogElement>) {
    return event.target === event.currentTarget && isOutside(event.currentTarget, event.clientX, event.clientY);
  }

  useLayoutEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => { element?.close(); };
  }, []);

  return (
    <dialog
      ref={dialog}
      className="modal"
      aria-labelledby={headingId}
      onCancel={event => {
        event.preventDefault();
        onClose();
      }}
      onPointerDown={event => {
        backdropPress.current = event.button === 0 && isBackdrop(event) ? event.pointerId : null;
      }}
      onPointerUp={event => {
        const shouldClose = backdropPress.current === event.pointerId && isBackdrop(event);
        backdropPress.current = null;
        if (shouldClose) onClose();
      }}
      onPointerCancel={() => { backdropPress.current = null; }}
    >
      <div className="modal-header"><h3 id={headingId}>{title}</h3></div>
      {children}
    </dialog>
  );
}
