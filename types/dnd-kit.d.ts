 
declare module "@dnd-kit/core" {
  import * as React from "react";

  export interface UniqueIdentifier {
    toString(): string;
  }

  export interface DragEndEvent {
    active: {
      id: UniqueIdentifier;
    };
    over: {
      id: UniqueIdentifier;
    } | null;
  }

  export function closestCenter(
    ...args: any[]
  ): any;

  export interface DndContextProps {
    children?: React.ReactNode;
    collisionDetection?: any;
    onDragEnd?: (
      event: DragEndEvent
    ) => void;
  }

  export function DndContext(
    props: DndContextProps
  ): React.ReactElement | null;
}


declare module "@dnd-kit/sortable" {
  import * as React from "react";

  export function arrayMove<T>(
    array: T[],
    from: number,
    to: number
  ): T[];

  export function SortableContext(
    props: {
      items: any[];
      strategy?: any;
      children?: React.ReactNode;
    }
  ): React.ReactElement | null;

  export function useSortable(
    props: {
      id: any;
    }
  ): {
    attributes: Record<string, any>;
    listeners: Record<string, any>;
    setNodeRef: (node: HTMLElement | null) => void;
    transform: any;
    transition: string | undefined;
    isDragging: boolean;
  };

  export const rectSortingStrategy: any;
}


declare module "@dnd-kit/utilities" {
  export const CSS: {
    Transform: {
      toString(
        transform: any
      ): string | undefined;
    };
  };
}
 
