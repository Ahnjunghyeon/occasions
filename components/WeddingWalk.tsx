'use client';

import { useEffect, useLayoutEffect, useRef } from 'react';
import { attachLobby, lobbySize } from './lobbyScene';
import { SecondaryButton } from './PracticeUI';

type WeddingWalkProps = {
  mode: 'exterior' | 'wedding';
  onTarget: (target: string) => void;
  onBack: () => void;
  hint: string;
};

export function WeddingWalk({ mode, onTarget, onBack, hint }: WeddingWalkProps) {
  const world = useRef<HTMLCanvasElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const joystick = useRef<HTMLDivElement>(null);
  const knob = useRef<HTMLDivElement>(null);
  const onTargetRef = useRef(onTarget);
  const outside = mode === 'exterior';

  useLayoutEffect(() => { onTargetRef.current = onTarget; }, [onTarget]);
  useEffect(() => {
    if (!world.current || !frame.current || !joystick.current || !knob.current) return;
    return attachLobby(world.current, frame.current, joystick.current, knob.current, target => {
      if (target) onTargetRef.current(target);
    }, mode);
  }, [mode]);

  return (
    <section className="lobby">
      <div className="toolbar">
        <div>
          <h2 tabIndex={-1}>{outside ? '예식장에 도착했어요' : '축의금 접수 로비'}</h2>
          <p className="movement"><span className="keyboard-help"><kbd>↑ ↓ ← →</kbd> 또는 <kbd>W A S D</kbd>로 이동</span><span className="touch-help">바닥을 탭하거나, 누른 채 밀어 이동하세요.</span></p>
        </div>
        <SecondaryButton onClick={onBack}>{outside ? '청첩장 다시 보기' : '예식장 밖으로'}</SecondaryButton>
      </div>
      <div className={`world-frame wedding-world wedding-world-${mode}`} ref={frame}>
        <canvas id="world" ref={world} width={lobbySize.width} height={lobbySize.height} role="img"
          aria-label={outside ? '예식장 정문과 앞마당' : '왼쪽 신랑측 접수대와 오른쪽 신부측 접수대'} />
        {outside ? (
          <div className="scene-sign entrance-sign"><strong>예식장 입구</strong><small>이도현 · 한서윤</small></div>
        ) : (
          <>
            <div className="scene-sign groom-sign"><strong>신랑측 접수대</strong><small>이도현</small></div>
            <div className="scene-sign bride-sign"><strong>신부측 접수대</strong><small>한서윤</small></div>
          </>
        )}
        <div className="joystick" ref={joystick} aria-hidden="true" hidden><div id="joystickKnob" ref={knob} /></div>
      </div>
      <p className="lobby-status" role="status">{hint || (outside ? '캐릭터를 정문 앞으로 이동하면 로비에 들어갑니다.' : '청첩장을 보낸 동료 쪽 접수대 앞으로 이동해 주세요.')}</p>
      {!outside && <details><summary>청첩장 다시 보기</summary><p>초대한 동료는 한서윤 님입니다. 예식은 2층 라일락홀입니다.</p></details>}
    </section>
  );
}
