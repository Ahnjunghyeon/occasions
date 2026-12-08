import { Icon } from '../components/PracticeUI';
import { EnvelopePractice } from '../components/EnvelopePractice';

export default function Page() {
  return (
    <div className="wrap">
      <header className="site-header"><strong><span className="brand-icon"><Icon name="mail" /></span>경조사 봉투 쓰기</strong></header>
      <main><EnvelopePractice /></main>
      <footer>봉투 양식이나 접수처 안내가 있으면 그 안내를 따라주세요.</footer>
    </div>
  );
}
