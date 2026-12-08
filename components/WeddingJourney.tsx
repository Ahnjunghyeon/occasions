'use client';

import { useEffect, useRef, useState } from 'react';
import { EnvelopeEditor } from './EnvelopeEditor';
import { WeddingWalk } from './WeddingWalk';
import { occasionGroups } from './occasions';
import { PrimaryButton, SecondaryButton } from './PracticeUI';

type Stage = 'invite' | 'arrival' | 'lobby' | 'envelope' | 'guestbook' | 'ticket' | 'hall' | 'done';
type Check = 'desk' | 'guestbook' | 'ticket' | 'hall';
const stages: Stage[] = ['invite', 'arrival', 'lobby', 'envelope', 'guestbook', 'ticket', 'hall', 'done'];
const wedding = { ...occasionGroups.celebration.occasions[0], liner: occasionGroups.celebration.color };
const reminders: Record<Check, string> = {
  desk: '청첩장의 초대한 사람 이름을 접수대 표지판과 비교하세요.',
  guestbook: '봉투를 낸 뒤에는 접수 담당자가 안내하는 다음 순서를 확인하세요.',
  ticket: '식권이 필요한지와 몇 장을 받을지는 참석 인원에 맞춰 확인하세요.',
  hall: '예식장 층과 홀 이름을 청첩장과 다시 맞춰보세요.',
};

export function WeddingJourney({ onHome }: { onHome: () => void }) {
  const [stage, setStage] = useState<Stage>('invite');
  const [mistakes, setMistakes] = useState<Check[]>([]);
  const [hint, setHint] = useState('');
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    root.current?.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true });
  }, [stage]);

  function go(next: Stage) {
    setHint('');
    setStage(next);
  }

  function choose(check: Check, correct: boolean, next: Stage) {
    if (correct) {
      go(next);
    } else {
      setHint(reminders[check]);
      setMistakes(previous => previous.includes(check) ? previous : [...previous, check]);
    }
  }

  const feedback = <p className="journey-feedback" role="status">{hint}</p>;

  return (
    <div className="journey" ref={root}>
      <div className="journey-meta"><span>회사 동료 결혼식 · 혼자 방문</span><span>{stages.indexOf(stage) + 1} / {stages.length}</span></div>
      {stage === 'invite' && (
        <section className="journey-card">
          <h2 tabIndex={-1}>청첩장을 확인해요</h2>
          <p>회사 동료 한서윤 님의 결혼식에 혼자 초대받았어요. 예식 후 식사도 할 예정입니다.</p>
          <div className="journey-invite">신랑 이도현 · 신부 한서윤<br />2층 라일락홀</div>
          <PrimaryButton onClick={() => go('arrival')}>예식장으로 가기</PrimaryButton>
          <SecondaryButton onClick={onHome}>처음으로</SecondaryButton>
        </section>
      )}
      {stage === 'arrival' && (
        <WeddingWalk key="exterior" mode="exterior" onBack={() => go('invite')} onTarget={() => go('lobby')} hint="" />
      )}
      {stage === 'lobby' && (
        <WeddingWalk key="wedding" mode="wedding" onBack={() => go('arrival')} hint={hint}
          onTarget={target => choose('desk', target === 'bride', 'envelope')} />
      )}
      {stage === 'envelope' && <EnvelopeEditor occasion={wedding} onBack={() => go('lobby')} onContinue={() => go('guestbook')} />}
      {stage === 'guestbook' && (
        <section className="journey-card">
          <h2 tabIndex={-1}>봉투를 건넨 다음은?</h2>
          <p className="journey-dialogue">“감사합니다. 옆에 있는 방명록에 성함을 적어주세요.”</p>
          <div className="journey-options">
            <SecondaryButton onClick={() => choose('guestbook', false, 'ticket')}>바로 예식홀로 이동</SecondaryButton>
            <SecondaryButton onClick={() => choose('guestbook', true, 'ticket')}>방명록에 이름 남기기</SecondaryButton>
          </div>
          {feedback}
        </section>
      )}
      {stage === 'ticket' && (
        <section className="journey-card">
          <h2 tabIndex={-1}>식권을 확인해요</h2>
          <p className="journey-dialogue">“식사하시면 식권 드릴게요. 몇 분이세요?”</p>
          <p>오늘은 혼자 왔고, 예식 뒤에 식사할 예정입니다.</p>
          <div className="journey-options">
            <SecondaryButton onClick={() => choose('ticket', true, 'hall')}>한 명이에요. 식권 한 장 부탁드려요.</SecondaryButton>
            <SecondaryButton onClick={() => choose('ticket', false, 'hall')}>식권 두 장 부탁드려요.</SecondaryButton>
          </div>
          {feedback}
        </section>
      )}
      {stage === 'hall' && (
        <section className="journey-card">
          <h2 tabIndex={-1}>어느 홀로 들어갈까요?</h2>
          <p>식권 한 장을 받았어요. 이제 안내판에서 예식홀을 찾습니다.</p>
          <div className="journey-options">
            <SecondaryButton onClick={() => choose('hall', false, 'done')}>1층 오키드홀</SecondaryButton>
            <SecondaryButton onClick={() => choose('hall', true, 'done')}>2층 라일락홀</SecondaryButton>
          </div>
          {feedback}
          <details><summary>청첩장 다시 보기</summary><p>2층 라일락홀 · 이도현 &amp; 한서윤</p></details>
        </section>
      )}
      {stage === 'done' && (
        <section className="journey-card">
          <h2 tabIndex={-1}>혼자 예식홀에 도착했어요</h2>
          <p>초대한 사람의 접수대를 찾고, 봉투와 방명록을 마친 뒤 식권을 받아 입장했어요.</p>
          <h3>{mistakes.length ? '다음에 기억해둘 것' : '실제 예식장에서 기억해둘 것'}</h3>
          <ul>{(mistakes.length ? mistakes : ['desk', 'guestbook'] as Check[]).map(check => <li key={check}>{reminders[check]}</li>)}</ul>
          <p>이 체험은 가상의 예식입니다. 실제 방문 시에는 현장 안내를 따라주세요.</p>
          <PrimaryButton onClick={onHome}>처음으로</PrimaryButton>
          <SecondaryButton onClick={() => { setMistakes([]); go('invite'); }}>다시 연습하기</SecondaryButton>
        </section>
      )}
    </div>
  );
}
