import type { ReactNode } from "react";
import { Icon } from "./Icon";

type ModalProps = {
  labelledBy: string;
  className: string;
  closeLabel: string;
  onClose: () => void;
  children: ReactNode;
};

export function Modal({
  labelledBy,
  className,
  closeLabel,
  onClose,
  children,
}: ModalProps) {
  return (
    <div className="modal-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <section
        className={`modal ${className}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
      >
        <button
          className="modal-close"
          onClick={onClose}
          aria-label={closeLabel}
        >
          <Icon name="close" />
        </button>
        {children}
      </section>
    </div>
  );
}
