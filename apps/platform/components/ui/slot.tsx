import { forwardRef, Children, isValidElement, cloneElement, type ReactNode } from "react";

export interface SlotProps extends React.HTMLAttributes<HTMLElement> {
  children?: ReactNode;
}

export const Slot = forwardRef<HTMLElement, SlotProps>(({ children, ...props }, ref) => {
  if (!isValidElement(children)) {
    return null;
  }
  return cloneElement(children as React.ReactElement<any>, {
    ...props,
    ...(children as React.ReactElement<any>).props,
    ref,
    className: [
      props.className,
      (children as React.ReactElement<any>).props.className,
    ]
      .filter(Boolean)
      .join(" "),
  });
});
Slot.displayName = "Slot";
