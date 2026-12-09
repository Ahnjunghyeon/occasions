'use client';

import { useEffect, useRef, useState } from 'react';
import { WeddingJourney } from './WeddingJourney';
import { Icon, PrimaryButton } from './PracticeUI';

export function EnvelopePractice() {
  const [started, setStarted] = useState(false);
  const homeHeading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (started) return;
    window.scrollTo(0, 0);
    homeHeading.current?.focus({ preventScroll: true });
  }, [started]);

  if (started) return <WeddingJourney onHome={() => setStarted(false)} />;

  return (
    <section className="intro">
      <div className="intro-copy">
        <h1 tabIndex={-1} ref={homeHeading}>처음 가는 결혼식,<br /><em>뭐부터 하지?</em></h1>
        <p>청첩장을 확인하고, 예식장에 들어가 축의금 봉투를 건네보세요.</p>
        <PrimaryButton className="entry" onClick={() => setStarted(true)}><Icon name="door" />결혼식 혼자 가보기</PrimaryButton>
      </div>
      <div className="still" aria-hidden="true"><div className="paper">祝結婚</div><div className="paper">結婚式</div><div className="wax">心</div></div>
    </section>
  );
}
