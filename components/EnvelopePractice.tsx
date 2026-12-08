'use client';

import { useEffect, useRef, useState } from 'react';
import { EnvelopeEditor } from './EnvelopeEditor';
import { WeddingJourney } from './WeddingJourney';
import { Lobby } from './Lobby';
import type { Occasion } from './occasions';
import { Icon, PrimaryButton, SecondaryButton } from './PracticeUI';

type Screen = 'home' | 'lobby' | 'wedding' | Occasion;

export function EnvelopePractice() {
  const [screen, setScreen] = useState<Screen>('home');
  const root = useRef<HTMLDivElement>(null);
  const previousScreen = useRef<Screen>('home');

  useEffect(() => {
    if (previousScreen.current === screen) return;
    previousScreen.current = screen;
    window.scrollTo(0, 0);
    root.current?.querySelector<HTMLElement>('h1, h2')?.focus({ preventScroll: true });
  }, [screen]);

  return (
    <div ref={root}>
      {screen === 'home' ? (
        <section className="intro">
          <div className="intro-copy">
            <h1 tabIndex={-1}>봉투에 이름,<br /><em>어디에 쓰더라?</em></h1>
            <p>결혼식부터 장례식까지. 접수대에서 봉투를 받아 직접 이름을 써보세요.</p>
            <div className="journey-home-actions">
              <PrimaryButton className="entry" onClick={() => setScreen('wedding')}><Icon name="door" />결혼식 혼자 가보기</PrimaryButton>
              <SecondaryButton onClick={() => setScreen('lobby')}>봉투 쓰기만 연습</SecondaryButton>
            </div>
          </div>
          <div className="still" aria-hidden="true"><div className="paper">祝結婚</div><div className="paper">賻儀</div><div className="wax">心</div></div>
        </section>
      ) : screen === 'wedding' ? (
        <WeddingJourney onHome={() => setScreen('home')} />
      ) : screen === 'lobby' ? (
        <Lobby onHome={() => setScreen('home')} onChoose={setScreen} />
      ) : (
        <EnvelopeEditor occasion={screen} onBack={() => setScreen('lobby')} />
      )}
    </div>
  );
}
