/* Explanations are study aids; opening one never records a learning interaction. */
let glossaryQuery='',glossaryCategory='',glossaryMatcher=null,glossaryAliases=null,termOpener=null;
const glossaryExtraAliases={
 'N1 N2':['N1','N2'],
 'Loại cấp kết cấu công trình':['cấp công trình','loại kết cấu'],
 'Độc lập về pháp lý và tài chính':['độc lập về pháp lý','độc lập về tài chính'],
 'Doanh thu bình quân năm':['doanh thu bình quân'],
 'Giá trị nghiệm thu':['giá trị đã nghiệm thu','giá trị công việc đã được nghiệm thu'],
 'Ưu đãi trong đấu thầu':['ưu đãi'],
 'Xác nhận chấp thuận được trao hợp đồng':['chấp thuận được trao hợp đồng'],
 'Quy trình 01 / quy trình 02':['quy trình 01','quy trình 02'],
 'Chào giá trực tuyến rút gọn':['chào giá trực tuyến theo quy trình rút gọn'],
 'Chào giá trực tuyến thông thường':['chào giá trực tuyến theo quy trình thông thường'],
 'Mã hiệu nhãn hiệu xuất xứ hãng sản xuất':['ký mã hiệu','nhãn hiệu','xuất xứ','hãng sản xuất'],
 'Thời hiệu áp dụng / thời gian bị cấm':['thời hiệu áp dụng','thời gian bị cấm'],
 'VTV / MISA':['VTV','MISA']
};
function glossaryEntries(){return DATA.glossary||[];}
function glossaryEntry(id){return glossaryEntries().find(t=>t.id===+id);}
function initGlossaryMatcher(){
 if(glossaryMatcher)return;
 glossaryAliases=new Map();
 const skip=new Set(['E-','I II III IV','A B X Y A1 A2']);
 for(const entry of glossaryEntries()){
  if(skip.has(entry.term))continue;
  const aliases=[...entry.term.split(' / '),...(glossaryExtraAliases[entry.term]||[])];
  // Full expansions make abbreviations discoverable in normal Vietnamese prose.
  if(entry.category.startsWith('Viết tắt')&&entry.full.length<95)aliases.push(entry.full.split(' — ')[0]);
  for(const alias of aliases){const key=alias.trim().replace(/\s+/g,' ').toLocaleLowerCase('vi');if(key.length>=2&&!glossaryAliases.has(key))glossaryAliases.set(key,entry.id);}
 }
 const escape=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
 const patterns=[...glossaryAliases.keys()].sort((a,b)=>b.length-a.length).map(s=>escape(s).replace(/\s+/g,'\\s+').replace(/-/g,'-\\s*'));
 glossaryMatcher=new RegExp('(^|[^\\p{L}\\p{N}_])('+patterns.join('|')+')(?=$|[^\\p{L}\\p{N}_])','giu');
}
function glossaryMatches(text){
 initGlossaryMatcher();
 const found=[];
 for(const match of String(text).matchAll(new RegExp(glossaryMatcher.source,glossaryMatcher.flags))){
  const label=match[2],key=label.replace(/-\s+/g,'-').replace(/\s+/g,' ').toLocaleLowerCase('vi'),id=glossaryAliases.get(key);
  if(id)found.push({id,label,index:match.index+match[1].length});
 }
 return found;
}
function glossaryText(text){
 text=String(text??'');let end=0,html='';
 for(const m of glossaryMatches(text)){
  html+=esc(text.slice(end,m.index))+`<button type="button" class="term-link" data-action="glossaryTerm" data-term="${m.id}" aria-haspopup="dialog" title="Giải thích: ${esc(m.label)}">${esc(m.label)}</button>`;
  end=m.index+m.label.length;
 }
 return html+esc(text.slice(end));
}
function questionTerms(q){
 const ids=[...new Set(glossaryMatches(q.prompt+' '+q.options.join(' ')).map(m=>m.id))];
 return ids.length?`<details class="question-terms"><summary>Thuật ngữ trong câu · ${ids.length}</summary><div class="term-chips">${ids.map(id=>`<button type="button" data-action="glossaryTerm" data-term="${id}" aria-haspopup="dialog">${esc(glossaryEntry(id).term)}</button>`).join('')}</div></details>`:'';
}
function termReferences(entry){return entry.questionIds.length?`<div class="term-references"><h3>Gặp trong câu gốc</h3><div class="term-chips">${entry.questionIds.map(id=>`<button type="button" data-action="glossaryQuestion" data-id="${id}">Câu ${id}</button>`).join('')}</div></div>`:'';}
function openTerm(id,opener){
 const entry=glossaryEntry(id);if(!entry)return;
 termOpener=opener;
 const dialog=document.getElementById('termDialog');
 document.getElementById('termTitle').textContent=entry.term;
 document.getElementById('termBody').innerHTML=`<p class="eyebrow">${esc(entry.category)}</p><p class="term-full">${esc(entry.full)}</p><p>${esc(entry.meaning)}</p><h3>Nhớ và phân biệt</h3><p>${esc(entry.memory)}</p>${termReferences(entry)}<p class="small term-source-note">Giải thích hỗ trợ học theo ngữ cảnh bộ câu hỏi. Các điều kiện, hạn mức và thời hạn xem trong câu và văn bản được dẫn.</p><button type="button" class="subtle" data-action="glossaryFull" data-term="${entry.id}">Mở bảng thuật ngữ</button>`;
 if(!dialog.open)dialog.showModal();
}
function closeTerm(){document.getElementById('termDialog').close();}
function glossaryBrowseCard(){return `<section class="panel glossary-entry"><div><h2>Tra cứu thuật ngữ</h2><p class="small">244 mục · Chữ viết tắt, cách hiểu và các khái niệm dễ nhầm.</p></div><button type="button" class="primary" data-action="glossaryBrowse">Mở bảng thuật ngữ</button></section>`;}
function renderGlossary(){
 const entries=glossaryEntries(),categories=[...new Set(entries.map(e=>e.category))];
 $('#view').innerHTML=`<section class="card glossary-view"><div class="toolbar"><span class="badge green">${entries.length} MỤC TRA CỨU</span><button class="subtle" data-mode="lessons">Nhóm kiến thức</button></div><p class="small">Tra chữ viết tắt, giải thích khái niệm và điểm dễ nhầm. Bạn cũng có thể bấm vào các từ có gạch chấm trong đề hoặc phần giải thích để tra ngay tại chỗ.</p><div class="glossary-controls"><label>Tìm thuật ngữ<input id="glossarySearch" type="search" value="${esc(glossaryQuery)}" placeholder="Ví dụ: HSMT, chào giá, bảo đảm…" autocomplete="off"></label><label>Nhóm thuật ngữ<select id="glossaryCategory"><option value="">Tất cả nhóm</option>${categories.map(c=>`<option ${glossaryCategory===c?'selected':''}>${esc(c)}</option>`).join('')}</select></label><button class="subtle" data-action="clearGlossary">Bỏ lọc</button></div><p id="glossaryCount" class="small" role="status" aria-live="polite" aria-atomic="true"></p><div class="glossary-grid">${entries.map(e=>`<article class="glossary-card" data-glossary-id="${e.id}"><p class="eyebrow">${esc(e.category)}</p><h2><button type="button" class="glossary-title" data-action="glossaryTerm" data-term="${e.id}" aria-haspopup="dialog">${esc(e.term)}</button></h2><p class="term-full">${esc(e.full)}</p><p>${esc(e.meaning)}</p><p class="small"><strong>Phân biệt:</strong> ${esc(e.memory)}</p><button type="button" class="textbtn" data-action="glossaryTerm" data-term="${e.id}" aria-haspopup="dialog">Chi tiết & câu gốc</button></article>`).join('')}</div><p id="glossaryEmpty" class="empty" hidden>Chưa có thuật ngữ phù hợp. Thử từ ngắn hơn hoặc bỏ lọc nhóm.</p></section>`;
 updateGlossaryResults();
 $('#glossarySearch').addEventListener('input',e=>{glossaryQuery=e.target.value;updateGlossaryResults();});
 $('#glossaryCategory').addEventListener('change',e=>{glossaryCategory=e.target.value;updateGlossaryResults();});
}
function updateGlossaryResults(){
 const words=normalize(glossaryQuery.trim()).split(/\s+/).filter(Boolean);let count=0;
 for(const card of document.querySelectorAll('[data-glossary-id]')){
  const entry=glossaryEntry(card.dataset.glossaryId),text=normalize([entry.term,entry.full,entry.meaning,entry.memory].join(' '));
  const show=(!glossaryCategory||entry.category===glossaryCategory)&&words.every(w=>text.includes(w));card.hidden=!show;if(show)count++;
 }
 $('#glossaryCount').textContent=`${count} / ${glossaryEntries().length} mục phù hợp`;$('#glossaryEmpty').hidden=count>0;
}
document.getElementById('termDialog').addEventListener('close',()=>{if(termOpener?.isConnected)termOpener.focus({preventScroll:true});else document.getElementById('main').focus({preventScroll:true});termOpener=null;});
