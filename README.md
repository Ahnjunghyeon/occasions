# 봉투 앞에서

축의금과 부의금 봉투에 이름을 써보는 연습용 웹앱입니다. Next.js App Router, React, TypeScript로 구성했습니다. 서버나 데이터베이스 설정 없이 실행할 수 있고, 이름과 필기는 브라우저 메모리에 남아 있는 동안만 사용합니다.

## 실행

Node.js 20.9 이상이 필요합니다. Windows에서는 압축을 풀고 `bongtu-nextjs` 폴더를 PowerShell에서 열면 됩니다.

```sh
npm ci
npm run dev
```

브라우저에서 [localhost:3000](http://localhost:3000)을 엽니다.

배포용 빌드와 로컬 실행은 아래 명령으로 확인할 수 있습니다.

```sh
npm run typecheck
npm run build
npm run start
```

## 체험 흐름

- PC는 방향키와 WASD로 움직입니다. 터치 화면에서는 바닥을 탭하거나 가상 조이스틱으로 이동합니다.
- 한 줄로 이어진 카펫을 따라 접수대에 도착하면 경사와 조사 선택 모달이 자동으로 열립니다. 닫은 뒤에는 경조사 선택 버튼으로 다시 열 수 있습니다. 분류와 세부 유형을 고르면 연습용 봉투를 받습니다. 세부 유형에는 Radix Select를 사용합니다.
- 손글씨가 기본입니다. 봉투 왼쪽 이름 칸을 눌러 큰 입력창에서 작성합니다. 소속 칸은 항상 표시되며 비워도 됩니다. 키보드 입력, 봉투 앞면과 힌트는 `입력 방식·힌트`에서 열 수 있습니다.
- 이름이 작성되면 `봉투 건네기`가 나타납니다. 제출하면 5만 원권 4장(총 20만 원)이 봉투에 들어가고 윗덮개가 접힙니다.

## 소스 구성

| 위치 | 역할 |
| --- | --- |
| `app/` | App Router 진입점, 메타데이터, 공용 반응형 스타일 |
| `components/EnvelopePractice.tsx` | 시작 화면과 로비·작성 화면 이동 |
| `components/Lobby.tsx`, `components/lobbyScene.ts` | 로비 UI, Canvas 렌더링과 이동 입력 |
| `components/EnvelopeEditor.tsx` | 봉투 미리보기, 서식 입력, 힌트와 제출 연출 |
| `components/InkEditor.tsx` | 서명 캔버스 확대, 필기 저장과 복원 |
| `components/PracticeUI.tsx` | 공용 버튼, 아이콘과 모달 |
| `public/assets/` | 종이 질감, 아이콘과 서드파티 라이선스 |

## 적용한 화면 구성

- 첫 화면은 입장 버튼 하나를 강조합니다.
- 접수대 접근 전에는 경사·조사 선택을 숨기고, 이름 작성 전에는 봉투 건네기를 숨깁니다.
- 선택 항목과 힌트는 펼침 영역에 묶고, 작성 모달의 완료와 취소·지우기는 시각적으로 구분합니다.
- 완료 점수는 봉투를 건넨 뒤에만 표시합니다. 유형 선택 20점, 이름 작성 50점, 봉투 전달 30점입니다. 소속과 필체는 점수에 포함하지 않습니다.
- 모바일의 주요 CTA는 전체 너비, 48px 이상 높이로 표시합니다.

## 라이선스

Lucide 아이콘, Signature Pad, Radix Primitives, Noto Serif KR의 라이선스 원문을 `public/assets/licenses/`에 포함했습니다.

디자인 참고 · [shadcn/ui Select](https://ui.shadcn.com/docs/components/select), [Radix Themes Select](https://www.radix-ui.com/themes/docs/components/select), [Lucide](https://lucide.dev/icons/), [Noto Serif KR](https://fontsource.org/fonts/noto-serif-kr).

## 접수대 배경

`public/assets/reception-lobby.webp`는 기본 이미지 생성 도구로 만든 배경입니다. 생성 콘셉트는 정면 고정 시점의 한국 부티크 호텔 로비, 월넛 접수대, 크림색 석재 바닥과 가운데 버건디 러너입니다. 사람과 글자를 제외해 캐릭터와 접수대 안내는 앱에서 렌더링합니다.

## 로비 캐릭터

봉투 가방을 멘 오리지널 동물 하객입니다. 네이비 재킷, 둥근 귀, 크림색 주둥이와 봉투가 보이는 버건디 가방을 기준으로 디자인했습니다. 앞·뒤·옆 원화를 바탕으로 `public/assets/maru-walk.webp`에 정면·좌·우·뒷면의 걷기 프레임 24장과 대기 자세를 각각 배치했습니다. 좌측은 우측 원화를 반전해 사용합니다.
