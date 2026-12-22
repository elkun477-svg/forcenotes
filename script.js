(function(){
  var toggle = document.getElementById('menuToggle');
  var menu = document.getElementById('mobile-menu');
  if(toggle && menu){
    toggle.addEventListener('click', function(){
      var open = menu.classList.toggle('open');
      document.documentElement.classList.toggle('menu-open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    menu.querySelectorAll('a').forEach(function(a){
      a.addEventListener('click', function(){
        menu.classList.remove('open');
        document.documentElement.classList.remove('menu-open');
        toggle.setAttribute('aria-expanded','false');
      });
    });
  }

  var form = document.getElementById('subForm');
  var confirmEl = document.getElementById('subConfirm');
  if(form){
    var cfg = window.FN_CONFIG || {};
    var note = document.querySelector('.sub-note');
    function showDone(msg){
      if(msg && confirmEl){ confirmEl.lastChild.textContent = ' ' + msg; }
      confirmEl.classList.add('show');
      form.reset();
    }
    function viaMail(email){
      var to = cfg.subscribeEmail || '';
      var url = 'mailto:' + to + '?subject=' + encodeURIComponent('Subscribe me to ForceNotes') + '&body=' + encodeURIComponent('Please add this address to the weekly notes list: ' + email);
      window.location.href = url;
      showDone('Your email app should open with a ready-to-send message. Press send to finish subscribing.');
    }
    if(cfg.subscribeMode === 'mailto' && note){ note.textContent = 'Subscribing opens an email to the author. One click to unsubscribe.'; }
    form.addEventListener('submit', function(e){
      e.preventDefault();
      var emailInput = document.getElementById('subEmail');
      if(!emailInput.value || !emailInput.checkValidity()) return;
      var email = emailInput.value;
      if(cfg.subscribeMode === 'mailto'){ viaMail(email); return; }
      if(cfg.subscribeMode === 'endpoint' && cfg.subscribeEndpoint){
        fetch(cfg.subscribeEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify({ email: email }) })
          .then(function(r){ if(!r.ok) throw new Error('bad'); showDone(); })
          .catch(function(){ viaMail(email); });
        return;
      }
      var body = new URLSearchParams(new FormData(form)).toString();
      fetch('/', { method: 'POST', headers: {'Content-Type': 'application/x-www-form-urlencoded'}, body: body })
        .then(function(r){ if(!r.ok) throw new Error('bad'); showDone(); })
        .catch(function(){ viaMail(email); });
    });
  }
})();

var SEARCH_INDEX = [
  {title:"ForceNotes home", page:"Home", url:"index.html"},
  {title:"Salesforce interview questions", page:"Interview Prep", url:"interview-questions.html"},
  {title:"Try it yourself: HTML, CSS and JavaScript playground", page:"Playground", url:"playground.html"},
  {title:"Apex design patterns and SOLID principles", page:"Design patterns", url:"design-patterns.html"},
  {title:"SOLID principles with Apex examples", page:"Design patterns", url:"design-patterns.html#solid"},
  {title:"Singleton pattern in Apex", page:"Design patterns", url:"design-patterns.html#singleton"},
  {title:"Factory pattern in Apex", page:"Design patterns", url:"design-patterns.html#factory"},
  {title:"Builder pattern in Apex", page:"Design patterns", url:"design-patterns.html#builder"},
  {title:"Strategy pattern in Apex", page:"Design patterns", url:"design-patterns.html#strategy"},
  {title:"Observer pattern in Apex", page:"Design patterns", url:"design-patterns.html#observer"},
  {title:"Decorator pattern in Apex", page:"Design patterns", url:"design-patterns.html#decorator"},
  {title:"Facade pattern in Apex", page:"Design patterns", url:"design-patterns.html#facade"},
  {title:"Trigger handler pattern", page:"Design patterns", url:"design-patterns.html#trigger-handler"},
  {title:"Unit of Work pattern", page:"Design patterns", url:"design-patterns.html#unit-of-work"},
  {title:"Ask the ForceNotes assistant (live web research)", page:"Assistant", url:"index.html#ask"},
  {title:"Salesforce certification practice", page:"Certifications", url:"certifications.html"},
  {title:"Platform Administrator practice questions and mock exam", page:"Certifications", url:"certifications.html#admin"},
  {title:"Platform App Builder practice questions and mock exam", page:"Certifications", url:"certifications.html#appbuilder"},
  {title:"Platform Developer I practice questions and mock exam", page:"Certifications", url:"certifications.html#pd1"},
  {title:"JavaScript Developer practice questions and mock exam", page:"Certifications", url:"certifications.html#jsdev"},
  {title:"Platform Developer II practice questions and mock exam", page:"Certifications", url:"certifications.html#pd2"},
  {title:"Agentforce Sales Consultant (Sales Cloud Consultant) practice questions", page:"Certifications", url:"certifications.html#sales"},
  {title:"Agentforce Service Consultant (Service Cloud Consultant) practice questions", page:"Certifications", url:"certifications.html#service"},
  {title:"Agentforce Specialist practice questions and mock exam", page:"Certifications", url:"certifications.html#agentforce"},
  {title:"Business Analyst practice questions and mock exam", page:"Certifications", url:"certifications.html#ba"},
  {title:"Salesforce cheat sheets", page:"Cheat sheets", url:"cheat-sheets.html"},
  {title:"Governor limits cheat sheet", page:"Cheat sheets", url:"cheat-sheets.html#limits"},
  {title:"SOQL syntax cheat sheet", page:"Cheat sheets", url:"cheat-sheets.html#soql"},
  {title:"Field types cheat sheet", page:"Cheat sheets", url:"cheat-sheets.html#field-types"},
  {title:"Relationship types cheat sheet", page:"Cheat sheets", url:"cheat-sheets.html#relationships"},
  {title:"Security layers cheat sheet", page:"Cheat sheets", url:"cheat-sheets.html#security"},
  {title:"Flow elements cheat sheet", page:"Cheat sheets", url:"cheat-sheets.html#flow"},
  {title:"Apex quick reference", page:"Cheat sheets", url:"cheat-sheets.html#apex"},
  {title:"Order of execution cheat sheet", page:"Cheat sheets", url:"cheat-sheets.html#order"},
  {title:"Sandbox types cheat sheet", page:"Cheat sheets", url:"cheat-sheets.html#sandboxes"},
  {title:"Salesforce study plans", page:"Study plans", url:"study-plans.html"},
  {title:"Administrator in 30 days study plan", page:"Study plans", url:"study-plans.html#admin"},
  {title:"App Builder in 4 weeks study plan", page:"Study plans", url:"study-plans.html#appbuilder"},
  {title:"Platform Developer I in 6 weeks study plan", page:"Study plans", url:"study-plans.html#pd1"},
  {title:"Interview prep in 2 weeks study plan", page:"Study plans", url:"study-plans.html#interview"},
  {title:"Salesforce glossary", page:"Glossary", url:"glossary.html"},
  {title:"My progress dashboard", page:"Progress", url:"progress.html"},
  {title:"SOQL practice: run queries in your browser", page:"SOQL practice", url:"soql-practice.html"},
  {title:"SOQL practice challenges", page:"SOQL practice", url:"soql-practice.html#challenges"},
  {title:"Salesforce mock interview with timer", page:"Mock interview", url:"mock-interview.html"},
  {title:"Apex practice: write and test code in your browser", page:"Apex practice", url:"apex-practice.html"},
  {title:"Apex exercises with hidden tests", page:"Apex practice", url:"apex-practice.html#a1"},
  {title:"Salesforce scenario walkthroughs: what would you do?", page:"Scenarios", url:"scenarios.html"},
  {title:"Salesforce release notes digest: Winter ’27, Summer ’26, Spring ’26", page:"Release notes", url:"release-notes.html"},
  {title:"All trending articles (archive)", page:"Trending", url:"trending-archive.html"},
  {title:"What Winter '27 Actually Means For Your Monday Morning", page:"Trending", url:"trending-1.html"},
  {title:"Salesforce Says AI Replaces the UI. Should You Panic?", page:"Trending", url:"trending-2.html"},
  {title:"Salesforce Data Meets Claude: Meet Claudeforce", page:"Trending", url:"trending-3.html"},
  {title:"Admin or Developer? In 2026, the Line Just Got Blurrier", page:"Trending", url:"trending-4.html"},
  {title:"5 Salesforce Certifications Actually Worth Your Time Right Now", page:"Trending", url:"trending-5.html"},
  {title:"Salesforce Just Bought an AI That Watches Your Dashboards For You", page:"Trending", url:"trending-6.html"},
  {title:"Agentforce Voice Learns to Say \"Hola\" (And Five Other Languages)", page:"Trending", url:"trending-7.html"},
  {title:"The Winter '27 Security Change That Could Quietly Break Your Integrations", page:"Trending", url:"trending-8.html"},
  {title:"Salesforce Is Buying a Startup That Runs Military Supply Lines Without Wi-Fi", page:"Trending", url:"trending-9.html"},
  {title:"Agentforce Is Switching Itself On. Here's What Admins Should Check", page:"Trending", url:"trending-10.html"},
  {title:"GPT-4o Is Retiring, So Older Agentforce Agents Need a New Brain", page:"Trending", url:"trending-11.html"},
  {title:"Spring '27 Is Already on the Calendar: Your Sandbox Prep Checklist", page:"Trending", url:"trending-12.html"},
  {title:"Salesforce Is Buying Braze for $5.66 Billion. Here's What It Means", page:"Trending", url:"trending-13.html"},
  {title:"The Trailblazer Community Is Moving Into Slack. Here's What Changes", page:"Trending", url:"trending-14.html"},
  {title:"Free Certification Retakes Are On, But the Window Closes November 17", page:"Trending", url:"trending-15.html"},
  {title:"Meet Hunter, the Agentforce Agent That Works a Deal for Weeks", page:"Trending", url:"trending-16.html"},
  {title:"Salesforce Is Buying Cresta to Give Agentforce a Phone Voice", page:"Trending", url:"trending-17.html"},
  {title:"Agentforce Coworker Gets a $50 Price Tag and Learns to Use Gmail", page:"Trending", url:"trending-18.html"},
  {title:"Quick Pages Lets Users Build Their Own Salesforce Pages (Within Limits)", page:"Trending", url:"trending-19.html"},
  {title:"Salesforce to Salesforce Switches Off in Spring '27. Time to Find Yours", page:"Trending", url:"trending-20.html"},
  {title:"Salesforce Pulls the Plug on Two Integrations Over Suspicious Token Use", page:"Trending", url:"trending-23.html"},
  {title:"Koa Decisions Is Salesforce's Speedy Model for Quick AI Choices", page:"Trending", url:"trending-24.html"},
  {title:"Salesforce Built AI Agents That Do AI Research. Here's What They Found", page:"Trending", url:"trending-25.html"},
  {title:"Salesforce Will Bill Flex Credits When AI Agents Call Your Org", page:"Trending", url:"trending-26.html"},
  {title:"Salesforce Is Buying Listen Labs to Put AI Customer Researchers in the CRM", page:"Trending", url:"trending-27.html"},
  {title:"Builder Central Is in Beta: Here's How Admins Can Switch It On", page:"Trending", url:"trending-28.html"},
  {title:"Winter '27 Makes the Headless Toolkit the Big Story for Developers", page:"Trending", url:"trending-29.html"},
  {title:"Salesforce Moves Into Microsoft Copilot With Copilotforce", page:"Trending", url:"trending-30.html"},
  {title:"A Hijacked Third-Party Script Hit Salesforce's Websites. Here's the Lesson", page:"Trending", url:"trending-31.html"},
  {title:"Salesforce Gets a US Government Badge to Sell AI Abroad", page:"Trending", url:"trending-32.html"},
  {title:"Agentforce Coworker Is Now Included in Starter and Pro Suite", page:"Trending", url:"trending-33.html"},
  {title:"AI Is Expected to Influence $75.8 Billion of Cyber Week Shopping", page:"Trending", url:"trending-34.html"},
  {title:"Device Flow Logins Stop Working for Connected Apps on November 30", page:"Trending", url:"trending-35.html"},
  {title:"Salesforce Contact Centre Is Now Live in Australia and New Zealand", page:"Trending", url:"trending-36.html"},
  {title:"Salesforce Switches Off Conga Integrations After Suspicious Activity", page:"Trending", url:"trending-37.html"},
  {title:"Spring '27 Moves Sharing Recalculation to the Background", page:"Trending", url:"trending-38.html"},
  {title:"Salesforce Is Cutting Jobs Again. What It Means for Your Career", page:"Trending", url:"trending-39.html"},
  {title:"SOAP login() Now Needs a Special Permission. Check Your Integrations", page:"Trending", url:"trending-40.html"},
  {title:"Spring '27 Gives Setup Audit Trail Its Own Permission", page:"Trending", url:"trending-41.html"},
  {title:"Two Old OAuth Login Flows Stop Working on February 20", page:"Trending", url:"trending-42.html"},
  {title:"Agentforce Coworker Can Now Learn Your Routine Tasks With AI Skills", page:"Trending", url:"trending-43.html"},
  {title:"Unused for 30 Days? Your Integration's Refresh Token Now Expires", page:"Trending", url:"trending-44.html"},
  {title:"Salesforce Launches an AIforce Foundations Certification for $39", page:"Trending", url:"trending-45.html"},
  {title:"Three New Agentforce Helpers Take On Nonprofit Fundraising", page:"Trending", url:"trending-46.html"},
  {title:"Missionforce Foundry Lets Governments Train AI Behind Their Own Walls", page:"Trending", url:"trending-47.html"},
  {title:"ChatGPTforce Brings Your Salesforce Data Into ChatGPT", page:"Trending", url:"trending-48.html"},
  {title:"Salesforce Publishes Its Price List for AI Agents in Your Org", page:"Trending", url:"trending-49.html"},
  {title:"SSO Users Without Salesforce MFA Are Losing the Password Back Door", page:"Trending", url:"trending-50.html"},
  {title:"Salesforce Ends Email Verification Exceptions. Check Your Sending Domains", page:"Trending", url:"trending-51.html"},
  {title:"Salesforce Gives AI Agents Their Own ID Badge and a Shared Memory", page:"Trending", url:"trending-52.html"},
  {title:"Salesforce Connect's Cross-Org Adapter Must Move to Named Credentials", page:"Trending", url:"trending-53.html"},
  {title:"Claude Code Overtakes Copilot Among Salesforce Developers", page:"Trending", url:"trending-54.html"},
  {title:"AI Agents Influenced $77.5 Billion of Cyber Week Shopping", page:"Trending", url:"trending-55.html"},
  {title:"Every Connected App Is Headed for External Client Apps by Summer '27", page:"Trending", url:"trending-56.html"},
  {title:"Platform Event Triggers Will Roll Back on Errors in Spring '27", page:"Trending", url:"trending-57.html"},
  {title:"Four Einstein Activity Capture Reports Retire in Spring '27", page:"Trending", url:"trending-58.html"},
  {title:"Salesforce Swaps Agentforce Revenue for 'Agentic Work Units' in Q3", page:"Trending", url:"trending-59.html"},
  {title:"Salesforce Opens AIforce to Lovable, Gamma, Replit and More", page:"Trending", url:"trending-60.html"},
  {title:"Salesforce Plugs Into AWS Quick, With Tableau and Informatica Along", page:"Trending", url:"trending-61.html"},
  {title:"Slack Can Now Keep Its AI Thinking Inside the EU", page:"Trending", url:"trending-62.html"},
  {title:"Geminiforce Puts Salesforce, Slack and Tableau Inside Google's Gemini", page:"Trending", url:"trending-63.html"},
  {title:"Salesforce Releases a Free Voice Model That Acts on What You Say", page:"Trending", url:"trending-64.html"},
  {title:"Salesforce for Outlook Retires on January 30. Check Who Still Uses It", page:"Trending", url:"trending-65.html"},
  {title:"Spring '27 Release Notes Are Out: Flow Gets Monthly and Yearly Schedules", page:"Trending", url:"trending-66.html"},
  {title:"Salesforce Reportedly in Talks to Buy AI Security Startup Noma", page:"Trending", url:"trending-67.html"},
  {title:"Platform & CRM basics", page:"Pillar", url:"platform-crm-basics.html"},
  {title:"Data model & relationships", page:"Pillar", url:"data-model-relationships.html"},
  {title:"Security & sharing model", page:"Pillar", url:"security-sharing.html"},
  {title:"Automation, clicks not code", page:"Pillar", url:"automation.html"},
  {title:"Apex & development", page:"Pillar", url:"apex-development.html"},
  {title:"Architecture & integration", page:"Pillar", url:"architecture-integration.html"},
  {title:"Apex triggers", page:"Apex & development", url:"apex-development.html#apex-triggers"},
  {title:"SOQL and SOSL", page:"Apex & development", url:"apex-development.html#soql-sosl"},
  {title:"Governor limits", page:"Apex & development", url:"apex-development.html#governor-limits"},
  {title:"Lightning Web Components", page:"Apex & development", url:"apex-development.html#lwc"},
  {title:"REST vs SOAP APIs", page:"Architecture & integration", url:"architecture-integration.html#integration-patterns"},
  {title:"Data Loader and ETL", page:"Architecture & integration", url:"architecture-integration.html#data-loader"},
  {title:"Deployment: change sets vs CI/CD", page:"Architecture & integration", url:"architecture-integration.html#change-management"},
  {title:"Multi-org strategy", page:"Architecture & integration", url:"architecture-integration.html#multi-org"},
  {title:"Why declarative comes first", page:"Automation", url:"automation.html#why-declarative"},
  {title:"Flow Builder", page:"Automation", url:"automation.html#flow-builder"},
  {title:"Validation rules", page:"Automation", url:"automation.html#validation-rules"},
  {title:"Approval processes", page:"Automation", url:"automation.html#approval-processes"},
  {title:"A note on automation limits", page:"Automation", url:"automation.html#automation-limits"},
  {title:"Records connect the same way, every time", page:"Data model & relationships", url:"data-model-relationships.html#records-connect"},
  {title:"Lookup vs Master-Detail", page:"Data model & relationships", url:"data-model-relationships.html#lookup-master-detail"},
  {title:"Record types and page layouts", page:"Data model & relationships", url:"data-model-relationships.html#record-types"},
  {title:"Schema Builder", page:"Data model & relationships", url:"data-model-relationships.html#schema-builder"},
  {title:"What a CRM is actually for", page:"Platform & CRM basics", url:"platform-crm-basics.html#crm-basics"},
  {title:"Objects: the noun of the platform", page:"Platform & CRM basics", url:"platform-crm-basics.html#objects"},
  {title:"Fields and data types", page:"Platform & CRM basics", url:"platform-crm-basics.html#fields"},
  {title:"Finding your way around Setup", page:"Platform & CRM basics", url:"platform-crm-basics.html#setup"},
  {title:"Reports and dashboards", page:"Platform & CRM basics", url:"platform-crm-basics.html#reports-dashboards"},
  {title:"Data management basics", page:"Platform & CRM basics", url:"platform-crm-basics.html#data-management"},
  {title:"The layered model, in the order it's evaluated", page:"Security & sharing model", url:"security-sharing.html#security-model"},
  {title:"Profiles vs permission sets", page:"Security & sharing model", url:"security-sharing.html#profiles-permsets"},
  {title:"Field-level security", page:"Security & sharing model", url:"security-sharing.html#field-level-security"},
  {title:"Sharing simulator: who can see this record?", page:"Sharing simulator", url:"sharing-simulator.html"},
  {title:"Org-wide defaults, role hierarchy and sharing rules, hands-on", page:"Sharing simulator", url:"sharing-simulator.html"},
  {title:"Formula and validation rule practice", page:"Formula practice", url:"formula-practice.html"},
  {title:"Validation rule practice: write a rule that blocks a save", page:"Formula practice", url:"formula-practice.html#v1"},
  {title:"Bug hunt: spot the problem in Apex code", page:"Bug hunt", url:"bug-hunt.html"},
  {title:"SOQL in a loop and governor limit mistakes", page:"Bug hunt", url:"bug-hunt.html#b1"},
  {title:"Flow practice: read a flow and say what happens", page:"Flow practice", url:"flow-practice.html"},
  {title:"Which automation tool? Flow, approval process, validation rule or Apex", page:"Flow practice", url:"flow-practice.html#pk1"},
  {title:"Data model builder: lookup vs master-detail", page:"Data model builder", url:"data-model-builder.html"},
  {title:"Many-to-many relationships and junction objects, hands-on", page:"Data model builder", url:"data-model-builder.html#dm3"},
  {title:"Daily challenge: three new questions every day", page:"Daily challenge", url:"daily-challenge.html"},
  {title:"Badges and milestones", page:"My progress", url:"progress.html#badges"},
  {title:"Role paths: Administrator, Developer, Architect, Consultant, Business Analyst", page:"Role paths", url:"roles.html"},
  {title:"Administrator path: skills, study order and certifications", page:"Role paths", url:"role-administrator.html"},
  {title:"Developer path: Apex, SOQL and Lightning Web Components", page:"Role paths", url:"role-developer.html"},
  {title:"Architect path: design, integration and sharing", page:"Role paths", url:"role-architect.html"},
  {title:"Consultant path: discovery, design and delivery", page:"Role paths", url:"role-consultant.html"},
  {title:"Business analyst path: requirements, process mapping and user stories", page:"Role paths", url:"role-business-analyst.html"},
  {title:"Career hub: get a Salesforce job", page:"Career hub", url:"career.html"},
  {title:"Portfolio and resume checklists", page:"Career hub", url:"career.html#portfolio"},
  {title:"Your first 90 days in a Salesforce job", page:"Career hub", url:"career.html#first90"},
  {title:"Which certification next? A four-question quiz", page:"Certification guide", url:"cert-guide.html"},
  {title:"Compare Salesforce exams: questions, time, passing score and fee", page:"Certification guide", url:"cert-guide.html#compare"},
  {title:"Salesforce calendar: release dates, deadlines and exam dates", page:"Calendar", url:"calendar.html"},
  {title:"Spring '27 release dates and sandbox preview", page:"Calendar", url:"calendar.html"},
  {title:"Org health check: score an org on security, data, automation and releases", page:"Org health check", url:"org-check.html"},
  {title:"My notebook: saved pages, questions and notes", page:"My notebook", url:"notebook.html"},
  {title:"AI and Agentforce hub", page:"AI hub", url:"ai-hub.html"},
  {title:"Agents, topics, actions and grounding explained", page:"AI hub", url:"ai-hub.html#concepts"},
  {title:"Resources: official docs, Trailhead and communities", page:"Resources", url:"resources.html"}
];

(function(){
  var toggle = document.getElementById('searchToggle');
  var overlay = document.getElementById('searchOverlay');
  var input = document.getElementById('searchInput');
  var results = document.getElementById('searchResults');
  if(!toggle || !overlay || !input || !results) return;

  /* Command palette: Ctrl+K (or Cmd+K) on any page. Empty box shows recent pages and quick jumps. */
  var JUMPS = [
    {title:"Daily challenge", page:"Practice", url:"daily-challenge.html"},
    {title:"Interview questions and flashcards", page:"Practice", url:"interview-questions.html"},
    {title:"Certification practice", page:"Practice", url:"certifications.html"},
    {title:"Mock interview", page:"Practice", url:"mock-interview.html"},
    {title:"Scenario walkthroughs", page:"Practice", url:"scenarios.html"},
    {title:"Sharing simulator", page:"Labs", url:"sharing-simulator.html"},
    {title:"Flow practice", page:"Labs", url:"flow-practice.html"},
    {title:"Data model builder", page:"Labs", url:"data-model-builder.html"},
    {title:"Bug hunt", page:"Labs", url:"bug-hunt.html"},
    {title:"SOQL practice", page:"Code", url:"soql-practice.html"},
    {title:"Apex practice", page:"Code", url:"apex-practice.html"},
    {title:"Formula practice", page:"Code", url:"formula-practice.html"},
    {title:"Cheat sheets", page:"Learn", url:"cheat-sheets.html"},
    {title:"My progress and badges", page:"Practice", url:"progress.html"},
    {title:"Role paths", page:"Learn", url:"roles.html"},
    {title:"Career hub", page:"Learn", url:"career.html"},
    {title:"Which certification next?", page:"Practice", url:"cert-guide.html"},
    {title:"Org health check", page:"Labs", url:"org-check.html"},
    {title:"My notebook", page:"Practice", url:"notebook.html"},
    {title:"Salesforce calendar", page:"Read", url:"calendar.html"},
    {title:"AI and Agentforce hub", page:"Read", url:"ai-hub.html"}
  ];
  var RKEY = 'fn-recent-v1', active = -1, shown = [];
  function recent(){ try { var r = JSON.parse(localStorage.getItem(RKEY)); return Array.isArray(r) ? r : []; } catch(e){ return []; } }
  function remember(item){
    var r = recent().filter(function(x){ return x.url !== item.url; });
    r.unshift({title:item.title, page:item.page, url:item.url});
    try { localStorage.setItem(RKEY, JSON.stringify(r.slice(0, 5))); } catch(e){}
  }
  function row(item, idx){
    var a = document.createElement('a');
    a.href = item.url;
    var titleEl = document.createElement('span'); titleEl.textContent = item.title;
    var pageEl = document.createElement('span'); pageEl.className = 'res-page'; pageEl.textContent = item.page;
    a.appendChild(titleEl); a.appendChild(pageEl);
    a.addEventListener('click', function(){ remember(item); });
    a.addEventListener('mousemove', function(){ setActive(idx); });
    return a;
  }
  function head(text){ var h = document.createElement('div'); h.className = 'res-head'; h.textContent = text; return h; }
  function setActive(i){
    var links = results.querySelectorAll('a');
    if(!links.length){ active = -1; return; }
    active = (i + links.length) % links.length;
    [].forEach.call(links, function(l, n){ l.classList.toggle('res-active', n === active); });
    if(links[active].scrollIntoView) links[active].scrollIntoView({block:'nearest'});
  }
  function render(query){
    var q = query.trim().toLowerCase();
    results.innerHTML = ''; shown = []; active = -1;
    if(!q){
      var rec = recent();
      if(rec.length){ results.appendChild(head('Recent')); rec.forEach(function(it){ results.appendChild(row(it, shown.length)); shown.push(it); }); }
      results.appendChild(head('Jump to'));
      JUMPS.forEach(function(it){ results.appendChild(row(it, shown.length)); shown.push(it); });
      setActive(0);
      return;
    }
    var pool = JUMPS.concat(SEARCH_INDEX);
    var seen = {};
    var matches = pool.map(function(item){
      var t = item.title.toLowerCase(), p = item.page.toLowerCase(), score = 0;
      if(t.indexOf(q) === 0) score = 3; else if(t.indexOf(q) !== -1) score = 2; else if(p.indexOf(q) !== -1) score = 1;
      return {item:item, score:score};
    }).filter(function(m){
      if(!m.score || seen[m.item.url + m.item.title]) return false;
      seen[m.item.url + m.item.title] = 1; return true;
    }).sort(function(a, b){ return b.score - a.score; }).slice(0, 8);
    if(matches.length === 0){
      var empty = document.createElement('div');
      empty.className = 'search-empty';
      empty.textContent = 'No results for "' + query + '"';
      results.appendChild(empty);
      return;
    }
    matches.forEach(function(m){ results.appendChild(row(m.item, shown.length)); shown.push(m.item); });
    setActive(0);
  }
  var hint = document.createElement('div');
  hint.className = 'search-kbd';
  hint.textContent = 'Up and down to move, Enter to open, Esc to close';
  results.parentNode.insertBefore(hint, results.nextSibling);

  function openSearch(){
    overlay.hidden = false;
    input.value = '';
    render('');
    setTimeout(function(){ input.focus(); }, 0);
  }
  function closeSearch(){ overlay.hidden = true; }

  toggle.addEventListener('click', openSearch);
  overlay.addEventListener('click', function(e){ if(e.target === overlay) closeSearch(); });
  input.addEventListener('input', function(){ render(input.value); });
  input.addEventListener('keydown', function(e){
    if(e.key === 'ArrowDown'){ e.preventDefault(); setActive(active + 1); }
    else if(e.key === 'ArrowUp'){ e.preventDefault(); setActive(active - 1); }
    else if(e.key === 'Enter'){
      var item = shown[active];
      if(item){ e.preventDefault(); remember(item); location.href = item.url; }
    }
  });
  document.addEventListener('keydown', function(e){
    if((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)){
      e.preventDefault();
      if(overlay.hidden) openSearch(); else closeSearch();
    }
    if(e.key === 'Escape' && !overlay.hidden){ closeSearch(); }
  });
})();

(function(){
  /* Print or save as PDF button on the pages people print most */
  if(!/(cheat-sheets|glossary|study-plans)\.html$/.test(location.pathname)) return;
  var lede = document.querySelector('.topic-hero .lede');
  if(!lede || !lede.parentNode) return;
  var b = document.createElement('button');
  b.type = 'button'; b.className = 'btn btn-ghost print-btn'; b.textContent = 'Print or save as PDF';
  b.addEventListener('click', function(){ window.print(); });
  lede.parentNode.insertBefore(b, lede.nextSibling);
})();

(function(){
  var fill = document.getElementById('readingProgressFill');
  var prose = document.querySelector('.prose');
  if(!fill || !prose) return;
  function update(){
    var rect = prose.getBoundingClientRect();
    var total = prose.offsetHeight - window.innerHeight;
    var scrolled = -rect.top;
    var pct = total > 0 ? Math.min(100, Math.max(0, (scrolled / total) * 100)) : 0;
    fill.style.width = pct + '%';
  }
  window.addEventListener('scroll', update, {passive: true});
  window.addEventListener('resize', update);
  update();
})();

(function(){
  var tabs = document.querySelectorAll('.filter-tab');
  var cards = document.querySelectorAll('.article-grid .article');
  if(!tabs.length || !cards.length) return;
  tabs.forEach(function(tab){
    tab.addEventListener('click', function(){
      tabs.forEach(function(t){ t.classList.remove('active'); });
      tab.classList.add('active');
      var filter = tab.getAttribute('data-filter');
      cards.forEach(function(card){
        var match = filter === 'all' || card.getAttribute('data-category') === filter;
        card.hidden = !match;
      });
    });
  });
})();

(function(){
  var list = document.getElementById('archiveList');
  var count = document.getElementById('archiveCount');
  if(!list || !count) return;
  count.textContent = list.querySelectorAll('.archive-item').length;
})();

(function(){
  var items = document.querySelectorAll('.qa-item');
  if(!items.length) return;
  items.forEach(function(item){
    var btn = item.querySelector('.qa-question');
    btn.addEventListener('click', function(){
      item.classList.toggle('open');
    });
  });

  var tabs = document.querySelectorAll('.filter-tabs .filter-tab');
  var categories = document.querySelectorAll('.qa-category');
  var search = document.getElementById('qaSearch');
  var countEl = document.getElementById('qaCount');
  var filter = 'all';
  var level = 'all';
  var levelTabs = document.querySelectorAll('.level-tab');
  var emptyMsg = document.createElement('div');
  emptyMsg.className = 'qa-empty';
  emptyMsg.hidden = true;
  emptyMsg.innerHTML = '<img class="mascot mascot-sm" src="null-bug-confused.svg" alt="" aria-hidden="true"/><p><strong>Null could not find a match.</strong> Try a shorter keyword, like "flow" or "batch".</p>';
  if(categories.length){ categories[categories.length - 1].parentNode.appendChild(emptyMsg); }

  function apply(){
    var q = search ? search.value.trim().toLowerCase() : '';
    var shown = 0, total = items.length;
    categories.forEach(function(cat){
      var inFilter = filter === 'all' || cat.getAttribute('data-category') === filter;
      var catItems = cat.querySelectorAll('.qa-item');
      var visible = 0;
      catItems.forEach(function(item){
        var lv = item.getAttribute('data-level') || 'intermediate';
        var match = (level === 'all' || lv === level) && (!q || item.textContent.toLowerCase().indexOf(q) !== -1);
        item.hidden = !match;
        if(match) visible++;
      });
      var show = inFilter && (catItems.length ? visible > 0 : !q);
      cat.hidden = !show;
      if(show) shown += visible;
    });
    if(countEl){
      countEl.textContent = (q || filter !== 'all' || level !== 'all') && filter !== 'cat-cheatsheets' ? 'Showing ' + shown + ' of ' + total : total + ' questions';
    }
    emptyMsg.hidden = !((q || level !== 'all') && shown === 0);
  }

  tabs.forEach(function(tab){
    tab.addEventListener('click', function(){
      tabs.forEach(function(t){ t.classList.remove('active'); });
      tab.classList.add('active');
      filter = tab.getAttribute('data-filter');
      apply();
    });
  });
  levelTabs.forEach(function(tab){
    tab.addEventListener('click', function(){
      levelTabs.forEach(function(t){ t.classList.remove('active'); });
      tab.classList.add('active');
      level = tab.getAttribute('data-level');
      try { var u = new URL(location.href); if(level === 'all') u.searchParams.delete('level'); else u.searchParams.set('level', level); history.replaceState(null, '', u); } catch(e){}
      apply();
    });
  });
  var presetLevel = new URLSearchParams(location.search).get('level');
  if(presetLevel && ['beginner','intermediate','advanced'].indexOf(presetLevel) !== -1){
    level = presetLevel;
    levelTabs.forEach(function(t){ t.classList.toggle('active', t.getAttribute('data-level') === level); });
    apply();
  }
  if(search){
    search.addEventListener('input', apply);
    var preset = new URLSearchParams(location.search).get('q');
    if(preset){ search.value = preset; apply(); }
  }
})();

(function(){
  var tocLinks = document.querySelectorAll('.toc-card a');
  var headings = document.querySelectorAll('.prose h2[id]');
  if(!tocLinks.length || !headings.length || !('IntersectionObserver' in window)) return;
  var map = {};
  tocLinks.forEach(function(a){ map[a.getAttribute('href').slice(1)] = a; });
  var observer = new IntersectionObserver(function(entries){
    entries.forEach(function(entry){
      var link = map[entry.target.id];
      if(!link || !entry.isIntersecting) return;
      tocLinks.forEach(function(a){ a.classList.remove('active'); });
      link.classList.add('active');
    });
  }, {rootMargin: '-15% 0px -70% 0px'});
  headings.forEach(function(h){ observer.observe(h); });
})();

(function(){
  var btn = document.getElementById('themeToggle');
  if(!btn) return;
  var root = document.documentElement;
  function sync(){
    var light = root.getAttribute('data-theme') === 'light';
    btn.setAttribute('aria-label', light ? 'Switch to dark theme' : 'Switch to light theme');
    var meta = document.querySelector('meta[name="theme-color"]');
    if(meta) meta.setAttribute('content', light ? '#F6F8FA' : '#0B0E14');
  }
  btn.addEventListener('click', function(){
    var light = root.getAttribute('data-theme') !== 'light';
    if(light){ root.setAttribute('data-theme','light'); } else { root.removeAttribute('data-theme'); }
    try { localStorage.setItem('fn-theme', light ? 'light' : 'dark'); } catch(e){}
    sync();
  });
  sync();
})();

(function(){
  var groups = document.querySelectorAll('.nav-group');
  if(!groups.length) return;
  function closeAll(except){
    groups.forEach(function(g){
      if(g === except) return;
      g.classList.remove('open');
      g.querySelector('.nav-trigger').setAttribute('aria-expanded','false');
    });
  }
  groups.forEach(function(g){
    var t = g.querySelector('.nav-trigger');
    t.addEventListener('click', function(e){
      e.stopPropagation();
      var open = !g.classList.contains('open');
      closeAll(g);
      g.classList.toggle('open', open);
      t.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  });
  document.addEventListener('click', function(){ closeAll(); });
  document.addEventListener('keydown', function(e){ if(e.key === 'Escape') closeAll(); });
})();

(function(){
  var input = document.getElementById('heroSearch');
  var box = document.getElementById('heroResults');
  if(!input || !box || typeof SEARCH_INDEX === 'undefined') return;
  function render(){
    var q = input.value.trim();
    var lq = q.toLowerCase();
    box.innerHTML = '';
    if(!q){ box.hidden = true; return; }
    var matches = SEARCH_INDEX.filter(function(item){
      return item.title.toLowerCase().indexOf(lq) !== -1 || item.page.toLowerCase().indexOf(lq) !== -1;
    }).slice(0, 6);
    matches.forEach(function(item){
      var a = document.createElement('a');
      a.href = item.url;
      var t = document.createElement('span'); t.textContent = item.title;
      var p = document.createElement('span'); p.className = 'res-page'; p.textContent = item.page;
      a.appendChild(t); a.appendChild(p); box.appendChild(a);
    });
    var qa = document.createElement('a');
    qa.href = 'interview-questions.html?q=' + encodeURIComponent(q);
    var t2 = document.createElement('span'); t2.className = 'res-qa'; t2.textContent = 'Search interview questions for "' + q + '"';
    var p2 = document.createElement('span'); p2.className = 'res-page'; p2.textContent = 'Enter ↵';
    qa.appendChild(t2); qa.appendChild(p2); box.appendChild(qa);
    box.hidden = false;
  }
  input.addEventListener('input', render);
  input.addEventListener('focus', render);
  input.addEventListener('keydown', function(e){
    if(e.key === 'Enter'){
      e.preventDefault();
      var first = box.querySelector('a');
      var qaLink = box.querySelector('a:last-child');
      if(qaLink) location.href = qaLink.href; else if(first) location.href = first.href;
    }
    if(e.key === 'Escape'){ box.hidden = true; input.blur(); }
  });
  document.addEventListener('click', function(e){
    if(!box.contains(e.target) && e.target !== input) box.hidden = true;
  });
})();

(function(){
  var KEYWORDS = 'abstract|class|else|enum|extends|final|finally|for|if|implements|instanceof|interface|new|override|private|protected|public|return|static|super|switch|this|throw|try|catch|virtual|void|when|while|do|break|continue|global|inherited|sharing|with|without|on|trigger|before|after|insert|update|delete|undelete|upsert|import|export|from|const|let|var|function|async|await|default|get|set|as|user|mode';
  var TYPES = 'Integer|String|Boolean|Decimal|Double|Long|Date|Datetime|Id|Object|List|Set|Map|Exception|Iterator|Iterable|Comparable|Assert|System|Math|JSON|Type|SObject|Database|Account|Contact|Lead|Opportunity|Case|Trigger|Test|Schema|HttpRequest|HttpResponse|Http|Queueable|Schedulable';
  var RE = new RegExp(
    '(//[^\\n]*|/\\*[\\s\\S]*?\\*/)' +
    '|(\'(?:\\\\.|[^\'\\\\\\n])*\'|"(?:\\\\.|[^"\\\\\\n])*")' +
    '|(@[A-Za-z]+)' +
    '|\\b(' + KEYWORDS + '|true|false|null)\\b' +
    '|\\b(' + TYPES + ')\\b' +
    '|\\b(\\d+(?:\\.\\d+)?)\\b', 'gi');
  function esc(s){ return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
  function highlight(text){
    var out = '', last = 0, m;
    RE.lastIndex = 0;
    while((m = RE.exec(text))){
      out += esc(text.slice(last, m.index));
      var cls = m[1] ? 'tk-c' : m[2] ? 'tk-s' : m[3] ? 'tk-a' : m[4] ? 'tk-k' : m[5] ? 'tk-t' : 'tk-n';
      out += '<span class="' + cls + '">' + esc(m[0]) + '</span>';
      last = m.index + m[0].length;
    }
    return out + esc(text.slice(last));
  }
  function run(){
    var blocks = document.querySelectorAll('pre code');
    blocks.forEach(function(code){
      if(code.dataset.hl || code.closest('.CodeMirror')) return;
      code.dataset.hl = '1';
      code.innerHTML = highlight(code.textContent);
    });
  }
  window.fnHighlight = run;
  run();
})();

/* ---------- old homepage section links (index.html#pillars and friends) now live on their own pages ---------- */
(function(){
  var OLD_HOME_ANCHORS = {pillars:'pillars.html', roadmap:'roadmap.html', 'data-model':'how-records-connect.html', articles:'study-notes.html', subscribe:'subscribe.html', learn:'pillars.html', practice:'interview-questions.html', 'interview-prep':'interview-questions.html', 'cert-promo':'certifications.html'};
  if(!/(^|\/)(index\.html)?$/.test(location.pathname)) return;
  var h = location.hash.replace('#','');
  if(h && OLD_HOME_ANCHORS[h]) location.replace(OLD_HOME_ANCHORS[h]);
})();

/* ---------- homepage: tabs, chat modal, accordion, collapsed notes ---------- */
(function(){
  var tabs = [].slice.call(document.querySelectorAll('.seg-tab'));
  var panelIds = tabs.map(function(t){ return t.getAttribute('data-panel'); });

  function showTab(id, scroll){
    tabs.forEach(function(t){
      var on = t.getAttribute('data-panel') === id;
      t.classList.toggle('active', on);
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
      var p = document.getElementById(t.getAttribute('data-panel'));
      if(p) p.hidden = !on;
    });
    if(scroll){
      var bar = document.querySelector('.seg-tabs');
      if(bar) bar.scrollIntoView({block:'start'});
    }
  }
  tabs.forEach(function(t, i){
    t.addEventListener('click', function(){ showTab(t.getAttribute('data-panel'), false); });
    t.addEventListener('keydown', function(e){
      var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if(!d) return;
      e.preventDefault();
      var n = tabs[(i + d + tabs.length) % tabs.length];
      showTab(n.getAttribute('data-panel'), false); n.focus();
    });
  });

  function applyHash(){
    var h = location.hash.replace('#', '');
    if(panelIds.indexOf(h) > -1) showTab(h, true);
  }
  var onHome = /(^|\/)(index\.html)?$/.test(location.pathname);
  document.addEventListener('click', function(e){
    var a = e.target.closest && e.target.closest('a[href*="#"]');
    if(!a || !onHome || !/(^|\/)(index\.html)?$/.test(a.pathname)) return;
    var h = a.hash.replace('#', '');
    if(panelIds.indexOf(h) === -1) return;
    e.preventDefault();
    history.pushState(null, '', a.hash);
    applyHash();
  });
  window.addEventListener('hashchange', applyHash);
  if(location.hash) applyHash();
  /* late layout (fonts, images) can shift the page after the first jump, so settle once more on load */
  window.addEventListener('load', function(){ if(panelIds.indexOf(location.hash.replace('#','')) > -1) setTimeout(applyHash, 60); });

  /* pillar accordion: keep one open even where <details name> is unsupported */
  var pacc = [].slice.call(document.querySelectorAll('details.pacc'));
  pacc.forEach(function(d){
    d.addEventListener('toggle', function(){
      if(d.open) pacc.forEach(function(o){ if(o !== d) o.open = false; });
    });
  });

  /* latest notes: show six, reveal the rest on request; filters always show every match */
  var grid = document.getElementById('articleGrid'), more = document.getElementById('articleMore');
  if(grid && more){
    var LIMIT = 6, row = more.parentNode, expanded = false;
    var total = grid.querySelectorAll('.article').length;
    if(total <= LIMIT){ grid.classList.remove('is-collapsed'); row.hidden = true; }
    else {
      var label = 'Show all ' + total + ' notes';
      more.textContent = label;
      var sync = function(){
        var active = document.querySelector('.filter-tabs .filter-tab.active');
        var filtered = active && active.getAttribute('data-filter') !== 'all';
        grid.classList.toggle('is-collapsed', !expanded && !filtered);
        row.hidden = !!filtered;
        more.textContent = expanded ? 'Show fewer notes' : label;
        more.setAttribute('aria-expanded', expanded ? 'true' : 'false');
      };
      more.addEventListener('click', function(){ expanded = !expanded; sync(); });
      document.querySelectorAll('.filter-tabs .filter-tab').forEach(function(t){ t.addEventListener('click', sync); });
    }
  }
})();
