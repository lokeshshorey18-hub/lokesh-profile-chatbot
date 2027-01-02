/* Add <script src="lokesh-chatbot-dual-mode.js"></script> immediately before </body>
   in your EXISTING index.html. Keep your current page and all its scripts intact. */
(()=>{
'use strict';
const API='https://lokesh-ai-chatbot.lokesh-shorey18.workers.dev/chat';
const form=document.getElementById('chatForm'), input=document.getElementById('question'), log=document.getElementById('log');
if(!form||!input||!log){console.error('Dual-mode chatbot: expected #chatForm, #question and #log');return;}
const style=document.createElement('style');style.textContent=`#modePicker{margin:10px 8px;padding:12px;border:1px solid #e4bf77;border-radius:12px;background:#213950;color:white}#modePicker button{margin:6px 6px 0 0;border:1px solid #e4bf77;border-radius:9px;padding:9px 12px;background:#edc778;color:#15283c;font-weight:700;cursor:pointer}#modePicker button:disabled{opacity:.5}#usageLine{font-size:12px;line-height:1.5;margin:8px 10px;color:#e7d8b6;white-space:pre-wrap}#modePicker p{margin:4px 0 8px;font-size:13px}`;document.head.appendChild(style);
const picker=document.createElement('div');picker.id='modePicker';picker.hidden=true;
picker.innerHTML='<p id="modeQuestion"></p><button type="button" id="smartChoice">Smart Search · No AI tokens</button><button type="button" id="aiChoice">AI Search</button>';
form.parentNode.insertBefore(picker,form);
const usage=document.createElement('div');usage.id='usageLine';usage.setAttribute('aria-live','polite');usage.textContent='AI allowance remaining: unavailable · Smart Search uses no AI tokens.';form.parentNode.insertBefore(usage,form);
let pending='',busy=false,totalUsed=0;
function bubble(text,who='bot'){const b=document.createElement('div');b.className='bubble '+who;b.textContent=text;log.appendChild(b);log.scrollTop=log.scrollHeight;}
function smart(q){const t=q.toLowerCase();const chapters=typeof window.chapters!=='undefined'?window.chapters:[];
const facts=[[/\b(fis|fintech)\b/, 'At FIS Global, Lokesh leads five writers, creates fintech documentation and AI-ready content, and supported the Concierge AI chatbot. He received the FIS Innovate Award in 2025.'],[/\b(dell|emc)\b/,'At Dell EMC, Lokesh progressed from technical support to technical content leadership, working on server documentation, DITA and team coaching.'],[/\bvera\b/,'At VERA Security, Lokesh owned documentation for a cloud security product and rebuilt its Help portal in MadCap Flare.'],[/\bamdocs\b/,'At Amdocs, Lokesh documented six OSS telecom products and REST APIs, and received Star of the Month in 2023.'],[/\b(ai|llm|chatbot)\b/,'Lokesh has worked on AI-ready content, prompt engineering and human review of LLM responses for the Concierge AI chatbot.'],[/\b(contact|phone|mobile|linkedin)\b/,'Phone: +91 99144 44093. LinkedIn: https://in.linkedin.com/in/lokesh-shorey-122b9911a'],[/\b(education|university|degree)\b/,'Lokesh earned a B.Tech from Punjabi University.'],[/\b(tool|software|skills)\b/,'Tools include MadCap Flare, FrameMaker, MindTouch, Jira, Confluence, Git, Jenkins, Swagger/OpenAPI, Postman and Power BI.'],[/\b(award|recognition)\b/,'Awards include FIS Innovate (2025), Amdocs Star of the Month (2023), and Dell EMC awards (2015, 2017, 2018).'],[/\b(experience|career|years)\b/,'Lokesh has 13 years and 1 month of experience, including about 10 years in documentation, across Dell EMC, VERA Security, Amdocs and FIS Global.']];
return (facts.find(([r])=>r.test(t))||[])[1]||'I can answer questions about Lokesh’s experience, employers, tools, AI work, awards, education and contact details. For a more detailed synthesis, select AI Search.';}
function close(){picker.hidden=true;pending='';}
function choose(q){if(busy)return;pending=q;picker.querySelector('#modeQuestion').textContent='Question: '+q+'\nChoose how to answer. Remaining AI allowance: not available from the API.';picker.hidden=false;}
form.addEventListener('submit',e=>{e.preventDefault();e.stopImmediatePropagation();const q=input.value.trim();if(!q||busy)return;input.value='';bubble(q,'user');choose(q);},true);
// Capture click on existing suggested questions, which previously called the AI directly.
document.querySelectorAll('[data-q]:not(#jdopen)').forEach(el => {
  el.addEventListener('click', e => {
    e.preventDefault();
    e.stopImmediatePropagation();

    const q = el.dataset.q;

    if (q) {
      bubble(q, 'user');
      choose(q);
    }
  }, true);
});picker.querySelector('#smartChoice').addEventListener('click',()=>{if(!pending)return;bubble(smart(pending));usage.textContent='Smart Search: 0 AI tokens consumed. Account-wide AI allowance unchanged (balance unavailable).';close();});
picker.querySelector('#aiChoice').addEventListener('click',async()=>{if(!pending||busy)return;const q=pending;busy=true;picker.querySelectorAll('button').forEach(b=>b.disabled=true);const before=totalUsed;usage.textContent='Before AI search: '+before+' reported tokens used in this browser session. Remaining account allowance: unavailable.';
try{const res=await fetch(API,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:q})});const type=res.headers.get('content-type')||'';if(!type.includes('application/json'))throw Error('Backend returned HTML, not JSON.');const data=await res.json();if(!res.ok)throw Error(data.error||'HTTP '+res.status);bubble(data.reply||'No response received.');const u=data.usage||{};const n=Number.isFinite(u.total_tokens)?u.total_tokens:(Number.isFinite(u.input_tokens)&&Number.isFinite(u.output_tokens)?u.input_tokens+u.output_tokens:null);if(n!==null)totalUsed+=n;usage.textContent='Before: '+before+' reported session tokens used\nThis AI answer: '+(n??'not reported')+' tokens\nAfter: '+totalUsed+' reported session tokens used'+(n===null?' (incomplete)':'')+'\nRemaining account-wide allowance: unavailable.';
}catch(err){bubble('AI Search failed: '+err.message+' Try Smart Search.');usage.textContent='AI usage could not be confirmed. Remaining allowance: unavailable.';}finally{busy=false;picker.querySelectorAll('button').forEach(b=>b.disabled=false);close();}});
})();
