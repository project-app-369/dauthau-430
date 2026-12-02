const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const path=require('node:path'),os=require('node:os'),output=process.env.GROUP_TEST_OUTPUT||os.tmpdir();
const repo=path.resolve(__dirname,'..'),groups=JSON.parse(fs.readFileSync(repo+'/knowledge-groups.json')),qs=JSON.parse(fs.readFileSync(repo+'/questions.json'));
const url=process.argv[2]||'http://127.0.0.1:8843/';
(async()=>{
 const browser=await chromium.launch({headless:true,channel:'msedge'}),context=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'}),p=await context.newPage(),errors=[];
 p.on('pageerror',e=>errors.push(e.message));await context.route('https://www.gstatic.com/firebasejs/**',r=>r.abort());
 await p.goto(url);await p.waitForFunction(()=>!!window.CourseState);
 let total=0;
 const open=async group=>{await p.locator('#nav [data-mode="lessons"]').click();await p.locator(`[data-group-card="${group}"] [data-action="lesson"]`).click();};
 for(const g of groups){
  await open(g.id);const cards=await p.locator('.group-question-card').evaluateAll(nodes=>nodes.map(n=>({id:+n.dataset.originalId,title:n.querySelector('.group-question-title strong').textContent,prompt:n.querySelector('.qtitle').textContent,choices:[...n.querySelectorAll('.option')].map(b=>b.dataset.id),link:n.querySelector('.group-original-id').href})));
  assert.deepEqual(cards.map(c=>c.id),g.questionIds);
  for(const [i,c] of cards.entries()){assert.equal(c.title,`Câu ${i+1} / ${g.questionIds.length}`);assert.equal(c.prompt,qs[c.id-1].prompt);assert.deepEqual(c.choices,Array(4).fill(String(c.id)));assert.equal(new URL(c.link).searchParams.get('question'),String(c.id));}
  total+=cards.length;assert.equal(await p.locator('.group-question-card .feedback').count(),0);assert.equal(await p.locator('.group-question-card .source-provenance').count(),0);assert.equal((await p.evaluate(()=>CourseState.read())).attempts.length,0);
 }
 assert.equal(total,430);
 const id=112,g=groups.find(g=>g.questionIds.includes(id)),correct=qs[id-1].answer,wrong='ABCD'.split('').find(k=>k!==correct);
 await open(g.id);let card=p.locator(`#group-question-${id}`);
 await card.locator(`[data-key="${wrong}"]`).click();assert.equal(await card.locator('.incorrect').count(),1);assert.equal(await card.locator('.correct').count(),1);assert.equal((await card.locator('.feedback>p').innerText()).trim(),qs[id-1].explanation.trim());assert.equal(await card.locator('.option:disabled').count(),4);
 let state=await p.evaluate(()=>CourseState.read());assert.equal(state.items[id].lastCorrect,false);assert.equal(state.items[id].selected,wrong);assert.equal(state.attempts.length,1);assert.equal(state.attempts[0].kind,'learn');assert.deepEqual(state.attempts[0].ids,[id]);assert((await p.locator('.knowledge-guide-top>.badge').innerText()).includes('1 ĐÃ HỌC'));
 await card.locator('.option').first().dispatchEvent('click');assert.equal((await p.evaluate(()=>CourseState.read())).attempts.length,1,'disabled answer must not record twice');
 await card.locator('[data-action="retryGroupQuestion"]').click();assert.equal(await card.locator('.feedback').count(),0);assert.equal((await p.evaluate(()=>CourseState.read())).attempts.length,1,'retry does not erase/add results');assert.equal(await p.evaluate(()=>document.activeElement.dataset.action),'groupAnswer');
 await card.locator(`[data-key="${correct}"]`).focus();await p.keyboard.press('Enter');assert.equal(await p.evaluate(()=>document.activeElement.classList.contains('feedback')),true);assert.equal((await p.evaluate(()=>CourseState.read())).attempts.length,2);assert.equal((await p.evaluate(()=>CourseState.read())).items[id].lastCorrect,true);
 await card.locator('[data-action="star"]').click();assert.equal((await p.evaluate(()=>CourseState.read())).items[id].star,true);assert.equal(await p.locator(`#group-question-${id} .feedback`).count(),1,'star rerender retains result');
 // Adjacent questions can be answered without leaving the group.
 const other=g.questionIds.filter(n=>n!==id).slice(0,2);
 for(const qid of other)await p.locator(`#group-question-${qid} [data-key="${qs[qid-1].answer}"]`).click();
 assert.equal((await p.evaluate(()=>CourseState.read())).attempts.length,4);assert.equal(await p.locator('.group-question-card[data-answered="true"]').count(),3);
 const mainHref=await p.locator(`#group-question-${id} .group-original-id`).getAttribute('href');await p.goto(mainHref);await p.waitForFunction(()=>!!CourseState);
 assert.equal(await p.evaluate(()=>CourseState.read().current),id);assert.equal(await p.locator('[data-action="answer"].selected').getAttribute('data-key'),correct);
 await p.locator(`[data-action="answer"][data-key="${wrong}"]`).click();assert.equal((await p.evaluate(()=>CourseState.read())).attempts.length,5);
 await open(g.id);assert.equal(await p.locator(`#group-question-${id} .incorrect`).getAttribute('data-key'),wrong,'main answer reflected in group');
 // Remote update through the existing sync adapter refreshes the same group question.
 await p.evaluate(({id,correct})=>{const v=CourseState.read();CourseState.apply({...v.items,[id]:{...v.items[id],selected:correct,lastCorrect:true}},[...v.attempts,{id:'remote-group-check',kind:'learn',at:new Date(Date.now()+1000).toISOString(),ids:[id],answers:{[id]:correct},correct:1}]);},{id,correct});
 assert.equal(await p.locator(`#group-question-${id} .selected`).getAttribute('data-key'),correct);
 // A later quiz answer is reflected even if the old item.selected was from practice.
 await p.evaluate(({id,wrong})=>{const v=CourseState.read();CourseState.apply(v.items,[...v.attempts,{id:'quiz-group-check',kind:'quiz',at:new Date(Date.now()+2000).toISOString(),ids:[id],answers:{[id]:wrong},correct:0}]);},{id,wrong});
 assert.equal(await p.locator(`#group-question-${id} .incorrect`).getAttribute('data-key'),wrong);
 const saved=await p.evaluate(()=>CourseState.read());
 await p.locator(`#group-question-${id} [data-action="retryGroupQuestion"]`).click();
 await p.evaluate(()=>CourseState.scope('dau-thau-430:v1:user:inline-test'));await open(g.id);assert.equal(await p.locator('.group-question-card .feedback').count(),0,'new account sees no prior answer');
 await p.evaluate(v=>{localStorage.setItem('dau-thau-430:v1:user:restore-test',JSON.stringify(v));CourseState.scope('dau-thau-430:v1:user:restore-test');},saved);await open(g.id);assert.equal(await p.locator(`#group-question-${id} .incorrect`).count(),1,'account restore resets transient retry');
 await p.evaluate(()=>{const v=CourseState.read();v.mode='lessons';v.current=112;localStorage.setItem('dau-thau-430:v1',JSON.stringify(v));});await p.reload();await p.waitForFunction(()=>!!CourseState);await open(g.id);assert.equal(await p.locator(`#group-question-${id} .incorrect`).count(),1,'answers survive reload');
 // Group quiz uses original IDs; unsubmitted answers do not change study results.
 await p.locator('[data-action="quizGroup"][data-size="5"]').click();const sess=await p.evaluate(()=>CourseState.read().session);assert.equal(sess.ids.length,5);assert(sess.ids.every(id=>g.questionIds.includes(id)));await p.locator('[data-action="quizAnswer"]').first().click();assert.equal((await p.evaluate(()=>CourseState.read())).attempts.length,saved.attempts.length);p.once('dialog',d=>d.accept());await p.locator('[data-action="discardQuiz"]').click();
 await open(g.id);
 for(const width of [320,390,768,1440]){await p.setViewportSize({width,height:900});assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow '+width);}
 await p.setViewportSize({width:390,height:844});await p.locator(`#group-question-${id}`).scrollIntoViewIfNeeded();await p.screenshot({path:output+'/inline-group-mobile.png'});await p.locator('#themeToggle').click();await p.locator(`#group-question-${id}`).scrollIntoViewIfNeeded();assert.equal(await p.evaluate(()=>document.documentElement.dataset.theme),'dark');await p.screenshot({path:output+'/inline-group-dark.png'});
 await p.setViewportSize({width:1440,height:1000});await p.locator(`#group-question-${id}`).scrollIntoViewIfNeeded();await p.screenshot({path:output+'/inline-group-desktop.png'});
 assert.deepEqual(errors,[]);await browser.close();console.log(JSON.stringify({groups:groups.length,questions:total,continuousAnswers:true,sharedMainProgress:true,retryWithoutErasingHistory:true,reloadAndAccountIsolation:true,cloudAndQuizResults:true,mobileAndDark:true,errors}));
})().catch(e=>{console.error(e);process.exit(1)});
