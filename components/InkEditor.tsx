'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import SignaturePad from 'signature_pad';
import { Icon, Modal, PrimaryButton, SecondaryButton } from './PracticeUI';

export type InkField = 'name' | 'affiliation';
type Strokes = ReturnType<SignaturePad['toData']>;
export type Handwriting = { strokes: Strokes; image: string };

type InkEditorProps = {
  field: InkField;
  initial?: Handwriting;
  onSave: (ink?: Handwriting) => void;
  onClose: () => void;
};

function scaleStrokes(strokes: Strokes, scaleX: number, scaleY: number): Strokes {
  return strokes.map(stroke => ({
    ...stroke,
    points: stroke.points.map(point => ({ ...point, x: point.x * scaleX, y: point.y * scaleY })),
  }));
}

export function InkEditor({ field, initial, onSave, onClose }: InkEditorProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const pad = useRef<SignaturePad | null>(null);
  const size = useRef({ width: 1, height: 1 });
  const [hasInk, setHasInk] = useState(Boolean(initial));

  useLayoutEffect(() => {
    const surface = canvas.current;
    if (!surface) return;
    const signature = new SignaturePad(surface, { penColor: '#28322d', minWidth: 1.1, maxWidth: 3.6, minDistance: 1 });
    pad.current = signature;
    let initialized = false;
    let previousRatio = 0;
    const resize = () => {
      const width = surface.clientWidth;
      const height = surface.clientHeight;
      const ratio = Math.min(devicePixelRatio || 1, 3);
      if (!width || !height || (width === size.current.width && height === size.current.height && ratio === previousRatio)) return;
      const strokes = initialized
        ? scaleStrokes(signature.toData(), width / size.current.width, height / size.current.height)
        : scaleStrokes(initial?.strokes ?? [], width, height);
      surface.width = Math.round(width * ratio);
      surface.height = Math.round(height * ratio);
      surface.getContext('2d')?.setTransform(ratio, 0, 0, ratio, 0, 0);
      signature.fromData(strokes);
      size.current = { width, height };
      previousRatio = ratio;
      initialized = true;
    };
    const observer = new ResizeObserver(resize);
    observer.observe(surface);
    resize();
    const updateInk = () => setHasInk(!signature.isEmpty());
    signature.addEventListener('endStroke', updateInk);
    return () => {
      observer.disconnect();
      signature.removeEventListener('endStroke', updateInk);
      signature.off();
      pad.current = null;
    };
  }, [initial]);

  function save() {
    const signature = pad.current;
    if (!signature || !canvas.current) return;
    if (signature.isEmpty()) {
      onSave();
      return;
    }
    onSave({
      strokes: scaleStrokes(signature.toData(), 1 / size.current.width, 1 / size.current.height),
      image: canvas.current.toDataURL(),
    });
  }

  return (
    <Modal title={field === 'name' ? '이름 쓰기' : '소속 쓰기'} onClose={onClose}>
      <p className="modal-help">위에서 아래로 세로로 써보세요. 두 줄을 쓸 때는 마지막 글자 높이를 비슷하게 맞춰보세요.</p>
      <canvas id="ink" ref={canvas} aria-label="세로 손글씨 입력칸" />
      <div className="ink-actions">
        <PrimaryButton onClick={save}>완료</PrimaryButton>
        <div className="modal-actions">
          <SecondaryButton onClick={onClose}>취소</SecondaryButton>
          {hasInk && <SecondaryButton onClick={() => { pad.current?.clear(); setHasInk(false); }}><Icon name="reset" /> 지우기</SecondaryButton>}
        </div>
      </div>
    </Modal>
  );
}
