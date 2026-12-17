/*
 * 산마루랩 홈페이지 미리 그리기 (검색 노출용)
 *
 * 왜 필요한가요?
 *   docs/index.html 은 원래 빈 뼈대이고, 방문자 브라우저에서 content.js 내용을 채워 넣습니다.
 *   일부 검색엔진·링크 미리보기는 이 과정을 기다리지 않아 가격·사례·연락처를 못 봅니다.
 *   이 스크립트는 content.js 내용을 index.html 안에 미리 채워 넣어, 누구나 바로 읽을 수 있게 합니다.
 *
 * 언제 실행하나요?
 *   content.js 를 고친 뒤 한 번 실행하고, 바뀐 index.html 을 함께 올립니다.
 *   (실행을 잊어도 방문자 화면은 content.js 대로 바르게 보입니다. 검색엔진에 보이는 내용만 예전 것으로 남습니다.)
 *
 * 실행 방법 (저장소 맨 위 폴더에서)
 *   npm install jsdom      ← 처음 한 번만
 *   node tools/prerender-sanmaru.js
 */
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');

const docs = path.join(__dirname, '..', 'docs');
const htmlPath = path.join(docs, 'index.html');

const dom = new JSDOM(fs.readFileSync(htmlPath, 'utf8'), { runScripts: 'outside-only' });
const { window } = dom;

// 브라우저에만 있는 기능을 흉내 냅니다 (화면 효과용이라 결과 내용에는 영향 없음)
window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });

window.eval(fs.readFileSync(path.join(docs, 'content.js'), 'utf8'));
window.eval(fs.readFileSync(path.join(docs, 'main.js'), 'utf8'));

const doc = window.document;
// 스크롤 효과는 방문자 브라우저에서 다시 붙도록 '보이는 중' 표시를 지웁니다
doc.querySelectorAll('.is-visible').forEach((el) => el.classList.remove('is-visible'));
doc.querySelectorAll('.has-photo').forEach((el) => el.classList.remove('has-photo'));
doc.body.classList.remove('menu-open');

fs.writeFileSync(htmlPath, dom.serialize() + '\n');

const text = doc.querySelector('main').textContent.replace(/\s+/g, ' ');
console.log('완료: index.html 에 본문을 미리 채웠습니다. (본문 ' + text.length + '자)');
