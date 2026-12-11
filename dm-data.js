/* Data model builder: choose the relationship type that fits each requirement. Original scenarios for ForceNotes. */
(function (root) {
  var TYPES = [
    { id: 'lookup', label: 'Lookup', short: 'Loose link, optional',
      facts: [['Required?', 'Optional by default. You can make it required.'], ['Delete the parent', 'The link is cleared, or you can block the delete.'], ['Roll-up summaries', 'Not available.'], ['Sharing and owner', 'The child keeps its own owner and sharing.'], ['Move to another parent', 'Always allowed.']] },
    { id: 'md', label: 'Master-detail', short: 'Tight bond, child belongs to parent',
      facts: [['Required?', 'Always. A detail cannot exist without its master.'], ['Delete the parent', 'The detail records are deleted with it.'], ['Roll-up summaries', 'Available on the master.'], ['Sharing and owner', 'The detail inherits the master\'s sharing and has no owner of its own.'], ['Move to another parent', 'Only if "allow reparenting" is switched on.']] },
    { id: 'm2m', label: 'Many-to-many (junction)', short: 'Two masters through a middle object',
      facts: [['How it is built', 'A junction object with two master-detail relationships.'], ['Delete either side', 'The matching junction records are deleted.'], ['Extra data', 'The junction can hold its own fields, such as a date or a status.'], ['Sharing and owner', 'Follows the first (primary) master.'], ['Roll-up summaries', 'Available on both masters.']] },
    { id: 'self', label: 'Self-lookup', short: 'An object linked to itself',
      facts: [['What it is', 'A lookup from an object to the same object, giving a parent and child tree.'], ['Required?', 'Optional, so top-level records have no parent.'], ['Typical use', 'Account hierarchies, categories, reporting lines.'], ['Delete the parent', 'The link on its children is cleared, or the delete is blocked.'], ['Roll-up summaries', 'Not available.']] }
  ];
  var C = [
    { id: 'dm1', level: 'Beginner', title: 'Invoice and line items', a: 'Invoice', b: 'Line item', story: 'A line item makes no sense without an invoice. If an invoice is deleted, its line items must go too, and the invoice must show the total of its line items.', answer: 'md',
      why: { lookup: 'A lookup leaves the line items behind when the invoice is deleted, and cannot roll up a total.', m2m: 'Each line item belongs to exactly one invoice, so no junction is needed.', self: 'These are two different objects.' },
      explain: 'Master-detail fits: the detail cannot exist alone, it is deleted with the master, and the master can have a roll-up summary field for the total.' },
    { id: 'dm2', level: 'Beginner', title: 'Optional primary contact', a: 'Contact', b: 'Opportunity', story: 'An opportunity can name a primary contact, but many do not. If the contact is deleted, the opportunity must stay.', answer: 'lookup',
      why: { md: 'A master-detail would force every opportunity to have a contact and delete it with the contact.', m2m: 'There is one optional contact per opportunity, not a many-to-many link.', self: 'These are two different objects.' },
      explain: 'A lookup is optional and does not delete anything when the contact goes away. It is the right choice for a loose, optional link.' },
    { id: 'dm3', level: 'Beginner', title: 'Students and courses', a: 'Student', b: 'Course', story: 'A student can sign up for many courses, and each course has many students.', answer: 'm2m',
      why: { lookup: 'A lookup holds only one parent, so it cannot connect many on both sides.', md: 'A master-detail also allows only one master per record.', self: 'These are two different objects.' },
      explain: 'Many on both sides needs a junction object, for example Enrollment, with a master-detail to Student and another to Course.' },
    { id: 'dm4', level: 'Beginner', title: 'Company hierarchy', a: 'Account', b: 'Parent account', story: 'A company can have a parent company, which is also an account. Top-level companies have no parent.', answer: 'self',
      why: { lookup: 'A lookup to a different object would not build a tree of accounts.', md: 'A master-detail to itself is not allowed, and a top-level account must be able to have no parent.', m2m: 'A company has one parent, not many.' },
      explain: 'A self-lookup links an object to itself and is optional, so top-level records simply have no parent. This is how the Parent Account field works.' },
    { id: 'dm5', level: 'Intermediate', title: 'Tasks that inherit sharing', a: 'Milestone', b: 'Project task', story: 'A project task is always part of a milestone. Whoever can see the milestone can see its tasks, and the milestone must show how many tasks are open.', answer: 'md',
      why: { lookup: 'A lookup gives the task its own sharing and cannot roll up a count.', m2m: 'Each task belongs to one milestone only.', self: 'These are two different objects.' },
      explain: 'The detail inherits the master\'s sharing, so one rule controls both, and a roll-up summary can count the tasks.' },
    { id: 'dm6', level: 'Intermediate', title: 'Separate owners for expense lines', a: 'Expense report', b: 'Expense line', story: 'Expense lines are entered by different people, each must own their own lines, and lines must be shareable separately from the report.', answer: 'lookup',
      why: { md: 'A detail has no owner and always inherits sharing from the master, which breaks both requirements.', m2m: 'A line belongs to one report, so a junction is not needed.', self: 'These are two different objects.' },
      explain: 'Because the lines need their own owners and sharing, a lookup is the right choice. The trade-off is that you lose roll-up summary fields, so you would total them with a flow.' },
    { id: 'dm7', level: 'Intermediate', title: 'Speakers at events, with a time slot', a: 'Speaker', b: 'Event', story: 'A speaker can appear at many events, an event has many speakers, and each pairing needs its own time slot and status.', answer: 'm2m',
      why: { lookup: 'A lookup cannot link many speakers to many events, and nowhere to store the time slot.', md: 'A single master-detail cannot do many on both sides.', self: 'These are two different objects.' },
      explain: 'A junction object, say Appearance, holds the time slot and status for each speaker and event pairing, and connects both sides.' },
    { id: 'dm8', level: 'Advanced', title: 'Products that must not vanish', a: 'Product', b: 'Case', story: 'A case may mention a product. Many cases refer to one product. Support wants to block anyone from deleting a product while cases still point at it.', answer: 'lookup',
      why: { md: 'A master-detail would delete the cases when the product is deleted, the opposite of what support wants.', m2m: 'This is one product per case, not many-to-many.', self: 'These are two different objects.' },
      explain: 'A lookup can be set to "Don\'t allow deletion of the lookup record that\'s part of a lookup relationship", which blocks the delete while cases still reference the product.' }
  ];
  var api = { TYPES: TYPES, CHALLENGES: C };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.FN_DM = api;
})(typeof window !== 'undefined' ? window : globalThis);
