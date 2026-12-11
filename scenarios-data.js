/* Scenario walkthroughs: original "a customer asks for X, what do you do?" cases.
 * Each option scores 2 (best), 1 (works but has a catch) or 0 (avoid). Every scenario has 3 decisions.
 * Link targets are checked by tools/check-site.js. */
(function (root) {
  var S = [
    {
      id: 'stalled-deals', title: 'Stalled deals need a nudge', level: 'Admin', time: '5 min',
      ask: 'The sales director says: "Deals over 50,000 sit in the same stage for weeks and nobody notices. Can Salesforce nag the owner?" You are the admin.',
      steps: [
        { q: 'Which tool do you reach for first?', opts: [
          { t: 'Write an Apex scheduled class that scans all opportunities every night.', s: 0, fb: 'It would work, but it is code to build, test and maintain for a job that clicks can do. Start with declarative tools and move to code only if limits or complexity force it.' },
          { t: 'Build a scheduled Flow that finds open large opportunities and notifies the owner.', s: 2, fb: 'Right. A scheduled flow runs on a timetable, can filter records with conditions, and can send a notification or create a task without code.' },
          { t: 'Add a validation rule that blocks saving the opportunity.', s: 0, fb: 'Validation rules only fire when someone saves a record. A stalled deal is one nobody is touching, so it would never trigger.' }
        ] },
        { q: 'How do you decide what "stalled" means?', opts: [
          { t: 'Ask the director for a number of days per stage, then build the condition from a field that shows when the stage last changed.', s: 2, fb: 'Good. A rule needs an agreed definition and a data source. Confirm the threshold with the business rather than guessing it.' },
          { t: 'Pick 30 days yourself so you can ship today.', s: 1, fb: 'It saves a meeting, but the threshold is a business decision. If it is wrong, reps will ignore every alert.' },
          { t: 'Notify on every open opportunity every day so nothing is missed.', s: 0, fb: 'Alert fatigue is the failure mode. If everything is flagged, nothing is. Keep alerts rare and meaningful.' }
        ] },
        { q: 'Where do you build and test it?', opts: [
          { t: 'Directly in production, because it is only a notification.', s: 0, fb: 'Even a notification flow can email the wrong people or loop. Test where a mistake costs nothing.' },
          { t: 'In a sandbox, test with a few sample opportunities, then deploy through your normal release path.', s: 2, fb: 'Right. Build in a sandbox, prove the filter and the message with test records, then deploy.' },
          { t: 'In a sandbox, but skip testing because the logic is simple.', s: 1, fb: 'Right place, missing step. Simple flows still fail on edge cases such as empty owners or inactive users.' }
        ] }
      ],
      sum: 'Use the simplest tool that fits the trigger (time, not a save), get the business to define the rule, and prove it in a sandbox first.',
      links: [['automation.html#flow-builder', 'Flow Builder'], ['cheat-sheets.html#flow', 'Flow cheat sheet']]
    },
    {
      id: 'team-cases', title: 'Managers should see only their team\'s cases', level: 'Admin', time: '6 min',
      ask: 'Support managers can currently see every case in the company. Leadership wants each manager to see only their own team\'s cases, and agents only their own.',
      steps: [
        { q: 'What is the first change to the sharing model?', opts: [
          { t: 'Set the Case organization-wide default to Private.', s: 2, fb: 'Right. Start from the most restrictive access and then open it up where needed. The default can only be widened by other tools, never narrowed.' },
          { t: 'Remove "View All" from the profile of every agent and leave the default alone.', s: 1, fb: 'That helps only if View All was the cause. If the default is Public Read Only, everyone still sees every case.' },
          { t: 'Hide the Cases tab from agents.', s: 0, fb: 'Hiding a tab does not hide records. Users can still reach cases through reports, search and related lists.' }
        ] },
        { q: 'Managers must see their team\'s cases. How do they gain it?', opts: [
          { t: 'Build the role hierarchy so each manager\'s role sits above their agents\' roles.', s: 2, fb: 'Right. With "Grant Access Using Hierarchies" on, managers inherit access to records owned by users below them.' },
          { t: 'Make every manager a system administrator.', s: 0, fb: 'That grants far more than case visibility and breaks least privilege.' },
          { t: 'Create a sharing rule per manager.', s: 1, fb: 'It works but does not scale. Every reorganisation means editing rules. Use the hierarchy for management access.' }
        ] },
        { q: 'Two agents on different teams sometimes work the same case. What now?', opts: [
          { t: 'Use manual sharing, a case team, or a criteria-based sharing rule depending on how predictable the pattern is.', s: 2, fb: 'Good. Predictable patterns suit a rule, one-off cases suit manual sharing, and recurring collaborators suit a case team.' },
          { t: 'Set the default back to Public Read/Write so it just works.', s: 0, fb: 'That undoes the original requirement for the sake of an exception. Open access narrowly instead.' },
          { t: 'Reassign the case to a shared user.', s: 0, fb: 'Shared logins hide who did the work and break auditing. Share the record, not the identity.' }
        ] }
      ],
      sum: 'Go from closed to open: restrictive default, hierarchy for managers, and targeted sharing for the exceptions.',
      links: [['security-sharing.html#security-model', 'The security model'], ['cheat-sheets.html#security', 'Security cheat sheet']]
    },
    {
      id: 'duplicate-leads', title: 'Duplicate leads are piling up', level: 'Admin', time: '5 min',
      ask: 'Marketing complains that the same person appears three or four times as a lead, and reps are calling them repeatedly.',
      steps: [
        { q: 'How do you stop new duplicates?', opts: [
          { t: 'Create a matching rule and a duplicate rule that alerts or blocks on creating a lead with a matching email.', s: 2, fb: 'Right. Matching rules define what counts as the same record, and duplicate rules decide what happens when it is found.' },
          { t: 'Ask reps to search before creating a lead.', s: 0, fb: 'Training helps, but it does not cover imports, web forms and integrations, which are common sources.' },
          { t: 'Add a validation rule comparing the email field to every existing lead.', s: 0, fb: 'A validation rule cannot search other records. Duplicate management exists for exactly this.' }
        ] },
        { q: 'What about the duplicates already in the system?', opts: [
          { t: 'Report on likely duplicates, review them with the business, then merge them.', s: 2, fb: 'Good. Merging chooses a winning record and preserves related data, and a human review catches false matches.' },
          { t: 'Mass delete every lead that shares an email with another.', s: 0, fb: 'You would destroy history and may delete the record that actually has the activity.' },
          { t: 'Leave them, since the new rule stops new ones.', s: 1, fb: 'New duplicates stop, but the reps keep calling people twice from the old data.' }
        ] },
        { q: 'A web form creates leads through an integration. Will your duplicate rule apply?', opts: [
          { t: 'Check the rule\'s behaviour for API and import creation, and test it with a sample submission.', s: 2, fb: 'Right. How duplicate rules behave can depend on how a record is created (user interface, API or import), so do not assume. Prove it with a test.' },
          { t: 'Assume it will, since rules apply everywhere.', s: 0, fb: 'Assumptions are the risk. Behaviour can depend on how the record is created, so test it.' },
          { t: 'Assume it will not, and rebuild the check in Apex.', s: 1, fb: 'You might do needless work. Test first to learn what actually happens.' }
        ] }
      ],
      sum: 'Prevent new duplicates with matching and duplicate rules, clean up old ones with review, and test every entry path.',
      links: [['platform-crm-basics.html#data-management', 'Data management'], ['glossary.html#duplicate-rule', 'Glossary: duplicate rule']]
    },
    {
      id: 'soql-101', title: '"Too many SOQL queries: 101"', level: 'Developer', time: '7 min',
      ask: 'A support rep reports an error saving a batch of cases: "Too many SOQL queries: 101". The trigger works fine for one record at a time.',
      steps: [
        { q: 'What do you suspect first?', opts: [
          { t: 'A SOQL query inside a loop over the trigger\'s records.', s: 2, fb: 'Right. One record means one query; 200 records means 200. The limit is 100 queries in a synchronous transaction.' },
          { t: 'The org needs more API calls.', s: 0, fb: 'API call limits are a different limit. This error is the per-transaction query count.' },
          { t: 'A bug in the standard Case object.', s: 0, fb: 'Blame your own code first. The platform behaves identically for everyone.' }
        ] },
        { q: 'How do you fix it?', opts: [
          { t: 'Collect the ids first, run one query outside the loop, and read the results from a Map.', s: 2, fb: 'Right. That is bulkification: one query for the whole batch, then lookups in memory.' },
          { t: 'Wrap the query in try and catch so the error is hidden.', s: 0, fb: 'A limit exception cannot be caught. It ends the transaction.' },
          { t: 'Move the trigger logic into a future method.', s: 1, fb: 'Asynchronous contexts have higher limits, but it only delays the problem and changes behaviour. Fix the loop.' }
        ] },
        { q: 'How do you prove the fix?', opts: [
          { t: 'Write a test that inserts 200 cases in one DML and asserts the outcome.', s: 2, fb: 'Right. 200 is the chunk size for trigger batches, so it exposes limit problems that a one-record test hides.' },
          { t: 'Test with one case and check it still works.', s: 0, fb: 'That passed before the fix too. The bug only appears at volume.' },
          { t: 'Deploy and wait for users to report.', s: 0, fb: 'Users are not a test suite.' }
        ] }
      ],
      sum: 'Queries inside loops fail at volume. Query once, keep results in a Map, and always test with 200 records.',
      links: [['apex-development.html#governor-limits', 'Governor limits'], ['apex-practice.html', 'Apex practice'], ['cheat-sheets.html#apex', 'Apex cheat sheet']]
    },
    {
      id: 'big-import', title: 'Import 300,000 legacy accounts', level: 'Admin', time: '6 min',
      ask: 'A company is moving from an old CRM. They have 300,000 accounts and 900,000 contacts to load, and the contacts must link to the right accounts.',
      steps: [
        { q: 'Which tool do you use?', opts: [
          { t: 'The Data Import Wizard, because it is the simplest.', s: 1, fb: 'It is limited in size and object support, so it is a poor fit for this volume.' },
          { t: 'Data Loader (or another Bulk API tool), loading accounts first and then contacts.', s: 2, fb: 'Right. Bulk loading handles volume, and parents must exist before children.' },
          { t: 'Type them in manually in batches.', s: 0, fb: 'No.' }
        ] },
        { q: 'How do contacts find their accounts?', opts: [
          { t: 'Put the old system\'s id in an external id field on Account and reference it from the contact file.', s: 2, fb: 'Right. External ids let you relate rows without first looking up Salesforce ids, and make later reloads safe with upsert.' },
          { t: 'Match by account name in a spreadsheet.', s: 1, fb: 'Names are not unique and are often misspelled. Use a key designed for matching.' },
          { t: 'Load contacts without accounts and fix them later.', s: 0, fb: 'You would create 900,000 orphan contacts and a larger cleanup job.' }
        ] },
        { q: 'What do you do before the real load?', opts: [
          { t: 'Do a trial load in a sandbox, check counts and sample records, and plan how to handle automation that fires on insert.', s: 2, fb: 'Right. A rehearsal finds mapping errors cheaply, and triggers or flows can slow a load or send real emails.' },
          { t: 'Load straight into production overnight.', s: 0, fb: 'If the mapping is wrong, you now have 1.2 million bad rows to clean up.' },
          { t: 'Back up production only.', s: 1, fb: 'A backup is wise, but without a rehearsal you still find errors in production.' }
        ] }
      ],
      sum: 'Use a bulk tool, load parents first, relate with external ids, and rehearse in a sandbox before production.',
      links: [['architecture-integration.html#data-loader', 'Data Loader'], ['platform-crm-basics.html#data-management', 'Data management']]
    },
    {
      id: 'missing-field', title: '"I cannot see the Discount field"', level: 'Admin', time: '5 min',
      ask: 'A sales rep says the Discount field is missing from an opportunity. Her colleague sees it fine.',
      steps: [
        { q: 'What do you check first?', opts: [
          { t: 'Field-level security for her profile and permission sets, then the page layout she uses.', s: 2, fb: 'Right. A field is visible only if she has access to it and it is on her layout (or the record page).' },
          { t: 'Whether the field has data.', s: 0, fb: 'A field is still visible when empty. Visibility is controlled by security and layout.' },
          { t: 'Reinstall the mobile app.', s: 0, fb: 'The rep did not mention a device. Check the configuration.' }
        ] },
        { q: 'FLS is the cause. How do you grant access?', opts: [
          { t: 'Add the field to a permission set and assign it to the people who need it.', s: 2, fb: 'Right. Permission sets let you add access without changing the profile everyone shares.' },
          { t: 'Make the field visible to every profile.', s: 1, fb: 'That fixes her problem and creates a bigger one if the field is sensitive.' },
          { t: 'Give her the System Administrator profile.', s: 0, fb: 'Far too much access for one field.' }
        ] },
        { q: 'How do you confirm it is fixed?', opts: [
          { t: 'Use "Login as" if your org allows it, or check the user\'s effective access, and then ask her to confirm.', s: 2, fb: 'Right. See what she sees, and close the loop with the user.' },
          { t: 'Assume it works because the setup page looks right.', s: 1, fb: 'A page layout or another setting could still hide it.' },
          { t: 'Wait to see if she complains again.', s: 0, fb: 'Verify rather than hope.' }
        ] }
      ],
      sum: 'Visibility is security plus layout. Fix access with a permission set, and verify as the user.',
      links: [['security-sharing.html#field-level-security', 'Field-level security'], ['cheat-sheets.html#security', 'Security cheat sheet']]
    },
    {
      id: 'callout-on-save', title: 'Call an outside system when a record saves', level: 'Developer', time: '7 min',
      ask: 'When an opportunity closes won, the finance system must be told. Finance has a REST API. A developer has put the HTTP call straight into the opportunity trigger and it fails.',
      steps: [
        { q: 'Why does it fail?', opts: [
          { t: 'A callout cannot be made synchronously from a trigger, because the transaction holds an uncommitted database change.', s: 2, fb: 'Right. Make the callout in an asynchronous context such as a Queueable that allows callouts.' },
          { t: 'Salesforce blocks all outbound HTTP.', s: 0, fb: 'Callouts are allowed, with endpoint configuration and limits.' },
          { t: 'The finance API is down.', s: 0, fb: 'You have no evidence of that. The failure is a platform rule.' }
        ] },
        { q: 'What is the better design?', opts: [
          { t: 'Enqueue a Queueable that implements Database.AllowsCallouts, or publish a platform event that a subscriber handles.', s: 2, fb: 'Right. Both move the callout out of the save and keep users from waiting on a slow external system.' },
          { t: 'Make the user click a button after saving.', s: 1, fb: 'It would work, but people forget, and the integration should not depend on memory.' },
          { t: 'Loop and retry the callout inside the trigger until it works.', s: 0, fb: 'It cannot work there, and loops hit limits.' }
        ] },
        { q: 'How do you handle the endpoint and credentials?', opts: [
          { t: 'Use a Named Credential so the URL and authentication are configuration, not code.', s: 2, fb: 'Right. Named credentials keep secrets out of code and let the endpoint differ per org.' },
          { t: 'Hard-code the URL and API key in the class.', s: 0, fb: 'Secrets in code are a security and deployment problem.' },
          { t: 'Store the key in a custom field on the opportunity.', s: 0, fb: 'Anyone who can see the field can see the key.' }
        ] }
      ],
      sum: 'Do callouts asynchronously, decouple the save from the integration, and keep endpoints and secrets in configuration.',
      links: [['architecture-integration.html#integration-patterns', 'Integration patterns'], ['apex-development.html#apex-triggers', 'Apex triggers']]
    },
    {
      id: 'discount-approval', title: 'Discounts over 20% need approval', level: 'Admin', time: '6 min',
      ask: 'Sales leadership wants any quote with a discount above 20% to be approved by the regional sales manager before it can be sent.',
      steps: [
        { q: 'Which feature fits?', opts: [
          { t: 'An approval process, with entry criteria on discount greater than 20%.', s: 2, fb: 'Right. Approval processes route a record to approvers, lock it while pending, and record the decision.' },
          { t: 'A validation rule that blocks any discount above 20%.', s: 1, fb: 'It prevents the case instead of routing it. Some large discounts are legitimate and need a decision, not a wall.' },
          { t: 'An email alert to the manager with no further action.', s: 0, fb: 'An email gives no way to approve, no lock and no audit trail.' }
        ] },
        { q: 'Who should approve?', opts: [
          { t: 'The manager field or role hierarchy, so the right approver is found automatically.', s: 2, fb: 'Right. Dynamic approvers survive reorganisations. Named individuals do not.' },
          { t: 'One named person for all regions.', s: 1, fb: 'It works until they are on holiday. Plan for absence too.' },
          { t: 'Let the rep pick any approver.', s: 0, fb: 'It defeats the control.' }
        ] },
        { q: 'What should happen while approval is pending?', opts: [
          { t: 'Lock the record so the discount cannot change, and unlock it on approval or rejection.', s: 2, fb: 'Right. Without a lock, the rep could change the discount after approval.' },
          { t: 'Leave the record editable for flexibility.', s: 0, fb: 'The approved number could differ from what is sent.' },
          { t: 'Lock it forever, even after approval.', s: 1, fb: 'The approved record would need an admin for every legitimate change.' }
        ] }
      ],
      sum: 'Use an approval process for decisions, find approvers dynamically, and lock the record while the decision is pending.',
      links: [['automation.html#approval-processes', 'Approval processes'], ['cheat-sheets.html#flow', 'Flow cheat sheet']]
    }
  ];
  if (typeof module !== 'undefined' && module.exports) module.exports = S; else root.FN_SCENARIOS = S;
})(typeof window !== 'undefined' ? window : this);
