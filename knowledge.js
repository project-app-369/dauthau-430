/* Knowledge guides are author-added; all citations retain the original bank's IDs/pages. */
function originalQuestionUrl(id){const url=new URL(location.href);url.hash='';url.search='';url.searchParams.set('mode','learn');url.searchParams.set('question',id);return url.href;}
function sourceProvenance(q){
 return `<div class="source-provenance" aria-label="Đối chiếu câu hỏi gốc"><span>Câu gốc <strong>${q.id}</strong></span><a href="cau-hoi-goc.pdf#page=${q.page}" target="_blank" rel="noopener">PDF gốc · trang ${q.page}</a><a href="${esc(originalQuestionUrl(q.id))}" target="_blank" rel="noopener">Mở trong ngân hàng gốc</a></div>`;
}
function knowledgeCitations(ids){
 return `<span class="knowledge-citations"><span>Nguồn:</span> ${ids.map(id=>{const q=Q[id-1];return `<a href="cau-hoi-goc.pdf#page=${q.page}" target="_blank" rel="noopener" title="Câu gốc ${q.id}, trang ${q.page} PDF">Câu ${q.id}<span class="sr">, PDF trang ${q.page}</span></a>`;}).join(' ')}</span>`;
}
function knowledgeSection(title,entries,kind='list'){
 const tag=kind==='steps'?'ol':'ul';
 return `<section class="knowledge-section ${kind==='traps'?'knowledge-traps':''}"><h3>${title}</h3><${tag}>${entries.map(entry=>`<li><p>${glossaryText(entry.text)}</p>${knowledgeCitations(entry.questionIds)}</li>`).join('')}</${tag}></section>`;
}
function groupPracticeButtons(group,count){
 const sizes=[...new Set([5,10,20].map(n=>Math.min(n,group.questionIds.length)))];
 return `<div id="group-practice" class="group-practice"><div><h3>Luyện câu hỏi của nhóm</h3><p class="small">${count} câu phù hợp bộ lọc · Tổng nhóm ${group.questionIds.length} câu gốc. Mở câu hỏi hoặc đọc kiến thức chưa tự ghi nhận đã học.</p></div><button class="primary" data-action="startGroup" data-topic="${group.id}" ${count?'':'disabled'}>Bắt đầu ${count} câu phù hợp</button><div class="group-quiz-buttons" aria-label="Ôn luyện trong nhóm">${sizes.map(n=>`<button data-action="quizGroup" data-topic="${group.id}" data-size="${n}">Ôn ${n} câu nhóm</button>`).join('')}</div></div>`;
}
function groupQuestionCatalog(group){
 const qs=group.questionIds.map(id=>Q[id-1]);
 return `<section class="group-question-catalog" id="group-question-list"><h3>Bộ câu hỏi theo nhóm · ${qs.length} câu</h3><p class="small">Chọn đáp án ở từng câu để xem giải thích. Kết quả và tiến độ dùng chung với bộ chính.</p><ol class="group-question-list">${qs.map((q,index)=>groupQuestionCard(q,group,index)).join('')}</ol></section>`;
}
const groupRetryIds=new Set();
function groupSavedAnswer(id){
 let latest=null;
 for(const attempt of S.attempts){if(attempt.ids.includes(id)&&(!latest||attempt.at>=latest.at))latest=attempt;}
 const selected=latest?latest.answers?.[id]:item(id).selected;
 return /^[A-D]$/.test(selected||'')?selected:null;
}
function groupQuestionCard(q,group,index){
 const v=item(q.id),chosen=groupSavedAnswer(q.id),show=!!chosen&&!groupRetryIds.has(q.id);
 return `<li class="group-question-card" id="group-question-${q.id}" data-original-id="${q.id}" data-group-id="${group.id}" data-answered="${show}"><div class="question-head"><div class="group-question-title"><strong>Câu ${index+1} / ${group.questionIds.length}</strong><a class="group-original-id" href="${esc(originalQuestionUrl(q.id))}" title="Mở câu ${q.id} trong bộ chính">Câu gốc ${q.id}</a><span class="badge">${v.learned?'Đã học':'Chưa học'}</span></div>${star(q)}</div><h3 class="qtitle">${glossaryText(q.prompt)}</h3>${questionTerms(q)}${options(q,show?chosen:null,show,'groupAnswer')}${show?feedback(q,chosen):'<p class="small group-answer-hint">Chọn một đáp án để xem giải thích và căn cứ.</p>'}${show?`<div class="qfooter"><span class="small">Kết quả đã lưu cùng bộ chính.</span><button data-action="retryGroupQuestion" data-id="${q.id}">Làm lại</button></div>`:''}</li>`;
}
function refreshGroupQuestion(card,{focus=false}={}){
 const id=+card.dataset.originalId,group=T.find(g=>g.id===card.dataset.groupId),q=Q[id-1];
 if(!group||!q)return;
 card.outerHTML=groupQuestionCard(q,group,group.questionIds.indexOf(id));
 const badge=document.querySelector('.knowledge-guide-top>.badge');
 if(badge)badge.textContent=`${group.questionIds.length} CÂU GỐC · ${group.questionIds.filter(id=>item(id).learned).length} ĐÃ HỌC`;
 if(focus){const target=$(`#group-question-${id} ${focus==='feedback'?'.feedback':'.option'}`);if(focus==='feedback')target?.setAttribute('tabindex','-1');target?.focus({preventScroll:true});}
}
function knowledgeGuide(group,{count=group.questionIds.length,context='lessons'}={}){
 const learned=group.questionIds.filter(id=>item(id).learned).length;
 const historical=group.questionIds.filter(id=>Q[id-1].historical).length;
 return `<article class="card knowledge-guide" data-knowledge-group="${group.id}"><div class="knowledge-guide-top"><button class="subtle" data-action="browseGroups">Tất cả ${T.length} nhóm</button><span class="badge green">${group.questionIds.length} CÂU GỐC · ${learned} ĐÃ HỌC</span></div><p class="eyebrow knowledge-eyebrow">KIẾN THỨC TRƯỚC KHI LUYỆN</p><h2>${esc(group.title)}</h2><p class="knowledge-lead">${esc(group.guide)}</p><div class="knowledge-source-note">${esc(group.sourceNote)}${historical?` Nhóm có ${historical} câu kèm ghi chú phiên bản; xem giải thích của từng câu.`:''}</div><nav class="knowledge-jumps" aria-label="Nội dung nhóm"><a href="#group-summary">Tóm tắt & mẹo nhớ</a><a href="#group-practice">Bắt đầu luyện</a><a href="#group-question-list">Làm ${group.questionIds.length} câu trong nhóm</a></nav><div class="knowledge-grid" id="group-summary">${knowledgeSection('Tóm gọn kiến thức',group.summary)}${knowledgeSection('Quy tắc để nhớ',group.memoryRules)}${knowledgeSection('Điểm neo kiến thức',group.anchors)}${knowledgeSection('Logic để nhớ',group.logic,'steps')}${knowledgeSection('Bẫy thường gặp',group.traps,'traps')}</div>${groupPracticeButtons(group,count)}${groupQuestionCatalog(group)}</article>`;
}
function renderKnowledgeLessons(){
 const selected=T.find(t=>t.id===selectedLesson);
 if(selected){$('#view').innerHTML=knowledgeGuide(selected);return;}
 $('#view').innerHTML=`${glossaryBrowseCard()}<div class="section-label"><span>${T.length} nhóm kiến thức · Đọc trước, luyện sau</span><span>${Q.length} / ${Q.length} câu có nhóm và dẫn chiếu gốc</span></div><p class="knowledge-map-intro">Chọn nhóm để đọc tóm tắt, quy tắc nhớ, điểm neo, logic và bẫy. Làm liên tục các câu ngay trong nhóm; kết quả dùng chung với bộ chính.</p><div class="topic-grid knowledge-group-grid">${T.map(group=>{const learned=group.questionIds.filter(id=>item(id).learned).length;return `<article class="card topic-card" data-group-card="${group.id}"><span class="badge">${group.questionIds.length} câu gốc</span><h3>${esc(group.title)}</h3><p>${esc(group.guide)}</p><div class="progress-track"><span style="width:${learned/group.questionIds.length*100}%"></span></div><p class="small">${learned}/${group.questionIds.length} câu đã học</p><button class="primary" data-action="lesson" data-topic="${group.id}">Đọc kiến thức & câu hỏi</button><button class="subtle" data-action="studyTopic" data-topic="${group.id}">Học theo nhóm này</button></article>`;}).join('')}</div>`;
}
function learningGroupBanner(group){
 return group?`<div class="learning-group-banner"><div><strong>${esc(group.title)}</strong><span class="small">${group.questionIds.length} câu gốc trong nhóm</span></div><button class="subtle" data-action="reviewGroup" data-topic="${group.id}">Xem lại kiến thức & bẫy</button></div>`:`<div class="learning-group-banner"><div><strong>Học theo ${T.length} nhóm kiến thức</strong><span class="small">Chọn nhóm ở bộ lọc để đọc kiến thức trước câu hỏi.</span></div><button class="subtle" data-action="browseGroups">Xem bản đồ ${T.length} nhóm</button></div>`;
}
