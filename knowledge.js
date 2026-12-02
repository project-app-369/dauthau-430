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
 return `<section class="knowledge-section ${kind==='traps'?'knowledge-traps':''}"><h3>${title}</h3><${tag}>${entries.map(entry=>`<li><p>${esc(entry.text)}</p>${knowledgeCitations(entry.questionIds)}</li>`).join('')}</${tag}></section>`;
}
function groupPracticeButtons(group,count){
 const sizes=[...new Set([5,10,20].map(n=>Math.min(n,group.questionIds.length)))];
 return `<div id="group-practice" class="group-practice"><div><h3>Luyện câu hỏi của nhóm</h3><p class="small">${count} câu phù hợp bộ lọc · Tổng nhóm ${group.questionIds.length} câu gốc. Mở câu hỏi hoặc đọc kiến thức chưa tự ghi nhận đã học.</p></div><button class="primary" data-action="startGroup" data-topic="${group.id}" ${count?'':'disabled'}>Bắt đầu ${count} câu phù hợp</button><div class="group-quiz-buttons" aria-label="Ôn luyện trong nhóm">${sizes.map(n=>`<button data-action="quizGroup" data-topic="${group.id}" data-size="${n}">Ôn ${n} câu nhóm</button>`).join('')}</div></div>`;
}
function groupQuestionCatalog(group){
 const qs=group.questionIds.map(id=>Q[id-1]);
 return `<section class="group-question-catalog" id="group-question-list"><h3>Bộ câu hỏi theo nhóm · ${qs.length} câu gốc</h3><p class="small">Giữ nguyên số câu, nội dung và đáp án của ngân hàng. Mỗi câu dẫn đến đúng trang PDF; có thể mở riêng câu đó trong ngân hàng đầy đủ để đối chiếu.</p><ol class="group-question-list">${qs.map(q=>`<li data-original-id="${q.id}"><div class="group-question-title"><strong>Câu gốc ${q.id}</strong><span class="badge">${item(q.id).learned?'Đã học':'Chưa học'}</span></div><p>${esc(q.prompt)}</p>${sourceProvenance(q)}<div class="group-question-actions"><button class="subtle" data-action="groupQuestion" data-topic="${group.id}" data-id="${q.id}">Luyện câu ${q.id} trong nhóm</button><details class="source-explanation"><summary>Đọc giải thích nguồn</summary><p>${esc(q.explanation)}</p>${references(q)}</details></div></li>`).join('')}</ol></section>`;
}
function knowledgeGuide(group,{count=group.questionIds.length,context='lessons'}={}){
 const learned=group.questionIds.filter(id=>item(id).learned).length;
 const historical=group.questionIds.filter(id=>Q[id-1].historical).length;
 return `<article class="card knowledge-guide" data-knowledge-group="${group.id}"><div class="knowledge-guide-top"><button class="subtle" data-action="browseGroups">Tất cả ${T.length} nhóm</button><span class="badge green">${group.questionIds.length} CÂU GỐC · ${learned} ĐÃ HỌC</span></div><p class="eyebrow knowledge-eyebrow">KIẾN THỨC TRƯỚC KHI LUYỆN</p><h2>${esc(group.title)}</h2><p class="knowledge-lead">${esc(group.guide)}</p><div class="knowledge-source-note">${esc(group.sourceNote)}${historical?` Nhóm có ${historical} câu kèm ghi chú phiên bản; xem giải thích của từng câu.`:''}</div><nav class="knowledge-jumps" aria-label="Nội dung nhóm"><a href="#group-summary">Tóm tắt & mẹo nhớ</a><a href="#group-practice">Bắt đầu luyện</a><a href="#group-question-list">Đối chiếu ${group.questionIds.length} câu gốc</a></nav><div class="knowledge-grid" id="group-summary">${knowledgeSection('Tóm gọn kiến thức',group.summary)}${knowledgeSection('Quy tắc để nhớ',group.memoryRules)}${knowledgeSection('Điểm neo kiến thức',group.anchors)}${knowledgeSection('Logic để nhớ',group.logic,'steps')}${knowledgeSection('Bẫy thường gặp',group.traps,'traps')}</div>${groupPracticeButtons(group,count)}${groupQuestionCatalog(group)}</article>`;
}
function renderKnowledgeLessons(){
 const selected=T.find(t=>t.id===selectedLesson);
 if(selected){$('#view').innerHTML=knowledgeGuide(selected);return;}
 $('#view').innerHTML=`<div class="section-label"><span>${T.length} nhóm kiến thức · Đọc trước, luyện sau</span><span>${Q.length} / ${Q.length} câu có nhóm và dẫn chiếu gốc</span></div><p class="knowledge-map-intro">Chọn nhóm để đọc tóm tắt, quy tắc nhớ, điểm neo, logic và bẫy. Mỗi nhóm chứa danh sách câu gốc để kiểm chứng trước khi bắt đầu luyện.</p><div class="topic-grid knowledge-group-grid">${T.map(group=>{const learned=group.questionIds.filter(id=>item(id).learned).length;return `<article class="card topic-card" data-group-card="${group.id}"><span class="badge">${group.questionIds.length} câu gốc</span><h3>${esc(group.title)}</h3><p>${esc(group.guide)}</p><div class="progress-track"><span style="width:${learned/group.questionIds.length*100}%"></span></div><p class="small">${learned}/${group.questionIds.length} câu đã học</p><button class="primary" data-action="lesson" data-topic="${group.id}">Đọc kiến thức & câu hỏi</button><button class="subtle" data-action="studyTopic" data-topic="${group.id}">Học theo nhóm này</button></article>`;}).join('')}</div>`;
}
function learningGroupBanner(group){
 return group?`<div class="learning-group-banner"><div><strong>${esc(group.title)}</strong><span class="small">${group.questionIds.length} câu gốc trong nhóm</span></div><button class="subtle" data-action="reviewGroup" data-topic="${group.id}">Xem lại kiến thức & bẫy</button></div>`:`<div class="learning-group-banner"><div><strong>Học theo ${T.length} nhóm kiến thức</strong><span class="small">Chọn nhóm ở bộ lọc để đọc kiến thức trước câu hỏi.</span></div><button class="subtle" data-action="browseGroups">Xem bản đồ ${T.length} nhóm</button></div>`;
}
