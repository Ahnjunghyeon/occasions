'use client';

import { useEffect, useRef, useState } from 'react';
import * as Select from '@radix-ui/react-select';
import { attachLobby, lobbySize } from './lobbyScene';
import { occasionGroups, type Occasion, type OccasionKind } from './occasions';
import { Icon, Modal, PrimaryButton, SecondaryButton, isOutside } from './PracticeUI';

type LobbyProps = { onHome: () => void; onChoose: (occasion: Occasion) => void };

export function Lobby({ onHome, onChoose }: LobbyProps) {
  const selectTrigger = useRef<HTMLButtonElement>(null);
  const world = useRef<HTMLCanvasElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const joystick = useRef<HTMLDivElement>(null);
  const knob = useRef<HTMLDivElement>(null);
  const [arrived, setArrived] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [kind, setKind] = useState<OccasionKind | null>(null);
  const [occasionName, setOccasionName] = useState('');
  const group = kind ? occasionGroups[kind] : null;
  const occasion = group?.occasions.find(item => item.name === occasionName);

  useEffect(() => {
    if (!world.current || !frame.current || !joystick.current || !knob.current) return;
    return attachLobby(world.current, frame.current, joystick.current, knob.current, near => {
      setArrived(Boolean(near));
      setPickerOpen(Boolean(near));
      setKind(null);
      setOccasionName('');
    });
  }, []);

  function closePicker() {
    setPickerOpen(false);
    setKind(null);
    setOccasionName('');
  }

  return (
    <section className="lobby">
      <div className="toolbar">
        <div>
          <h2 tabIndex={-1}>경조사 안내 로비</h2>
          <p className="movement"><span className="keyboard-help"><kbd>↑ ↓ ← →</kbd> 또는 <kbd>W A S D</kbd>로 이동</span><span className="touch-help">바닥을 탭하거나, 누른 채 밀어 이동하세요.</span></p>
        </div>
        <SecondaryButton onClick={onHome}>처음으로</SecondaryButton>
      </div>
      <div className="world-frame" ref={frame}>
        <canvas id="world" ref={world} width={lobbySize.width} height={lobbySize.height} role="img" aria-label="카펫 길 끝에 경조사 접수대 하나가 있습니다." />
        <div className="joystick" ref={joystick} aria-hidden="true" hidden><div id="joystickKnob" ref={knob} /></div>
      </div>
      <p className="lobby-status" role="status">{arrived ? '접수대에 도착했어요. 어떤 일로 오셨나요?' : '카펫을 따라 접수대 앞으로 이동해 주세요.'}</p>
      {arrived && !pickerOpen && <PrimaryButton onClick={() => setPickerOpen(true)}>경조사 선택</PrimaryButton>}
      {pickerOpen && (
        <Modal title={group ? group.name + ' 유형 선택' : '어떤 일로 오셨나요?'} onClose={closePicker}>
          {!group ? (
            <div className="occasion-choices" aria-label="경조사 종류">
              {(Object.keys(occasionGroups) as OccasionKind[]).map(key => {
                const option = occasionGroups[key];
                return (
                  <button className={`occasion-card ${key}`} key={key} type="button" onClick={() => { setOccasionName(''); setKind(key); }}>
                    <strong>{option.name}</strong><span>{option.description}</span>
                  </button>
                );
              })}
            </div>
          ) : (
            <form className="occasion-form" onSubmit={event => {
              event.preventDefault();
              if (occasion) onChoose?.({ ...occasion, liner: group.color });
            }}>
              <label htmlFor="occasion">어떤 자리인가요?</label>
              <Select.Root value={occasionName} onValueChange={setOccasionName} required>
                <Select.Trigger ref={selectTrigger} className="occasion-select-trigger" id="occasion">
                  <Select.Value placeholder="경조사 유형 선택" />
                  <Select.Icon asChild><span className="select-chevron" aria-hidden="true" /></Select.Icon>
                </Select.Trigger>
                <Select.Content className="occasion-select-content" position="popper" sideOffset={6} collisionPadding={12}
                  onPointerDownOutside={event => {
                    const dialog = selectTrigger.current?.closest('dialog');
                    const { clientX, clientY } = event.detail.originalEvent;
                    if (dialog && isOutside(dialog, clientX, clientY)) closePicker();
                  }}
                >
                  <Select.Viewport className="occasion-select-list">
                    {group.occasions.map(item => (
                      <Select.Item className="occasion-select-item" key={item.name} value={item.name}>
                        <Select.ItemText>{item.name}</Select.ItemText>
                        <Select.ItemIndicator aria-hidden="true">✓</Select.ItemIndicator>
                      </Select.Item>
                    ))}
                  </Select.Viewport>
                </Select.Content>
              </Select.Root>
              {occasion && <PrimaryButton type="submit"><Icon name="mail" />봉투 받기</PrimaryButton>}
              <SecondaryButton onClick={() => setKind(null)}>돌아가기</SecondaryButton>
            </form>
          )}
        </Modal>
      )}
    </section>
  );
}
