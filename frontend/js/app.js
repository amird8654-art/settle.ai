const $ = id => document.getElementById(id);
let currentMode = "login";
let selectedJob = null;
let currentUser = JSON.parse(localStorage.getItem("bb_user") || "null");
let token = localStorage.getItem("bb_token") || "";
function updateNavigation() {
  const loggedIn = !!(currentUser && token);

  $("loginOpen").textContent = loggedIn ? "Dashboard" : "Log in";
  $("registerOpen").textContent = loggedIn ? "Log out" : "Get started";
  $("heroRegister").textContent = loggedIn ? "Open Dashboard" : "Create free account";
}
function headers(json=true) {
  const h = {};
  if (json) h["Content-Type"] = "application/json";
  if (token) h.Authorization = `Bearer ${token}`;
  return h;
}
async function api(path, options={}) {
  const res = await fetch(`${API_BASE}${path}`, options);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || "Request failed");
  return data;
}
function setSession(data) {
  token = data.token;
  currentUser = data.user;

  localStorage.setItem("bb_token", token);
  localStorage.setItem("bb_user", JSON.stringify(currentUser));

  updateNavigation();
  closeModal("authModal");
  openDashboard();
}
function clearSession() {
  token = "";
  currentUser = null;

  localStorage.removeItem("bb_token");
  localStorage.removeItem("bb_user");

  closeModal("dashboardModal");
  updateNavigation();
}
function openModal(id) { $(id).classList.remove("hidden"); }
function closeModal(id) { $(id).classList.add("hidden"); }
function escapeHtml(s="") { return String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }

function showAuth(mode) {
  currentMode = mode;
  const register = mode === "register";
  $("authTitle").textContent = register ? "Create your account" : "Welcome back";
  $("authSubtitle").textContent = register ? "Start building your next opportunity." : "Sign in to continue your journey.";
  ["nameField","roleField","skillsField","locationField"].forEach(id => $(id).classList.toggle("hidden", !register));
  $("authName").required = register;
  $("authSubmit").textContent = register ? "Create account" : "Log in";
  $("switchAuth").innerHTML = register
    ? 'Already a member? <button type="button" id="switchMode">Log in</button>'
    : 'New to settle.ai? <button type="button" id="switchMode">Create an account</button>';
  $("switchMode").onclick = () => showAuth(register ? "login" : "register");
  $("authMessage").textContent = "";
  $("authPassword").autocomplete = register ? "new-password" : "current-password";
  openModal("authModal");
}
async function loadJobs() {
  const q = encodeURIComponent($("searchQ").value.trim());
  const loc = encodeURIComponent($("searchLocation").value.trim());
  const type = encodeURIComponent($("searchType").value);
  $("jobGrid").innerHTML = '<div class="empty">Loading opportunities…</div>';
  try {
    const jobs = await api(`/jobs?q=${q}&location=${loc}&type=${type}`);
    $("jobGrid").innerHTML = jobs.length ? jobs.map(jobCard).join("") : '<div class="empty">No jobs found. Try changing your search.</div>';
    document.querySelectorAll("[data-apply]").forEach(b => b.onclick = () => startApply(b.dataset.apply, b.dataset.title));
  } catch (e) {
    $("jobGrid").innerHTML = '<div class="empty">Could not connect to the server. Start the backend and refresh.</div>';
    $("jobNotice").textContent = e.message; $("jobNotice").classList.remove("hidden");
  }
}
function jobCard(j) {
  const skills = (j.skills || []).slice(0,4).map(s => `<span>${escapeHtml(s)}</span>`).join("");
  return `<article class="job-card"><div class="job-company">${escapeHtml(j.company)}</div><h3>${escapeHtml(j.title)}</h3><div class="job-meta"><span>⌖ ${escapeHtml(j.location)}</span><span>◷ ${escapeHtml(j.type)}</span></div><p class="job-desc">${escapeHtml((j.description||"").slice(0,135))}${(j.description||"").length>135?"…":""}</p><div class="tags">${skills}</div><div class="job-bottom"><b>${escapeHtml(j.salary || "Salary not disclosed")}</b><button class="btn btn-primary" data-apply="${j._id}" data-title="${escapeHtml(j.title)}">Apply now →</button></div></article>`;
}
function startApply(id, title) {
  if (!currentUser) return showAuth("login");
  if (currentUser.role !== "jobseeker") return alert("Only job seeker accounts can apply.");
  selectedJob = id; $("applyJobId").value = id; $("applyJobTitle").textContent = title;
  $("applyMessage").textContent = ""; $("applyForm").reset(); $("applyJobId").value = id;
  openModal("applyModal");
}
$("applyForm").onsubmit = async e => {
  e.preventDefault();
  const file = $("resumeFile").files[0];
  if (!file) return;
  if (file.size > 2*1024*1024) return $("applyMessage").textContent = "File must be 2 MB or smaller.";
  const fd = new FormData();
  fd.append("jobId", $("applyJobId").value); fd.append("resume", file); fd.append("coverLetter", $("coverLetter").value);
  try {
    const data = await api("/applications/apply", {method:"POST", headers:headers(false), body:fd});
    $("applyMessage").style.color = "green"; $("applyMessage").textContent = data.message;
    setTimeout(() => closeModal("applyModal"), 1100);
  } catch(err) { $("applyMessage").style.color="#b33"; $("applyMessage").textContent=err.message; }
};
$("authForm").onsubmit = async e => {
  e.preventDefault(); $("authMessage").textContent = "Please wait…";
  try {
    let data;
    if (currentMode === "register") {
      data = await api("/auth/register", {method:"POST", headers:headers(), body:JSON.stringify({
        name:$("authName").value, email:$("authEmail").value, password:$("authPassword").value,
        role:$("authRole").value, skills:$("authSkills").value, location:$("authLocation").value
      })});
    } else data = await api("/auth/login", {method:"POST", headers:headers(), body:JSON.stringify({email:$("authEmail").value,password:$("authPassword").value})});
    setSession(data);
  } catch(err) { $("authMessage").textContent = err.message; }
};

async function openDashboard() {
  if (!currentUser) return;
  $("dashTitle").textContent = `${currentUser.role[0].toUpperCase()+currentUser.role.slice(1)} dashboard`;
  $("dashWelcome").textContent = `Welcome, ${currentUser.name}.`;
  openModal("dashboardModal");
  const root = $("dashContent");
  root.innerHTML = '<div class="empty">Loading your workspace…</div>';
  try {
    if (currentUser.role === "jobseeker") await seekerDashboard(root);
    else if (currentUser.role === "employer") await employerDashboard(root);
    else await adminDashboard(root);
  } catch(e) { root.innerHTML = `<div class="notice">${escapeHtml(e.message)}</div>`; }
}
async function seekerDashboard(root) {
  const apps = await api("/applications/my", {headers:headers(false)});
  root.innerHTML = `<div class="dash-grid"><div class="dash-stat"><b>${apps.length}</b><span>Applications submitted</span></div><div class="dash-stat"><b>${apps.filter(a=>a.status==="Shortlisted").length}</b><span>Shortlisted</span></div><div class="dash-stat"><b>${apps.filter(a=>a.status==="Hired").length}</b><span>Hired</span></div></div>
  <div class="dash-panel"><h3>AI job matching</h3><p class="muted">Compare your profile skills with currently open positions. Add skills to your profile during registration for better matches.</p><button class="btn btn-primary" id="runMatch">Find my matches ✦</button><div id="matchOutput"></div></div>
  <div class="dash-panel"><h3>My applications</h3>${apps.length?`<table class="dash-table"><thead><tr><th>Position</th><th>Company</th><th>Applied</th><th>Status</th></tr></thead><tbody>${apps.map(a=>`<tr><td>${escapeHtml(a.job?.title||"Removed job")}</td><td>${escapeHtml(a.job?.company||"—")}</td><td>${new Date(a.createdAt).toLocaleDateString()}</td><td><span class="status">${escapeHtml(a.status)}</span></td></tr>`).join("")}</tbody></table>`:"<p>You haven't applied to any jobs yet.</p>"}</div>`;
  $("runMatch").onclick = async () => {
    const out=$("matchOutput"); out.innerHTML="<p>Finding matches…</p>";
    try {
      const [jobs, result] = await Promise.all([
        api("/jobs"),
        Promise.resolve(null)
      ]);
      const match = await fetch(`${AI_BASE}/match`, {method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({skills:currentUser.skills||[],jobs:jobs.map(j=>({id:j._id,title:j.title,description:j.description,skills:j.skills}))})});
      if(!match.ok) throw new Error("AI service unavailable");
      const data=await match.json();
      const byId=new Map(jobs.map(j=>[j._id,j]));
      out.innerHTML=data.matches.slice(0,8).map(m=>{const j=byId.get(m.jobId);return j?`<div class="match-result"><span>${escapeHtml(j.title)} · ${escapeHtml(j.company)}</span><b>${m.score}% match</b></div>`:"";}).join("") || "<p>No matching jobs yet. Add skills to your profile.</p>";
    } catch(e) { out.innerHTML=`<p class="form-message">${escapeHtml(e.message)}. Check that the Python AI service is running.</p>`; }
  };
}
async function employerDashboard(root) {
  const jobs=await api("/jobs/mine",{headers:headers(false)});
  root.innerHTML=`<div class="dash-grid"><div class="dash-stat"><b>${jobs.length}</b><span>Your job listings</span></div><div class="dash-stat"><b>${jobs.filter(j=>j.isApproved).length}</b><span>Published jobs</span></div><div class="dash-stat"><b>—</b><span>Manage applicants below</span></div></div>
  <div class="dash-panel"><h3>Post a new opportunity</h3><form id="jobForm" class="dash-form">
  <label>Job title<input name="title" required placeholder="Python Developer"></label><label>Company<input name="company" required placeholder="Company name"></label>
  <label>Location<input name="location" required placeholder="Jamshedpur / Remote"></label><label>Job type<select name="type"><option>Full-time</option><option>Part-time</option><option>Internship</option><option>Contract</option><option>Remote</option></select></label>
  <label>Salary range<input name="salary" placeholder="₹3–5 LPA"></label><label>Required skills (comma separated)<input name="skills" placeholder="Python, SQL, Git"></label>
  <label class="wide">Description<textarea name="description" required rows="4" placeholder="Describe the role and responsibilities…"></textarea></label>
  <div class="wide"><button class="btn btn-primary">Publish job</button><span class="form-message" id="jobFormMessage"></span></div></form></div>
  <div class="dash-panel"><h3>Your listings</h3><div id="employerJobs">${jobs.length?jobs.map(j=>`<div class="match-result"><span><b>${escapeHtml(j.title)}</b> · ${escapeHtml(j.company)}</span><span class="inline-actions"><button class="btn btn-light" data-applicants="${j._id}">Applicants</button><button class="btn btn-outline" data-delete="${j._id}">Delete</button></span></div>`).join(""):"No jobs posted yet."}</div><div id="applicantOutput"></div></div>`;
  $("jobForm").onsubmit=async e=>{e.preventDefault();const form=Object.fromEntries(new FormData(e.target));try{await api("/jobs",{method:"POST",headers:headers(),body:JSON.stringify(form)});await employerDashboard(root);}catch(err){$("jobFormMessage").textContent=err.message;}};
  root.querySelectorAll("[data-applicants]").forEach(b=>b.onclick=async()=>{try{const apps=await api(`/applications/job/${b.dataset.applicants}`,{headers:headers(false)});$("applicantOutput").innerHTML=`<h3>Applicants</h3>${apps.length?apps.map(a=>`<div class="match-result"><span><b>${escapeHtml(a.applicant?.name||"Applicant")}</b><br>${escapeHtml(a.applicant?.email||"")} · <a href="${API_BASE.replace("/api","")}${a.resumePath}" target="_blank" rel="noopener">Resume</a></span><span class="inline-actions"><select data-status="${a._id}"><option ${a.status==="Applied"?"selected":""}>Applied</option><option ${a.status==="Shortlisted"?"selected":""}>Shortlisted</option><option ${a.status==="Rejected"?"selected":""}>Rejected</option><option ${a.status==="Hired"?"selected":""}>Hired</option></select><button class="btn btn-light" data-save="${a._id}">Save</button></span></div>`).join(""):"No applicants yet."}`;root.querySelectorAll("[data-save]").forEach(s=>s.onclick=async()=>{const id=s.dataset.save;const status=root.querySelector(`[data-status="${id}"]`).value;try{await api(`/applications/${id}/status`,{method:"PATCH",headers:headers(),body:JSON.stringify({status})});s.textContent="Saved";}catch(err){alert(err.message);}});}catch(err){alert(err.message);}});
  root.querySelectorAll("[data-delete]").forEach(b=>b.onclick=async()=>{if(confirm("Delete this job listing?")){try{await api(`/jobs/${b.dataset.delete}`,{method:"DELETE",headers:headers(false)});await employerDashboard(root);}catch(err){alert(err.message);}}});
}
async function adminDashboard(root) {
  const [stats,users,jobs]=await Promise.all([
    api("/admin/stats",{headers:headers(false)}),api("/admin/users",{headers:headers(false)}),api("/admin/jobs",{headers:headers(false)})
  ]);
  root.innerHTML=`<div class="dash-grid"><div class="dash-stat"><b>${stats.users}</b><span>Total users</span></div><div class="dash-stat"><b>${stats.jobs}</b><span>Total jobs</span></div><div class="dash-stat"><b>${stats.applications}</b><span>Applications</span></div></div>
  <div class="dash-panel"><h3>Users</h3><table class="dash-table"><thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Action</th></tr></thead><tbody>${users.map(u=>`<tr><td>${escapeHtml(u.name)}</td><td>${escapeHtml(u.email)}</td><td>${escapeHtml(u.role)}</td><td>${u.role!=="admin"?`<button class="btn btn-outline" data-userdel="${u._id}">Delete</button>`:"Admin"}</td></tr>`).join("")}</tbody></table></div>
  <div class="dash-panel"><h3>All job listings</h3>${jobs.map(j=>`<div class="match-result"><span>${escapeHtml(j.title)} · ${escapeHtml(j.company)} · ${escapeHtml(j.employer?.name||"")}</span><span>${j.isApproved?"Published":"Pending"}</span></div>`).join("")}</div>`;
  root.querySelectorAll("[data-userdel]").forEach(b=>b.onclick=async()=>{if(confirm("Delete this user account?")){await api(`/admin/users/${b.dataset.userdel}`,{method:"DELETE",headers:headers(false)});await adminDashboard(root);}});
}

$("loginOpen").onclick = () => {
  if (currentUser && token) openDashboard();
  else showAuth("login");
};

$("registerOpen").onclick = () => {
  if (currentUser && token) clearSession();
  else showAuth("register");
};

$("heroRegister").onclick = () => {
  if (currentUser && token) openDashboard();
  else showAuth("register");
};
$("modalClose").onclick=()=>closeModal("authModal");$("applyClose").onclick=()=>closeModal("applyModal");$("dashClose").onclick=()=>closeModal("dashboardModal");
$("logoutBtn").onclick=clearSession;$("searchBtn").onclick=loadJobs;$("refreshJobs").onclick=loadJobs;
$("menuBtn").onclick=()=>$("nav").classList.toggle("open");
$("searchQ").addEventListener("keydown",e=>{if(e.key==="Enter")loadJobs();});
updateNavigation();
loadJobs();
if(currentUser && token) openDashboard();
