import { PrimaryButton, SecondaryButton } from './PracticeUI';

export function WeddingInvitation({ onDepart, onHome }: { onDepart: () => void; onHome: () => void }) {
  return (
    <section className="wedding-invitation" aria-labelledby="invitation-title">
      <article className="invitation-paper">
        <p className="invitation-kicker">연습용 청첩장</p>
        <h2 id="invitation-title" tabIndex={-1}>
          <span>이도현</span><span className="invitation-amp">&amp;</span><span>한서윤</span>
        </h2>
        <p className="invitation-message">저희 두 사람이 새로운 시작을 함께하려 합니다.<br />소중한 분들을 모시고 그날의 기쁨을 나누고 싶습니다.</p>
        <div className="invitation-details">
          <time dateTime="2027-05-22T13:00:00+09:00">2027년 5월 22일 토요일 오후 1시</time>
          <p>라일락 웨딩 · 2층 라일락홀</p>
        </div>
      </article>
      <p className="invitation-context">회사 동료 <strong>한서윤 님</strong>이 보낸 청첩장이에요. 오늘은 혼자 참석하고 예식 후 식사할 예정입니다.</p>
      <div className="invitation-actions">
        <PrimaryButton onClick={onDepart}>예식장으로 가기</PrimaryButton>
        <SecondaryButton onClick={onHome}>처음으로</SecondaryButton>
      </div>
    </section>
  );
}
