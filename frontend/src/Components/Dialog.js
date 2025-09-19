import React, { useEffect, useRef } from "react";
import ReactDOM from "react-dom";
import "../Styles/Dialog.css";

function Dialog({ isOpen, onClose, title, children, expanded = false }) {
  const dialogRef = useRef();

  // Esc key on click to close dialog
  useEffect(() => {
    if (!isOpen) return;
    function handleKeyDown(e) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  // keyboard click trapped within dialog
  // ie key click does not affect outside the dialog
  useEffect(() => {
    if (!isOpen) return;
    const focusableEls = dialogRef.current.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    if (focusableEls.length) focusableEls[0].focus();
  }, [isOpen]);

  if (!isOpen) return null;

  return ReactDOM.createPortal(
    <div
      className="dialog-overlay"
      aria-modal="true"
      role="dialog"
      tabIndex={-1}
    >
      <div
        className={`dialog-content${expanded ? " dialog-expanded" : ""}`}
        ref={dialogRef}
        aria-labelledby="dialog-title"
      >
        <button
          className="dialog-close"
          aria-label="Close dialog"
          onClick={onClose}
        >
          &times;
        </button>
        <h2 id="dialog-title">{title}</h2>
        <div className="dialog-body">{children}</div>
      </div>
    </div>,
    document.body
  );
}

export default Dialog;
