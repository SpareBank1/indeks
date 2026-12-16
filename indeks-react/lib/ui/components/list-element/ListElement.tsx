import { cn } from '../../../cn';
import { forwardRef } from "react";
import type {
  ComponentPropsWithoutRef,
  ElementType,
  ForwardedRef,
  JSX,
  ReactNode,
} from "react";
import {
  type ComponentSize
} from "../../../types/types";

export type ListElementProps<As extends ElementType> = {
  as?: As;
  ref?: React.Ref<HTMLElement>;
  children?: ReactNode;
  className?: string;
  size?: ComponentSize;
} & Omit<ComponentPropsWithoutRef<'div'>, 'className' | 'children'>;

interface ListElementComponent {
  <As extends ElementType = "div">(props: ListElementProps<As>): JSX.Element;
}

export const ListElement = forwardRef(function ListElement(
  props: ListElementProps<ElementType>,
  ref: ForwardedRef<HTMLElement>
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
      ref={ref}
      className={cn(
        "ix-list-element",
        className
      )}
    />
  );
}) as ListElementComponent;
