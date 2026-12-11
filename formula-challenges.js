/* Formula and validation-rule practice challenges. kind: 'formula' (returns a value) or 'validation' (returns TRUE when the
 * record is INVALID, which is how a Salesforce validation rule works). `shown: false` tests are hidden until you check. */
(function (root) {
  var T = '2026-12-11'; // fixed "today" so date answers are repeatable
  var CH = [
    { id: 'f1', kind: 'formula', level: 'Beginner', title: 'Contact label', returnType: 'text', today: T,
      ask: 'Return the contact name, followed by their title in brackets. If the title is blank, return only the name. Example: Ada Lovelace (CTO).',
      schema: { FullName: 'text', Title: 'text' },
      starter: 'FullName',
      tests: [
        { rec: { FullName: 'Ada Lovelace', Title: 'CTO' }, expect: 'Ada Lovelace (CTO)' },
        { rec: { FullName: 'Grace Hopper', Title: '' }, expect: 'Grace Hopper' },
        { rec: { FullName: 'Alan Turing', Title: null }, expect: 'Alan Turing', shown: false },
        { rec: { FullName: 'Linus T', Title: 'Maintainer' }, expect: 'Linus T (Maintainer)', shown: false }],
      hint: 'IF(ISBLANK(Title), ..., ...) and join text with &.',
      solution: 'IF(ISBLANK(Title), FullName, FullName & " (" & Title & ")")' },
    { id: 'f2', kind: 'formula', level: 'Beginner', title: 'Volume discount', returnType: 'number', today: T,
      ask: 'Opportunities over 10,000 get a 10% discount. Return the discount amount. At 10,000 or less, return 0.',
      schema: { Amount: 'number' }, starter: 'Amount',
      tests: [
        { rec: { Amount: 20000 }, expect: 2000 }, { rec: { Amount: 5000 }, expect: 0 },
        { rec: { Amount: 10000 }, expect: 0, shown: false }, { rec: { Amount: 10001 }, expect: 1000.1, shown: false }, { rec: { Amount: null }, expect: 0, shown: false }],
      hint: 'IF(Amount > 10000, Amount * 0.1, 0). Note the boundary: exactly 10,000 gets nothing.',
      solution: 'IF(Amount > 10000, Amount * 0.1, 0)' },
    { id: 'f3', kind: 'formula', level: 'Beginner', title: 'Days open', returnType: 'number', today: T,
      ask: 'How many days has the case been open? Return the number of days between the created date and today. (Today is fixed at 11 December 2026 here.)',
      schema: { Created: 'date' }, starter: 'TODAY()',
      tests: [
        { rec: { Created: '2026-12-01' }, expect: 10 }, { rec: { Created: '2026-12-11' }, expect: 0 },
        { rec: { Created: '2026-01-01' }, expect: 344, shown: false }],
      hint: 'Subtracting one date from another gives a number of days.',
      solution: 'TODAY() - Created' },
    { id: 'f4', kind: 'formula', level: 'Intermediate', title: 'Priority label', returnType: 'text', today: T,
      ask: 'Turn the Priority picklist into a label: High gives "Act now", Medium gives "This week", anything else gives "Later".',
      schema: { Priority: 'picklist' }, starter: 'Priority',
      tests: [
        { rec: { Priority: 'High' }, expect: 'Act now' }, { rec: { Priority: 'Medium' }, expect: 'This week' },
        { rec: { Priority: 'Low' }, expect: 'Later', shown: false }, { rec: { Priority: null }, expect: 'Later', shown: false }],
      hint: 'You cannot use a picklist directly. TEXT(Priority) turns it into text, and CASE() is tidier than nested IFs.',
      solution: 'CASE(TEXT(Priority), "High", "Act now", "Medium", "This week", "Later")' },
    { id: 'f5', kind: 'formula', level: 'Intermediate', title: 'Margin percentage', returnType: 'number', today: T,
      ask: 'Return the margin as a percentage of revenue, rounded to 1 decimal place: (Revenue - Cost) / Revenue x 100. If revenue is 0 or blank, return 0 instead of an error.',
      schema: { Revenue: 'number', Cost: 'number' }, starter: '(Revenue - Cost) / Revenue * 100',
      tests: [
        { rec: { Revenue: 200, Cost: 150 }, expect: 25 }, { rec: { Revenue: 300, Cost: 100 }, expect: 66.7 },
        { rec: { Revenue: 0, Cost: 50 }, expect: 0, shown: false }, { rec: { Revenue: null, Cost: null }, expect: 0, shown: false }],
      hint: 'Guard the division first: IF(Revenue = 0, 0, ...). Then wrap the calculation in ROUND(value, 1).',
      solution: 'IF(Revenue = 0, 0, ROUND((Revenue - Cost) / Revenue * 100, 1))' },
    { id: 'f6', kind: 'formula', level: 'Intermediate', title: 'Initials', returnType: 'text', today: T,
      ask: 'Return the initials in capital letters: the first letter of the first name followed by the first letter of the last name. Ada Lovelace gives AL.',
      schema: { FirstName: 'text', LastName: 'text' }, starter: 'FirstName & LastName',
      tests: [
        { rec: { FirstName: 'ada', LastName: 'lovelace' }, expect: 'AL' }, { rec: { FirstName: 'Grace', LastName: 'Hopper' }, expect: 'GH' },
        { rec: { FirstName: 'Cher', LastName: '' }, expect: 'C', shown: false }],
      hint: 'LEFT(text, 1) takes the first letter. UPPER() capitalises.',
      solution: 'UPPER(LEFT(FirstName, 1) & LEFT(LastName, 1))' },
    { id: 'f7', kind: 'formula', level: 'Intermediate', title: 'Customer tier', returnType: 'text', today: T,
      ask: 'Label accounts by annual revenue: 1,000,000 or more is "Enterprise", 100,000 or more is "Mid-market", everything else (including blank) is "Small".',
      schema: { AnnualRevenue: 'number' }, starter: '"Small"',
      tests: [
        { rec: { AnnualRevenue: 2500000 }, expect: 'Enterprise' }, { rec: { AnnualRevenue: 150000 }, expect: 'Mid-market' },
        { rec: { AnnualRevenue: 99999 }, expect: 'Small', shown: false }, { rec: { AnnualRevenue: 1000000 }, expect: 'Enterprise', shown: false }, { rec: { AnnualRevenue: null }, expect: 'Small', shown: false }],
      hint: 'Check the biggest threshold first, and nest a second IF in the "else" part.',
      solution: 'IF(AnnualRevenue >= 1000000, "Enterprise", IF(AnnualRevenue >= 100000, "Mid-market", "Small"))' },
    { id: 'f8', kind: 'formula', level: 'Advanced', title: 'Renewal date', returnType: 'date', today: T,
      ask: 'Return the renewal date, one year after the start date, as a date. Keep the same month and day. (The tests avoid 29 February.)',
      schema: { StartDate: 'date' }, starter: 'StartDate',
      tests: [
        { rec: { StartDate: '2026-03-15' }, expect: '2027-03-15' }, { rec: { StartDate: '2025-12-31' }, expect: '2026-12-31' },
        { rec: { StartDate: '2024-01-01' }, expect: '2025-01-01', shown: false }],
      hint: 'Build a new date from parts: DATE(year, month, day) with YEAR(), MONTH() and DAY() of the start date.',
      solution: 'DATE(YEAR(StartDate) + 1, MONTH(StartDate), DAY(StartDate))' },
    { id: 'v1', kind: 'validation', level: 'Beginner', title: 'Closed Won needs an amount', returnType: 'checkbox', today: T,
      ask: 'Write a validation rule that blocks saving when the Stage is Closed Won and the Amount is blank or zero. Remember: the rule must return TRUE when the record is INVALID.',
      schema: { Stage: 'picklist', Amount: 'number' }, starter: 'FALSE',
      tests: [
        { rec: { Stage: 'Closed Won', Amount: null }, expect: true }, { rec: { Stage: 'Closed Won', Amount: 5000 }, expect: false },
        { rec: { Stage: 'Prospecting', Amount: null }, expect: false }, { rec: { Stage: 'Closed Won', Amount: 0 }, expect: true, shown: false }],
      hint: 'AND(ISPICKVAL(Stage, "Closed Won"), OR(ISBLANK(Amount), Amount = 0)). Compare picklists with ISPICKVAL.',
      solution: 'AND(ISPICKVAL(Stage, "Closed Won"), OR(ISBLANK(Amount), Amount = 0))' },
    { id: 'v2', kind: 'validation', level: 'Intermediate', title: 'Email must look like an email', returnType: 'checkbox', today: T,
      ask: 'Block saving when an email is entered but has no @ sign. A blank email is allowed.',
      schema: { Email: 'text' }, starter: 'FALSE',
      tests: [
        { rec: { Email: 'ada.example.com' }, expect: true }, { rec: { Email: 'ada@example.com' }, expect: false },
        { rec: { Email: '' }, expect: false, shown: false }, { rec: { Email: null }, expect: false, shown: false }],
      hint: 'You only want to complain when the field is NOT blank AND does NOT contain "@".',
      solution: 'AND(NOT(ISBLANK(Email)), NOT(CONTAINS(Email, "@")))' },
    { id: 'v3', kind: 'validation', level: 'Intermediate', title: 'No past close dates on open deals', returnType: 'checkbox', today: T,
      ask: 'Block saving when an opportunity that is not closed has a close date before today. (Today is fixed at 11 December 2026.)',
      schema: { IsClosed: 'checkbox', CloseDate: 'date' }, starter: 'FALSE',
      tests: [
        { rec: { IsClosed: false, CloseDate: '2026-12-01' }, expect: true }, { rec: { IsClosed: false, CloseDate: '2026-12-20' }, expect: false },
        { rec: { IsClosed: true, CloseDate: '2026-12-01' }, expect: false, shown: false }, { rec: { IsClosed: false, CloseDate: '2026-12-11' }, expect: false, shown: false }],
      hint: 'AND(NOT(IsClosed), CloseDate < TODAY()). A close date of today is still fine.',
      solution: 'AND(NOT(IsClosed), CloseDate < TODAY())' },
    { id: 'v4', kind: 'validation', level: 'Advanced', title: 'Ten-digit phone numbers', returnType: 'checkbox', today: T,
      ask: 'Block saving when a phone number is entered but is not exactly 10 digits (digits only). A blank phone is allowed.',
      schema: { Phone: 'text' }, starter: 'FALSE',
      tests: [
        { rec: { Phone: '5551234567' }, expect: false }, { rec: { Phone: '555-123-4567' }, expect: true },
        { rec: { Phone: '55512345' }, expect: true, shown: false }, { rec: { Phone: '' }, expect: false, shown: false }, { rec: { Phone: '55512345678' }, expect: true, shown: false }],
      hint: 'REGEX(Phone, "[0-9]{10}") matches the whole value. Skip the check when the phone is blank.',
      solution: 'AND(NOT(ISBLANK(Phone)), NOT(REGEX(Phone, "[0-9]{10}")))' }
  ];
  if (typeof module !== 'undefined' && module.exports) module.exports = CH; else root.FN_FORMULA_CHALLENGES = CH;
})(typeof window !== 'undefined' ? window : globalThis);
