export type MicaDragData = Record<string, unknown>;
export type MicaDragEventType = 'enter' | 'over' | 'leave' | 'drop';

export interface MicaDragEventDetail {
  data: MicaDragData;
  clientX: number;
  clientY: number;
  accept: () => void;
}

export function emitDragEvent(
  target: Element | null,
  type: MicaDragEventType,
  detail: MicaDragEventDetail,
) {
  if (!target) return;
  target.dispatchEvent(
    new CustomEvent<MicaDragEventDetail>(`mica:drag-${type}`, {
      detail,
      bubbles: true,
      composed: true,
    }),
  );
}

export function acceptsDragData(accept: string[] | undefined, data: MicaDragData): boolean {
  if (!accept?.length) return true;
  return accept.some((type) => Object.prototype.hasOwnProperty.call(data, type));
}
