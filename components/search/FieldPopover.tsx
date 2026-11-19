"use client";

import React, { useState, useEffect } from "react";
import * as Popover from "@radix-ui/react-popover";
import * as Dialog from "@radix-ui/react-dialog";

export interface FieldPopoverProps {
  trigger: React.ReactNode;
  children: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  title?: string;
  subtitle?: string;
  contentClassName?: string;
  align?: "start" | "center" | "end";
}

function useIsDesktop(): boolean {
  const [isDesktop, setIsDesktop] = useState(true);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 768px)");
    setIsDesktop(media.matches);

    const listener = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    media.addEventListener("change", listener);
    return () => media.removeEventListener("change", listener);
  }, []);

  return isDesktop;
}

export default function FieldPopover({
  trigger,
  children,
  open: controlledOpen,
  onOpenChange: setControlledOpen,
  title,
  subtitle,
  contentClassName = "",
  align = "start",
}: FieldPopoverProps) {
  const isDesktop = useIsDesktop();
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);

  const open = controlledOpen !== undefined ? controlledOpen : uncontrolledOpen;
  const setOpen = setControlledOpen || setUncontrolledOpen;

  if (isDesktop) {
    return (
      <Popover.Root open={open} onOpenChange={setOpen}>
        <Popover.Trigger asChild>{trigger}</Popover.Trigger>
        <Popover.Portal>
          <Popover.Content
            align={align}
            sideOffset={8}
            className={`z-50 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xl outline-none animate-in fade-in-0 zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 ${contentClassName}`}
          >
            {title && (
              <div className="mb-3 border-b border-slate-100 pb-2">
                <h3 className="text-sm font-bold text-slate-900">{title}</h3>
                {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
              </div>
            )}
            {children}
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>
    );
  }

  // Mobile Bottom Sheet via Radix Dialog
  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>{trigger}</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs animate-in fade-in-0" />
        <Dialog.Content className="fixed inset-x-0 bottom-0 z-50 max-h-[85vh] overflow-y-auto rounded-t-3xl border-t border-slate-200 bg-white p-5 shadow-2xl outline-none animate-in slide-in-from-bottom">
          <div className="mx-auto mb-4 h-1 w-12 rounded-full bg-slate-300" />
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
            <div>
              <Dialog.Title className="text-base font-bold text-slate-900">
                {title || "Select Option"}
              </Dialog.Title>
              {subtitle && (
                <Dialog.Description className="text-xs text-slate-500">
                  {subtitle}
                </Dialog.Description>
              )}
            </div>
            <Dialog.Close asChild>
              <button
                type="button"
                className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200"
              >
                Done
              </button>
            </Dialog.Close>
          </div>
          <div className="pb-4">{children}</div>
          <div className="pt-2">
            <Dialog.Close asChild>
              <button
                type="button"
                className="w-full rounded-xl bg-blue-600 py-3 text-sm font-bold text-white shadow-md hover:bg-blue-700 cursor-pointer"
              >
                Apply & Done
              </button>
            </Dialog.Close>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
