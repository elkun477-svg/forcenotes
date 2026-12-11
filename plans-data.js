/* Study plans. Every task links to a real ForceNotes page or section. Plans are guides, not guarantees: pace yourself. */
(function (root) {
  var P = 'platform-crm-basics.html', D = 'data-model-relationships.html', S = 'security-sharing.html', A = 'automation.html', X = 'apex-development.html', I = 'architecture-integration.html';
  function day(n, text, href, label) { return { id: 'd' + n, text: text, href: href, label: label }; }
  var plans = [
    {
      id: 'admin', title: 'Administrator in 30 days', length: '30 days', level: 'Beginner', cert: 'admin', unit: 'Day',
      blurb: 'One focused session a day (about 45 minutes) that covers every Administrator exam section, with practice questions and a mock exam in the last week.',
      steps: [
        day(1, 'Learn what a CRM is and how Salesforce is organised: orgs, objects, records and apps.', P + '#crm-basics', 'CRM basics'),
        day(2, 'Study standard and custom objects. Find three standard objects and say what each is for.', P + '#objects', 'Objects'),
        day(3, 'Learn field types and what each is best for. Print the field types cheat sheet.', 'cheat-sheets.html#field-types', 'Field types cheat sheet'),
        day(4, 'Tour Setup: where users, objects, fields and security live. Click through every area once.', P + '#setup', 'Setup'),
        day(5, 'Read the glossary from A to F, then do a 10-question quick quiz on Administrator.', 'glossary.html', 'Glossary'),
        day(6, 'Reports and dashboards: understand report types, filters and groupings.', P + '#reports-dashboards', 'Reports and dashboards'),
        day(7, 'Review week one. Do practice by topic on Configuration and Setup.', 'certifications.html#admin', 'Administrator practice'),
        day(8, 'Relationships: lookup, master-detail and many-to-many. Say when you would choose each.', D + '#lookup-master-detail', 'Lookup and master-detail'),
        day(9, 'Learn what record types do and how page layouts and picklist values interact with them.', D + '#record-types', 'Record types'),
        day(10, 'Open Schema Builder and draw a small data model for a library or a clinic.', D + '#schema-builder', 'Schema Builder'),
        day(11, 'Study how records connect to each other and which relationship fields appear on page layouts.', D + '#records-connect', 'How records connect'),
        day(12, 'Data management: import, export, duplicates and data quality.', P + '#data-management', 'Data management'),
        day(13, 'Practise by topic on Object Manager and data.', 'certifications.html#admin', 'Administrator practice'),
        day(14, 'Review week two with the relationship cheat sheet and the interview questions on the data model.', 'cheat-sheets.html#relationships', 'Relationship cheat sheet'),
        day(15, 'Security model overview: the layers from login to field.', S + '#security-model', 'Security model'),
        day(16, 'Profiles and permission sets: what each can do, and why permission sets are preferred.', S + '#profiles-permsets', 'Profiles and permission sets'),
        day(17, 'Field-level security and what it hides.', S + '#field-level-security', 'Field-level security'),
        day(18, 'Org-wide defaults, role hierarchy and sharing rules. Print the security layers cheat sheet.', 'cheat-sheets.html#security', 'Security cheat sheet'),
        day(19, 'Do a practice-by-topic session on security. Read every explanation.', 'certifications.html#admin', 'Administrator practice'),
        day(20, 'Declarative automation: why clicks before code.', A + '#why-declarative', 'Why declarative'),
        day(21, 'Flow Builder: record-triggered flows, screen flows and common elements.', A + '#flow-builder', 'Flow Builder'),
        day(22, 'Validation rules and what they can and cannot check.', A + '#validation-rules', 'Validation rules'),
        day(23, 'Approval processes. Then read the Flow cheat sheet.', A + '#approval-processes', 'Approval processes'),
        day(24, 'Automation limits and when to reach for Apex instead.', A + '#automation-limits', 'Automation limits'),
        day(25, 'Practise by topic on automation and Sales and Service cloud features.', 'certifications.html#admin', 'Administrator practice'),
        day(26, 'Sandboxes and change management: how changes move safely to production.', I + '#change-management', 'Change management'),
        day(27, 'Take a quick quiz and revisit anything under 70% using Review due.', 'certifications.html#admin', 'Administrator practice'),
        day(28, 'Take a full mock exam under timed conditions. No notes.', 'certifications.html#admin', 'Mock exam'),
        day(29, 'Review every missed question from the mock. Write one sentence for each on why the answer is right.', 'progress.html', 'My progress'),
        day(30, 'Light revision with the cheat sheets. Check the official exam guide before booking.', 'cheat-sheets.html', 'Cheat sheets')
      ]
    },
    {
      id: 'appbuilder', title: 'App Builder in 4 weeks', length: '4 weeks', level: 'Intermediate', cert: 'appbuilder', unit: 'Step',
      blurb: 'Four weeks of about five sessions each, focused on data modelling, logic and the user interface.',
      steps: [
        day(1, 'Week 1: refresh objects, fields and the CRM basics.', P + '#objects', 'Objects'),
        day(2, 'Week 1: field types and when to use a formula or a roll-up.', 'cheat-sheets.html#field-types', 'Field types cheat sheet'),
        day(3, 'Week 1: relationships and their effects on sharing and deletion.', D + '#lookup-master-detail', 'Lookup and master-detail'),
        day(4, 'Week 1: record types and page layouts.', D + '#record-types', 'Record types'),
        day(5, 'Week 1: draw a data model in Schema Builder, then quiz on the fundamentals.', D + '#schema-builder', 'Schema Builder'),
        day(6, 'Week 2: data management, imports and external IDs.', P + '#data-management', 'Data management'),
        day(7, 'Week 2: reports and dashboards for the app you designed.', P + '#reports-dashboards', 'Reports and dashboards'),
        day(8, 'Week 2: how records connect and how users navigate between them.', D + '#records-connect', 'How records connect'),
        day(9, 'Week 2: security model overview.', S + '#security-model', 'Security model'),
        day(10, 'Week 2: practise by topic on data modelling and management.', 'certifications.html#appbuilder', 'App Builder practice'),
        day(11, 'Week 3: Flow Builder and the types of flow.', A + '#flow-builder', 'Flow Builder'),
        day(12, 'Week 3: validation rules.', A + '#validation-rules', 'Validation rules'),
        day(13, 'Week 3: approval processes.', A + '#approval-processes', 'Approval processes'),
        day(14, 'Week 3: when declarative automation hits limits.', A + '#automation-limits', 'Automation limits'),
        day(15, 'Week 3: practise by topic on logic and process automation.', 'certifications.html#appbuilder', 'App Builder practice'),
        day(16, 'Week 4: the user interface: record pages, layouts and components. Read the Lightning Web Components overview.', X + '#lwc', 'Lightning Web Components'),
        day(17, 'Week 4: sandboxes and deployment.', I + '#change-management', 'Change management'),
        day(18, 'Week 4: take a full timed mock exam.', 'certifications.html#appbuilder', 'Mock exam'),
        day(19, 'Week 4: review every miss, then use Review due.', 'progress.html', 'My progress'),
        day(20, 'Week 4: light revision and a final look at the official exam guide.', 'cheat-sheets.html', 'Cheat sheets')
      ]
    },
    {
      id: 'pd1', title: 'Platform Developer I in 6 weeks', length: '6 weeks', level: 'Intermediate', cert: 'pd1', unit: 'Step',
      blurb: 'Six weeks of about four sessions each, mixing Apex, SOQL, triggers, testing and the Lightning Web Components basics. Write code every week.',
      steps: [
        day(1, 'Week 1: the platform and data model refresher.', P + '#objects', 'Objects'),
        day(2, 'Week 1: relationships and the data model that your code will query.', D + '#lookup-master-detail', 'Lookup and master-detail'),
        day(3, 'Week 1: the security model, because Apex has to respect it.', S + '#security-model', 'Security model'),
        day(4, 'Week 1: declarative automation, to know what not to code.', A + '#why-declarative', 'Why declarative'),
        day(5, 'Week 2: Apex triggers and trigger context variables.', X + '#apex-triggers', 'Apex triggers'),
        day(6, 'Week 2: print the Apex quick reference and write a bulk-safe trigger.', 'cheat-sheets.html#apex', 'Apex cheat sheet'),
        day(7, 'Week 2: order of execution.', 'cheat-sheets.html#order', 'Order of execution'),
        day(8, 'Week 2: practise by topic on developer fundamentals.', 'certifications.html#pd1', 'PD1 practice'),
        day(9, 'Week 3: SOQL and SOSL.', X + '#soql-sosl', 'SOQL and SOSL'),
        day(10, 'Week 3: solve the beginner SOQL challenges.', 'soql-practice.html#c1', 'SOQL practice'),
        day(11, 'Week 3: solve the intermediate SOQL challenges.', 'soql-practice.html#c6', 'SOQL practice'),
        day(12, 'Week 3: governor limits and the limits cheat sheet.', 'cheat-sheets.html#limits', 'Governor limits cheat sheet'),
        day(13, 'Week 4: bulkification and the limits you will meet in practice.', X + '#governor-limits', 'Governor limits'),
        day(14, 'Week 4: SOLID principles and trigger handler design.', 'design-patterns.html#solid', 'SOLID principles'),
        day(15, 'Week 4: design patterns you will actually use.', 'design-patterns.html', 'Design patterns'),
        day(16, 'Week 4: practise by topic on logic and process automation.', 'certifications.html#pd1', 'PD1 practice'),
        day(17, 'Week 5: Lightning Web Components.', X + '#lwc', 'Lightning Web Components'),
        day(18, 'Week 5: integration patterns for callouts and APIs.', I + '#integration-patterns', 'Integration patterns'),
        day(19, 'Week 5: write test classes for the trigger you built. Aim for assertions, not just coverage.', 'certifications.html#pd1', 'PD1 practice'),
        day(20, 'Week 5: practise by topic on testing and UI.', 'certifications.html#pd1', 'PD1 practice'),
        day(21, 'Week 6: take a full timed mock exam.', 'certifications.html#pd1', 'Mock exam'),
        day(22, 'Week 6: review every miss using Review due.', 'progress.html', 'My progress'),
        day(23, 'Week 6: do a timed mock interview on Apex and development topics.', 'mock-interview.html', 'Mock interview'),
        day(24, 'Week 6: light revision and a final look at the official exam guide.', 'cheat-sheets.html', 'Cheat sheets')
      ]
    },
    {
      id: 'interview', title: 'Interview prep in 2 weeks', length: '2 weeks', level: 'Any level', cert: null, unit: 'Day',
      blurb: 'Fourteen days that turn knowledge into answers you can say out loud, with timed mock rounds and the topics that come up most.',
      steps: [
        day(1, 'Read the interview questions on the platform basics and say each answer aloud.', 'interview-questions.html', 'Interview questions'),
        day(2, 'Data model and relationships: answer without notes, then check.', D + '#lookup-master-detail', 'Lookup and master-detail'),
        day(3, 'Security and sharing: practise explaining the layers from the widest to the finest.', 'cheat-sheets.html#security', 'Security cheat sheet'),
        day(4, 'Automation: when would you pick Flow, validation rules or Apex? Prepare an example for each.', A + '#why-declarative', 'Why declarative'),
        day(5, 'Run your first mock interview round of 10 questions.', 'mock-interview.html', 'Mock interview'),
        day(6, 'Apex: triggers, bulkification and governor limits.', X + '#governor-limits', 'Governor limits'),
        day(7, 'SOQL: do the intermediate challenges and explain each query aloud.', 'soql-practice.html#c6', 'SOQL practice'),
        day(8, 'Integration: REST, events and when to use each.', I + '#integration-patterns', 'Integration patterns'),
        day(9, 'Design patterns and SOLID: prepare two stories about applying them.', 'design-patterns.html', 'Design patterns'),
        day(10, 'Run a second mock round, with a topic you are weakest in.', 'mock-interview.html', 'Mock interview'),
        day(11, 'Review the flashcards for every question you marked missed or partly right.', 'interview-questions.html', 'Interview questions'),
        day(12, 'Prepare your own stories: a project you are proud of, a problem you solved, a mistake you learned from.', 'glossary.html', 'Glossary'),
        day(13, 'Run a final mock round of 15 questions with the timer on.', 'mock-interview.html', 'Mock interview'),
        day(14, 'Rest, skim the cheat sheets, and read the latest trending notes so you can talk about what is new.', 'trending-archive.html', 'Trending')
      ]
    }
  ];
  if (typeof module !== 'undefined' && module.exports) module.exports = plans; else root.FN_PLANS = plans;
})(typeof window !== 'undefined' ? window : this);
