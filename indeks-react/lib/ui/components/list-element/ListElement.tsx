import { cn } from '../../../cn';
import type {
  ComponentPropsWithoutRef,
  ElementType,
  JSX,
  ReactNode,
} from "react";
import {
  type ComponentSize
} from "../../../types/types";

export type ListElementProps<As extends ElementType> = {
  as?: As;
  children?: ReactNode;
  className?: string;
  size?: ComponentSize;
} & Omit<ComponentPropsWithoutRef<'div'>, 'className' | 'children'>;

export function ListElement<As extends ElementType = "div">(
  props: ListElementProps<As>
): JSX.Element {
  const {
    as: Component = "div",
    size: _size,
    className,
    ...restProps
  } = {
    ...props,
  };


  return (
    <Component
      {...restProps}
      className={cn(
        "ix-list-element",
        className
      )}
    />
  );
}
