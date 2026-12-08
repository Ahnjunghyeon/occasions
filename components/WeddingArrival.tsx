'use client';

import { useEffect, useRef, useState } from 'react';
import { PrimaryButton, SecondaryButton } from './PracticeUI';

export function WeddingArrival({ onEnter, onBack }: { onEnter: () => void; onBack: () => void }) {
  const [entering, setEntering] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  function enter() {
    if (timer.current !== undefined) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      onEnter();
      return;
    }
    setEntering(true);
    timer.current = window.setTimeout(onEnter, 920);
  }

  return (
    <section className="wedding-arrival">
      <div className={`wedding-exterior${entering ? ' is-entering' : ''}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/assets/wedding-exterior.webp" alt="꽃 장식과 유리문이 보이는 예식장 정문" width={1536} height={1024} />
        <button type="button" className="wedding-door" aria-label="정문으로 들어가기" disabled={entering} onClick={enter} />
        <span className="wedding-walker" aria-hidden="true"><span /></span>
      </div>
      <div className="wedding-arrival-details">
        <div>
          <h2 tabIndex={-1}>예식장에 도착했어요</h2>
          <p>이도현 · 한서윤 결혼식 <span aria-hidden="true">·</span> 2층 라일락홀</p>
        </div>
        <div className="wedding-arrival-actions">
          <PrimaryButton disabled={entering} onClick={enter}>예식장 들어가기</PrimaryButton>
          <SecondaryButton disabled={entering} onClick={onBack}>청첩장 다시 보기</SecondaryButton>
        </div>
      </div>
    </section>
  );
}
