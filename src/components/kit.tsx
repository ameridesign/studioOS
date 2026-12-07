// Shared monochrome UI pieces, matching NewProjectModal and the page styles.
import { useEffect, useState, type ReactNode, type CSSProperties } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Check } from "lucide-react";

export const FONT =
  'ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Segoe UI", Roboto, Helvetica, Arial, sans-serif';

export function Modal({ open, title, onClose, children, footer, width = 420 }: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
  width?: number;
}) {
  useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", h);
    return () => document.removeEventListener("keydown", h);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onClose}
            style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.18)", backdropFilter: "blur(2px)", WebkitBackdropFilter: "blur(2px)", zIndex: 60 }}
          />
          <div style={{ position: "fixed", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", zIndex: 61, pointerEvents: "none" }}>
            <motion.div
              role="dialog"
              aria-label={title}
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ type: "spring", damping: 30, stiffness: 380 }}
              style={{
                pointerEvents: "auto",
                width: "calc(100vw - 32px)", maxWidth: width,
                background: "white", borderRadius: 20, border: "1px solid #E8E8E6",
                boxShadow: "0 24px 64px rgba(0,0,0,0.12), 0 4px 16px rgba(0,0,0,0.06)",
                fontFamily: FONT, display: "flex", flexDirection: "column",
                maxHeight: "min(640px, 90vh)",
              }}
            >
              <div style={{ padding: "18px 20px 14px", borderBottom: "1px solid #F0F0EE", display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0 }}>
                <h2 style={{ fontSize: 15, fontWeight: 500, color: "#1A1A1A", margin: 0, letterSpacing: "-0.01em" }}>{title}</h2>
                <button onClick={onClose} aria-label="Close" style={{ width: 26, height: 26, borderRadius: 7, border: "1px solid #E8E8E6", background: "white", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: "#8A8A8A" }}>
                  <X size={13} />
                </button>
              </div>
              <div style={{ padding: "16px 20px 4px", overflowY: "auto", flex: 1 }}>{children}</div>
              {footer && (
                <div style={{ padding: "12px 20px 18px", borderTop: "1px solid #F0F0EE", display: "flex", gap: 8, flexShrink: 0 }}>{footer}</div>
              )}
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}

const labelStyle: CSSProperties = {
  display: "block", fontSize: 11, fontWeight: 500, color: "#7A7A7A",
  marginBottom: 5, textTransform: "uppercase", letterSpacing: "0.04em",
};

const controlStyle: CSSProperties = {
  width: "100%", height: 38, padding: "0 11px",
  border: "1px solid #E8E8E6", borderRadius: 9,
  fontSize: 13, color: "#1A1A1A", background: "white",
  outline: "none", boxSizing: "border-box", fontFamily: FONT,
};

export function Field({ label, children, style }: { label: string; children: ReactNode; style?: CSSProperties }) {
  return (
    <label style={{ display: "block", marginBottom: 16, ...style }}>
      <span style={labelStyle}>{label}</span>
      {children}
    </label>
  );
}

export function TextInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      style={{ ...controlStyle, ...props.style }}
      onFocus={(e) => { e.currentTarget.style.borderColor = "#C0C0BE"; props.onFocus?.(e); }}
      onBlur={(e) => { e.currentTarget.style.borderColor = "#E8E8E6"; props.onBlur?.(e); }}
    />
  );
}

export function TextArea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      style={{ ...controlStyle, height: 80, padding: "9px 11px", resize: "vertical", lineHeight: 1.5, ...props.style }}
      onFocus={(e) => { e.currentTarget.style.borderColor = "#C0C0BE"; }}
      onBlur={(e) => { e.currentTarget.style.borderColor = "#E8E8E6"; }}
    />
  );
}

export function Select<T extends string>({ value, options, onChange }: { value: T; options: readonly T[]; onChange: (v: T) => void }) {
  return (
    <select value={value} onChange={(e) => onChange(e.target.value as T)} style={{ ...controlStyle, cursor: "pointer" }}>
      {options.map((o) => <option key={o} value={o}>{o}</option>)}
    </select>
  );
}

export function Grid2({ children }: { children: ReactNode }) {
  return <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 12px" }}>{children}</div>;
}

export function PrimaryButton({ children, onClick, disabled, flex = 2 }: { children: ReactNode; onClick?: () => void; disabled?: boolean; flex?: number }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        flex, height: 36, borderRadius: 9, border: "none",
        background: disabled ? "#E8E8E6" : "#1A1A1A",
        fontSize: 13, fontWeight: 500, color: disabled ? "#A0A0A0" : "white",
        cursor: disabled ? "not-allowed" : "pointer", fontFamily: FONT, transition: "background 0.15s",
        display: "flex", alignItems: "center", justifyContent: "center", gap: 6, padding: "0 14px",
      }}
    >
      {children}
    </button>
  );
}

export function SecondaryButton({ children, onClick, flex = 1 }: { children: ReactNode; onClick?: () => void; flex?: number }) {
  return (
    <button
      onClick={onClick}
      style={{
        flex, height: 36, borderRadius: 9, border: "1px solid #E8E8E6", background: "white",
        fontSize: 13, fontWeight: 500, color: "#6A6A6A", cursor: "pointer", fontFamily: FONT,
        display: "flex", alignItems: "center", justifyContent: "center", gap: 6, padding: "0 14px",
      }}
    >
      {children}
    </button>
  );
}

// ── Toast ────────────────────────────────────────────────────────────────────

let pushToast: ((m: string) => void) | null = null;

export function toast(message: string) {
  pushToast?.(message);
}

export function ToastHost() {
  const [msg, setMsg] = useState<string | null>(null);
  useEffect(() => {
    let t: ReturnType<typeof setTimeout>;
    pushToast = (m) => {
      setMsg(m);
      clearTimeout(t);
      t = setTimeout(() => setMsg(null), 2400);
    };
    return () => { pushToast = null; clearTimeout(t); };
  }, []);
  return (
    <AnimatePresence>
      {msg && (
        <motion.div
          initial={{ opacity: 0, y: 10, x: "-50%" }}
          animate={{ opacity: 1, y: 0, x: "-50%" }}
          exit={{ opacity: 0, y: 10, x: "-50%" }}
          transition={{ duration: 0.18 }}
          style={{
            position: "fixed", bottom: 24, left: "50%", zIndex: 80,
            background: "#1A1A1A", color: "white", fontFamily: FONT,
            fontSize: 13, fontWeight: 500, padding: "10px 14px", borderRadius: 12,
            display: "flex", alignItems: "center", gap: 8,
            boxShadow: "0 12px 32px rgba(0,0,0,0.18)",
          }}
        >
          <Check size={14} /> {msg}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// Small dropdown menu used by filter buttons.
export function Popover({ open, onClose, children, align = "right" }: { open: boolean; onClose: () => void; children: ReactNode; align?: "left" | "right" }) {
  useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", h);
    return () => document.removeEventListener("keydown", h);
  }, [open, onClose]);
  return (
    <AnimatePresence>
      {open && (
        <>
          <div onClick={onClose} style={{ position: "fixed", inset: 0, zIndex: 40 }} />
          <motion.div
            initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.14 }}
            style={{
              position: "absolute", top: "calc(100% + 6px)", [align]: 0, zIndex: 41,
              minWidth: 200, background: "white", border: "1px solid #E8E8E6", borderRadius: 14,
              boxShadow: "0 12px 32px rgba(0,0,0,0.08)", padding: 6, fontFamily: FONT,
            }}
          >
            {children}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

export function MenuCheck({ label, checked, onClick }: { label: string; checked: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      style={{
        width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10,
        padding: "8px 10px", borderRadius: 9, border: "none", background: "transparent",
        fontSize: 13, color: "#1A1A1A", cursor: "pointer", fontFamily: FONT, textAlign: "left",
      }}
      onMouseEnter={(e) => { e.currentTarget.style.background = "#F6F6F4"; }}
      onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
    >
      {label}
      <span style={{
        width: 16, height: 16, borderRadius: 5, border: checked ? "none" : "1px solid #D0D0CE",
        background: checked ? "#1A1A1A" : "white", display: "flex", alignItems: "center", justifyContent: "center",
      }}>
        {checked && <Check size={11} color="white" strokeWidth={3} />}
      </span>
    </button>
  );
}
