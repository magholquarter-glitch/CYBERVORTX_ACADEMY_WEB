/* CYBERVORTX ACADEMY — frontend only. Never place a service_role key here. */
const SUPABASE_URL = 'PASTE_SUPABASE_PROJECT_URL_HERE';
const SUPABASE_ANON_KEY = 'PASTE_SUPABASE_PUBLISHABLE_OR_ANON_KEY_HERE';

const $ = (id) => document.getElementById(id);
const authView = $('authView'), appView = $('appView');
let db = null, currentUser = null, currentProfile = null, activeCourse = null;
const configured = !SUPABASE_URL.includes('PASTE_') && !SUPABASE_ANON_KEY.includes('PASTE_');
if (configured && window.supabase) db = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

$('year').textContent = new Date().getFullYear();
function toast(message) { const el=$('toast'); el.textContent=message; el.classList.add('show'); setTimeout(()=>el.classList.remove('show'),2800); }
function showMessage(message, good=false) { const el=$('loginMessage'); el.textContent=message; el.style.color=good?'var(--green)':'var(--danger)'; }
function escapeHtml(value='') { return String(value).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function isStaff(){ return ['owner','admin'].includes(currentProfile?.role); }

$('loginForm').addEventListener('submit', async (event)=>{
  event.preventDefault();
  if(!db){showMessage('Add your Supabase URL and publishable/anon key in script.js first.');return;}
  const email=$('email').value.trim(), password=$('password').value;
  const button=event.submitter; button.disabled=true; button.textContent='Signing in…';
  const {data,error}=await db.auth.signInWithPassword({email,password});
  button.disabled=false; button.innerHTML='Sign in <span>→</span>';
  if(error){showMessage(error.message);return;}
  currentUser=data.user; await loadProfileAndApp();
});

$('logoutBtn').addEventListener('click', async()=>{if(db) await db.auth.signOut(); currentUser=null;currentProfile=null;activeCourse=null;appView.classList.add('hidden');authView.classList.remove('hidden');$('logoutBtn').classList.add('hidden');$('lessonPanel').classList.add('hidden');$('loginForm').reset();showMessage('');});

async function loadProfileAndApp(){
  const {data,error}=await db.from('profiles').select('id,username,role').eq('id',currentUser.id).single();
  if(error){showMessage('Could not load your account profile: '+error.message);await db.auth.signOut();return;}
  currentProfile=data; authView.classList.add('hidden');appView.classList.remove('hidden');$('logoutBtn').classList.remove('hidden');
  $('roleChip').textContent=(data.role||'student').toUpperCase();$('staffPanel').classList.toggle('hidden',!isStaff());
  await loadCourses();
}

async function loadCourses(){
  const {data,error}=await db.from('courses').select('*').order('id',{ascending:true});
  if(error){toast(error.message);return;}
  $('courseCount').textContent=`${data.length} course${data.length===1?'':'s'}`;
  const icons=['⌘','</>','⌬','◈','◇'];
  $('courseGrid').innerHTML=data.length?data.map((c,i)=>`<article class="course-card"><div class="course-icon">${icons[i%icons.length]}</div><h3>${escapeHtml(c.title)}</h3><p>${escapeHtml(c.description||'Explore lessons and build practical skills.')}</p><div class="course-actions"><button class="btn btn-outline" data-open-course="${c.id}">View lessons</button>${isStaff()?`<button class="btn btn-outline" data-delete-course="${c.id}">Delete</button>`:''}</div></article>`).join(''):'<div class="empty">No published courses yet.</div>';
  document.querySelectorAll('[data-open-course]').forEach(b=>b.addEventListener('click',()=>openCourse(b.dataset.openCourse)));
  document.querySelectorAll('[data-delete-course]').forEach(b=>b.addEventListener('click',()=>deleteCourse(b.dataset.deleteCourse)));
}

$('courseForm').addEventListener('submit',async e=>{e.preventDefault();if(!isStaff())return;const title=$('courseTitle').value.trim(),description=$('courseDescription').value.trim();const {error}=await db.from('courses').insert({title,description,published:true});if(error){toast(error.message);return;}$('courseForm').reset();toast('Course added');await loadCourses();});
async function deleteCourse(id){if(!isStaff()||!confirm('Delete this course and its lessons?'))return;const {error}=await db.from('courses').delete().eq('id',id);if(error){toast(error.message);return;}toast('Course deleted');$('lessonPanel').classList.add('hidden');await loadCourses();}

async function openCourse(id){activeCourse=id;const {data:course,error:ce}=await db.from('courses').select('id,title').eq('id',id).single();if(ce){toast(ce.message);return;} $('lessonCourseTitle').textContent=course.title;$('lessonPanel').classList.remove('hidden');$('lessonForm').classList.toggle('hidden',!isStaff());const {data,error}=await db.from('lessons').select('*').eq('course_id',id).order('position',{ascending:true}).order('id',{ascending:true});if(error){toast(error.message);return;}
  $('lessonList').innerHTML=data.length?data.map(l=>`<div class="lesson-item"><div><h3>${escapeHtml(l.title)}</h3><p>${escapeHtml(l.content||'')}</p></div><div class="lesson-links">${l.video_url?`<a href="${escapeHtml(l.video_url)}" target="_blank" rel="noopener">Open video ↗</a>`:''}${l.pdf_url?`<a href="${escapeHtml(l.pdf_url)}" target="_blank" rel="noopener">Open PDF ↗</a>`:''}${isStaff()?`<button class="btn btn-outline" data-delete-lesson="${l.id}">Delete</button>`:''}</div></div>`).join(''):'<div class="empty">No lessons available in this course yet.</div>';
  document.querySelectorAll('[data-delete-lesson]').forEach(b=>b.addEventListener('click',()=>deleteLesson(b.dataset.deleteLesson)));
}
$('lessonForm').addEventListener('submit',async e=>{e.preventDefault();if(!isStaff()||!activeCourse)return;const payload={course_id:activeCourse,title:$('lessonTitle').value.trim(),content:$('lessonContent').value.trim(),video_url:$('lessonVideo').value.trim()||null,pdf_url:$('lessonPdf').value.trim()||null,published:true};const {error}=await db.from('lessons').insert(payload);if(error){toast(error.message);return;}$('lessonForm').reset();toast('Lesson added');await openCourse(activeCourse);});
async function deleteLesson(id){if(!isStaff()||!confirm('Delete this lesson?'))return;const {error}=await db.from('lessons').delete().eq('id',id);if(error){toast(error.message);return;}toast('Lesson deleted');await openCourse(activeCourse);}
$('closeLessons').addEventListener('click',()=>$('lessonPanel').classList.add('hidden'));

if(!configured){showMessage('Setup needed: add the Supabase project URL and publishable/anon key in script.js.');}
else if(db){db.auth.getSession().then(({data})=>{if(data.session){currentUser=data.session.user;loadProfileAndApp();}});}
