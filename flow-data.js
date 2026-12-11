/* Flow practice: step-through questions ("what happens when this record is saved?") and a "which tool?" quiz.
 * Original examples for ForceNotes. Decisions carry a test function, so the path through each flow is computed, not typed in. */
(function (root) {
  var STEP = [
    { id: 'fl1', level: 'Beginner', title: 'Which priority gets set?', timing: 'Before-save record-triggered flow on Opportunity (created or updated)',
      nodes: [
        { id: 's', type: 'start', label: 'Start: Opportunity is created or updated', next: 'd1' },
        { id: 'd1', type: 'decision', label: 'Amount is at least 50,000?', test: function (r) { return r.Amount >= 50000; }, yes: 'a1', no: 'd2' },
        { id: 'a1', type: 'assign', label: 'Set Priority to "Large"', set: { Priority: 'Large' }, next: null },
        { id: 'd2', type: 'decision', label: 'Amount is at least 10,000?', test: function (r) { return r.Amount >= 10000; }, yes: 'a2', no: 'a3' },
        { id: 'a2', type: 'assign', label: 'Set Priority to "Medium"', set: { Priority: 'Medium' }, next: null },
        { id: 'a3', type: 'assign', label: 'Set Priority to "Small"', set: { Priority: 'Small' }, next: null }],
      record: { Amount: 12000, Stage: 'Proposal' }, ask: 'The Amount is 12,000. After the flow runs, what is Priority?',
      options: ['Small', 'Medium', 'Large', 'It stays blank'], answer: 1,
      explain: 'The first decision fails (12,000 is below 50,000), so the flow follows the "No" path to the second decision. 12,000 is at least 10,000, so Priority becomes Medium. Decisions are checked top to bottom, and the first path that matches wins.' },
    { id: 'fl2', level: 'Beginner', title: 'Both conditions, or just one?', timing: 'After-save record-triggered flow on Case (created)',
      nodes: [
        { id: 's', type: 'start', label: 'Start: Case is created', next: 'd1' },
        { id: 'd1', type: 'decision', label: 'Priority is High AND the account Tier is Gold?', test: function (r) { return r.Priority === 'High' && r.Tier === 'Gold'; }, yes: 'a1', no: 'a2' },
        { id: 'a1', type: 'create', label: 'Create a Task: "Call within 1 hour"', next: null },
        { id: 'a2', type: 'end', label: 'Default outcome: do nothing', next: null }],
      record: { Priority: 'High', Tier: 'Silver' }, ask: 'A High priority case arrives for a Silver account. What does the flow do?',
      options: ['Creates the "Call within 1 hour" task', 'Does nothing, the default outcome runs', 'Fails with an error', 'Creates the task, then does nothing else'], answer: 1,
      explain: 'With AND, every condition must be true. The account is Silver, not Gold, so the decision takes the default outcome, which does nothing. Use OR (or separate outcomes) if either condition should be enough.' },
    { id: 'fl3', level: 'Intermediate', title: 'Why only when it newly qualifies?', timing: 'After-save record-triggered flow on Opportunity, "only when a record is updated to meet the condition requirements"',
      nodes: [
        { id: 's', type: 'start', label: 'Start: Opportunity is updated AND Stage is Closed Won', next: 'a1' },
        { id: 'a1', type: 'create', label: 'Create a Task: "Send welcome pack"', next: null }],
      record: { Stage: 'Closed Won', was: 'Closed Won' }, ask: 'An opportunity is already Closed Won. Someone edits its Description and saves. Does the flow run?',
      options: ['Yes, every save runs it', 'No, it only runs when the record changes to meet the condition', 'Yes, but only if the Stage also changes', 'It runs twice'], answer: 1,
      explain: 'That option makes the flow run only when the record goes from not matching to matching. A later edit that keeps it Closed Won does not trigger it, which stops duplicate tasks. Without it, every save of a Closed Won record would create another task.', autoPath: ['s'] },
    { id: 'fl4', level: 'Intermediate', title: 'Updates in a loop', timing: 'After-save flow on Account, loops over its Contacts',
      nodes: [
        { id: 's', type: 'start', label: 'Start: Account is updated', next: 'g' },
        { id: 'g', type: 'get', label: 'Get Records: all Contacts of this Account', next: 'l' },
        { id: 'l', type: 'loop', label: 'Loop over each Contact', next: 'u' },
        { id: 'u', type: 'update', label: 'Update Records: save this Contact (inside the loop)', next: null }],
      record: { Contacts: 300 }, ask: 'The account has 300 contacts. What happens?',
      options: ['All 300 are updated in one operation', 'It may fail, because there are too many separate update operations', 'Only the first contact is updated', 'Nothing, loops cannot update records'], answer: 1,
      explain: 'A flow shares the same governor limits as Apex, including 150 data operations per transaction. An Update Records element inside a loop runs once per contact, so 300 contacts breaks the limit. Add each changed contact to a collection with an Assignment, and update the whole collection once after the loop.', autoPath: ['s', 'g', 'l', 'u'] },
    { id: 'fl5', level: 'Intermediate', title: 'Fix: update after the loop', timing: 'The same flow, rebuilt',
      nodes: [
        { id: 's', type: 'start', label: 'Start: Account is updated', next: 'g' },
        { id: 'g', type: 'get', label: 'Get Records: all Contacts of this Account', next: 'l' },
        { id: 'l', type: 'loop', label: 'Loop over each Contact: set the field, add it to a collection', next: 'u' },
        { id: 'u', type: 'update', label: 'After the loop: Update Records on the collection (one operation)', next: null }],
      record: { Contacts: 300 }, ask: 'With the update placed after the loop, how many Update Records operations run for 300 contacts?',
      options: ['300', '150', '1', '0'], answer: 2,
      explain: 'The loop only builds the collection. One Update Records element then saves all 300 contacts in a single operation, which is the flow version of bulkifying Apex.', autoPath: ['s', 'g', 'l', 'u'] },
    { id: 'fl6', level: 'Intermediate', title: 'Before or after the save?', timing: 'Choosing the trigger timing',
      nodes: [
        { id: 's', type: 'start', label: 'Start: Opportunity is created', next: 'a1' },
        { id: 'a1', type: 'create', label: 'Create a related Task for the account owner', next: null }],
      record: {}, ask: 'This flow must create a related Task. Which trigger timing should it use?',
      options: ['Before-save (fast field updates)', 'After-save (actions and related records)', 'Either one, they are identical', 'Neither, this needs Apex'], answer: 1,
      explain: 'Before-save flows are fast but can only change fields on the triggering record itself. To create or update other records, send emails or call actions, use an after-save flow, where the record already has its ID.', autoPath: ['s', 'a1'] },
    { id: 'fl7', level: 'Advanced', title: 'When the create fails', timing: 'After-save flow with a fault path',
      nodes: [
        { id: 's', type: 'start', label: 'Start: Order is activated', next: 'c' },
        { id: 'c', type: 'create', label: 'Create Records: an Invoice', next: 'e', fault: 'f' },
        { id: 'e', type: 'assign', label: 'Success: set Order.InvoiceCreated = true', next: null },
        { id: 'f', type: 'email', label: 'Fault path: email the admin the error message', next: null }],
      record: { InvoiceValidationFails: true }, ask: 'A validation rule on Invoice rejects the new record. What happens next?',
      options: ['The success path continues anyway', 'The fault path runs and emails the admin, and the success path is skipped', 'The whole flow is silently ignored', 'Salesforce retries the create forever'], answer: 1,
      explain: 'Elements that touch data can have a fault connector. When they fail, the flow follows it instead of the normal path. Without one, the whole flow fails and the user sees a generic error. A fault path lets you log the problem and notify someone.', autoPath: ['s', 'c', 'f'] },
    { id: 'fl8', level: 'Advanced', title: 'A blank value at a decision', timing: 'After-save record-triggered flow on Lead',
      nodes: [
        { id: 's', type: 'start', label: 'Start: Lead is created', next: 'd1' },
        { id: 'd1', type: 'decision', label: 'Country equals "Canada"?', test: function (r) { return r.Country === 'Canada'; }, yes: 'a1', no: 'a2' },
        { id: 'a1', type: 'assign', label: 'Assign to the Canada queue', next: null },
        { id: 'a2', type: 'assign', label: 'Default outcome: assign to the General queue', next: null }],
      record: { Country: '' }, ask: 'The lead was imported with the Country left blank. Where does it go?',
      options: ['Canada queue', 'General queue (the default outcome)', 'It errors because Country is empty', 'It stays unassigned'], answer: 1,
      explain: 'A blank value simply does not equal "Canada", so the decision falls to the default outcome. Always think about the blank case when you design a decision, and give the default outcome a sensible action.' }
  ];

  var PICK = [
    { id: 'pk1', level: 'Beginner', q: 'Stamp the current user\'s region onto the same record whenever it is saved, with no other records involved. Which tool is the best fit?', options: ['Before-save record-triggered flow', 'Apex batch job', 'Approval process', 'Screen flow'], answer: 0, explain: 'A before-save flow updates fields on the triggering record very quickly, with no extra save. It is the lightest tool for this job.' },
    { id: 'pk2', level: 'Beginner', q: 'A manager must sign off on any discount above 20% before the deal can move on. What fits best?', options: ['Roll-up summary field', 'Approval process', 'Validation rule', 'Report'], answer: 1, explain: 'Approval processes route a record to approvers, lock it while pending, and record the decision.' },
    { id: 'pk3', level: 'Beginner', q: 'Stop users saving an Opportunity as Closed Won unless the Amount is filled in. What fits best?', options: ['Validation rule', 'Scheduled flow', 'Workflow email alert', 'Permission set'], answer: 0, explain: 'A validation rule blocks the save and shows an error message when the formula says the record is invalid.' },
    { id: 'pk4', level: 'Intermediate', q: 'Show the total of all child Invoice amounts on the parent Account, automatically, with no code. The relationship is master-detail. What fits best?', options: ['Roll-up summary field', 'Screen flow', 'Email template', 'Sharing rule'], answer: 0, explain: 'A roll-up summary field on the master calculates a count, sum, min or max of its detail records. It needs a master-detail relationship.' },
    { id: 'pk5', level: 'Intermediate', q: 'Walk a support agent through a script: pick a product, answer questions across several pages, then create a case. What fits best?', options: ['Screen flow', 'Before-save flow', 'Validation rule', 'Duplicate rule'], answer: 0, explain: 'A screen flow shows pages to a person and collects their answers, then can create or update records.' },
    { id: 'pk6', level: 'Advanced', q: 'Every night, recalculate a score for two million records using complex logic and callouts. What fits best?', options: ['Record-triggered flow', 'Batch Apex', 'Validation rule', 'Formula field'], answer: 1, explain: 'Very large volumes with heavy logic belong in Batch Apex, which processes records in chunks, each with its own limits. A flow would hit limits.' },
    { id: 'pk7', level: 'Advanced', q: 'When an Opportunity moves to Closed Won, create a Task for the owner and email the account team. What fits best?', options: ['After-save record-triggered flow', 'Before-save record-triggered flow', 'Validation rule', 'Roll-up summary field'], answer: 0, explain: 'Creating related records and sending email needs an after-save flow. Workflow rules and Process Builder have been retired for new automation, so flows are the standard answer.' },
    { id: 'pk8', level: 'Advanced', q: 'A rule must run on a field change and also needs to call an external service with retries and detailed error handling. What is the safest choice?', options: ['Flow only, with no fault handling', 'Apex (possibly called from a flow)', 'Formula field', 'Report subscription'], answer: 1, explain: 'Callouts with retry logic and detailed error handling are easier to control in Apex. A flow can call an invocable Apex action to keep the admin-friendly entry point.' }
  ];

  /* Walk a flow with a record: returns the node ids visited and the field values set along the way. */
  function walk(q) {
    if (q.autoPath) return { path: q.autoPath, set: {} };
    var byId = {}; q.nodes.forEach(function (n) { byId[n.id] = n; });
    var path = [], set = {}, cur = q.nodes[0], guard = 0;
    while (cur && guard++ < 50) {
      path.push(cur.id);
      if (cur.type === 'decision') cur = byId[cur.test(q.record) ? cur.yes : cur.no];
      else { if (cur.set) Object.keys(cur.set).forEach(function (k) { set[k] = cur.set[k]; }); cur = cur.next ? byId[cur.next] : null; }
    }
    return { path: path, set: set };
  }
  var api = { STEP: STEP, PICK: PICK, walk: walk };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.FN_FLOW = api;
})(typeof window !== 'undefined' ? window : globalThis);
