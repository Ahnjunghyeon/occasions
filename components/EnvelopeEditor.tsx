'use client';

import { useEffect, useRef, useState } from 'react';
import type { CSSProperties, FormEvent } from 'react';
import { InkEditor, type Handwriting, type InkField } from './InkEditor';
import { reviewInk } from './inkReview';
import type { Occasion } from './occasions';
import { Icon, Modal, PrimaryButton, SecondaryButton } from './PracticeUI';

type HandwrittenFields = Partial<Record<InkField, Handwriting>>;
type Phase = 'writing' | 'inserting' | 'folding' | 'sealed';

export function EnvelopeEditor({ occasion, onBack, onContinue }: { occasion: Occasion; onBack: () => void; onContinue?: () => void }) {
  const [handwrite, setHandwrite] = useState(true);
  const [side, setSide] = useState<'front' | 'back'>('back');
  const [phase, setPhase] = useState<Phase>('writing');
  const [modal, setModal] = useState<InkField | 'hint' | null>(null);
  const [ink, setInk] = useState<HandwrittenFields>({});
  const [text, setText] = useState({ name: '', title: '', affiliation: '' });
  const envelope = useRef<HTMLDivElement>(null);
  const bill = useRef<HTMLDivElement>(null);
  const flap = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const nameInput = useRef<HTMLInputElement>(null);
  const writing = phase === 'writing';
  const review = phase === 'sealed' && handwrite && ink.name ? reviewInk(ink.name, ink.affiliation) : null;
  const ready = Boolean(handwrite ? ink.name : text.name.trim());

  useEffect(() => {
    if (phase !== 'inserting' && phase !== 'folding') return;
    const next = phase === 'inserting' ? 'folding' : 'sealed';
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const frame = requestAnimationFrame(() => setPhase(next));
      return () => cancelAnimationFrame(frame);
    }
    const motion = phase === 'inserting'
      ? bill.current?.animate([
        { transform: 'translateY(-155%)', opacity: 0 },
        { transform: 'translateY(-120%)', opacity: 1, offset: .28 },
        { transform: 'translateY(8%)', opacity: 1 },
      ], { duration: 720, easing: 'ease-in-out' })
      : flap.current?.animate([
        { transform: 'scaleY(1)' }, { transform: 'scaleY(0)', offset: .45 }, { transform: 'scaleY(-1)' },
      ], { duration: 350, easing: 'ease-in-out' });
    if (!motion) return;
    motion.finished.then(() => setPhase(next), () => {});
    return () => motion.cancel();
  }, [phase]);

  useEffect(() => {
    if (phase === 'sealed') title.current?.focus({ preventScroll: true });
  }, [phase]);

  function flip() {
    setSide(current => current === 'back' ? 'front' : 'back');
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      envelope.current?.getAnimations().forEach(animation => animation.cancel());
      envelope.current?.animate([{ transform: 'rotateY(-56deg)' }, { transform: 'rotateY(0)' }], {
        duration: 220, easing: 'ease-out',
      });
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!ready || !writing) return;
    setSide('back');
    envelope.current?.getAnimations().forEach(animation => animation.cancel());
    envelope.current?.scrollIntoView({ block: 'nearest' });
    setPhase('inserting');
  }

  function toggleInput() {
    setSide('back');
    setHandwrite(!handwrite);
    if (handwrite) requestAnimationFrame(() => nameInput.current?.focus());
  }

  function updateText(field: keyof typeof text, value: string) {
    setText(current => ({ ...current, [field]: value }));
    setSide('back');
  }

  function renderSlot(field: InkField) {
    const label = field === 'name' ? '이름' : '소속';
    const saved = ink[field];
    const content = saved ? <img src={saved.image} alt={`작성한 ${label}`} /> : <span>{label} 쓰기</span>;
    if (!writing) return saved ? <div className="hand-slot ink-print">{content}</div> : null;
    const className = field === 'name' && !ready ? 'hand-slot writing-primary' : 'hand-slot';
    return <button className={className} type="button" aria-label={`${label} 손글씨 쓰기`} onClick={() => setModal(field)}>{content}</button>;
  }

  const envelopeStyle = {
    '--liner': occasion.liner,
    '--sender-count': Math.max(1, text.name.trim().length + text.title.trim().length),
    '--affiliation-count': Math.max(1, text.affiliation.trim().length),
  } as CSSProperties;

  return (
    <section className="write">
      <div className="toolbar">
        <div className="location"><Icon name="location" />{occasion.name} 봉투</div>
        {writing && <SecondaryButton onClick={onBack}>로비로</SecondaryButton>}
      </div>
      <div className="work">
        <div className="desk">
          <div className="envelope" ref={envelope} style={envelopeStyle} data-sealed={phase === 'folding' || phase === 'sealed' ? '' : undefined}>
            <div className="envelope-front" hidden={side !== 'front'}>{occasion.mark}</div>
            <div className="envelope-back" hidden={side !== 'back'}>
              <div className="flap" ref={flap} aria-hidden="true" />
              <div className="bill" ref={bill} role="img" aria-label="5만 원권 4장, 총 20만 원" hidden={phase !== 'inserting'}>
                {Array.from({ length: 4 }, (_, index) => (
                  <div className="banknote" style={{ '--note-index': index } as CSSProperties} key={index}>
                    <span>50,000</span><i aria-hidden="true">₩</i>
                  </div>
                ))}
              </div>
              <div className="address">
                {handwrite ? <>{renderSlot('name')}{renderSlot('affiliation')}</> : (
                  <>
                    <div className="sender-column">
                      {text.title.trim() && <span id="titlePreview" className="vertical">{text.title.trim()}</span>}
                      <span className={`vertical ${text.name.trim() ? '' : 'placeholder'}`}>{text.name.trim() || '이름'}</span>
                    </div>
                    {text.affiliation.trim() && <div className="affiliation-column vertical">{text.affiliation.trim()}</div>}
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
        <div className="instructions">
          <h2 ref={title} tabIndex={-1}>{phase === 'sealed' ? '봉투를 건넸어요' : writing ? '봉투 뒷면에 쓰기' : '봉투를 건네는 중'}</h2>
          {writing && (
            <form id="envelopeForm" onSubmit={submit} autoComplete="off">
              {handwrite ? (
                <p className="form-note">봉투 왼쪽 아래에 이름을 써보세요.</p>
              ) : (
                <label htmlFor="name">이름<input ref={nameInput} id="name" required maxLength={12} value={text.name} placeholder="예시 김하늘" onChange={event => updateText('name', event.target.value)} /></label>
              )}

              {!handwrite && <label htmlFor="affiliation">소속 <small>선택</small><input id="affiliation" maxLength={18} value={text.affiliation} onChange={event => updateText('affiliation', event.target.value)} /></label>}
              <details className="advanced">
                <summary>입력 방식·힌트</summary>
                <div className="advanced-options">
                  {!handwrite && (
                    <div className="optional-fields">
                      <label htmlFor="title">직함 <small>선택</small><input id="title" maxLength={8} value={text.title} onChange={event => updateText('title', event.target.value)} /></label>
                    </div>
                  )}
                  <div className="desk-actions">
                    <SecondaryButton onClick={toggleInput}><Icon name={handwrite ? 'keyboard' : 'pen'} />{handwrite ? '키보드로 입력' : '손글씨로 쓰기'}</SecondaryButton>
                    <SecondaryButton onClick={flip}><Icon name="flip" />{side === 'back' ? '앞면 보기' : '뒷면 보기'}</SecondaryButton>
                    <SecondaryButton onClick={() => setModal('hint')}>힌트 보기</SecondaryButton>
                  </div>
                </div>
              </details>

              {ready && <PrimaryButton type="submit"><Icon name="mail" />봉투 건네기</PrimaryButton>}
            </form>
          )}
          {phase === 'sealed' && (
            <>
              {review && (
                <>
                  <div className="completion-score">
                    <span id="completion-score-label">손글씨 배치 점수</span>
                    <strong aria-hidden="true">{review.score}<small> / 100점</small></strong>
                    <meter aria-labelledby="completion-score-label" min={0} max={100} value={review.score} />
                    <ul className="ink-review">
                      {review.checks.map(check => (
                        <li key={check.label}>
                          <strong>{check.label} · {check.passed ? '좋아요' : '다듬어보세요'}</strong>
                          {!check.passed && <p>{check.tip}</p>}
                        </li>
                      ))}
                    </ul>
                    <p>글자는 읽지 않고, 연습 칸에서 획의 배치만 확인해요.</p>
                  </div>
                  <SecondaryButton onClick={() => setPhase('writing')}>이어서 고쳐 쓰기</SecondaryButton>
                </>
              )}
              <PrimaryButton onClick={onContinue ?? onBack}>{onContinue ? '접수 이어가기' : '로비로 돌아가기'}</PrimaryButton>
            </>
          )}
        </div>
      </div>
      {modal === 'hint' ? (
        <Modal title="봉투 뒷면에 쓰는 법" onClose={() => setModal(null)}>
          <div className="hint-example" aria-hidden="true"><span>대표　김하늘</span><span>헤이현 스튜디오</span></div>
          <ul className="hint-list">
            <li>뒷면 맨 왼쪽에 이름을 세로로 씁니다.</li>
            <li>직함이 있다면 이름 위에 이어 씁니다.</li>
            <li>소속은 이름 오른쪽의 별도 세로줄에 씁니다. 개인으로 내는 봉투라면 이름만 써도 됩니다.</li>
          </ul>
          <PrimaryButton onClick={() => setModal(null)}>닫기</PrimaryButton>
        </Modal>
      ) : modal && (
        <InkEditor field={modal} initial={ink[modal]} onClose={() => setModal(null)} onSave={saved => {
          setInk(current => ({ ...current, [modal]: saved }));
          setModal(null);
        }} />
      )}
    </section>
  );
}
