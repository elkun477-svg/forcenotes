/* Sample org for the SOQL practice page. Fictional data, fixed so challenge answers never change. */
(function (root) {
  var users = [
    { Id: '005A01', Name: 'Maya Brooks', Title: 'Account Executive', IsActive: true },
    { Id: '005A02', Name: 'Daniel Okafor', Title: 'Sales Manager', IsActive: true },
    { Id: '005A03', Name: 'Priya Nair', Title: 'Support Lead', IsActive: true },
    { Id: '005A04', Name: 'Tom Hughes', Title: 'Solutions Engineer', IsActive: false }
  ];
  var accounts = [
    { Id: '001A01', Name: 'Acme Corporation', Industry: 'Manufacturing', Type: 'Customer', AnnualRevenue: 52000000, NumberOfEmployees: 480, BillingCountry: 'USA', Rating: 'Hot', OwnerId: '005A01', CreatedDate: '2024-02-14' },
    { Id: '001A02', Name: 'Globex Industries', Industry: 'Manufacturing', Type: 'Customer', AnnualRevenue: 210000000, NumberOfEmployees: 2300, BillingCountry: 'Germany', Rating: 'Warm', OwnerId: '005A02', CreatedDate: '2023-11-03' },
    { Id: '001A03', Name: 'Initech Software', Industry: 'Technology', Type: 'Prospect', AnnualRevenue: 18000000, NumberOfEmployees: 120, BillingCountry: 'USA', Rating: 'Warm', OwnerId: '005A01', CreatedDate: '2025-01-20' },
    { Id: '001A04', Name: 'Umbrella Health', Industry: 'Healthcare', Type: 'Customer', AnnualRevenue: 95000000, NumberOfEmployees: 900, BillingCountry: 'UK', Rating: 'Hot', OwnerId: '005A02', CreatedDate: '2024-06-09' },
    { Id: '001A05', Name: 'Stark Energy', Industry: 'Energy', Type: 'Partner', AnnualRevenue: 340000000, NumberOfEmployees: 4100, BillingCountry: 'USA', Rating: null, OwnerId: '005A02', CreatedDate: '2022-09-12' },
    { Id: '001A06', Name: 'Wayne Logistics', Industry: 'Transportation', Type: 'Customer', AnnualRevenue: 67000000, NumberOfEmployees: 760, BillingCountry: 'Canada', Rating: 'Cold', OwnerId: '005A01', CreatedDate: '2024-10-28' },
    { Id: '001A07', Name: 'Hooli Cloud', Industry: 'Technology', Type: 'Customer', AnnualRevenue: 480000000, NumberOfEmployees: 5200, BillingCountry: 'USA', Rating: 'Hot', OwnerId: '005A03', CreatedDate: '2023-03-30' },
    { Id: '001A08', Name: 'Pied Piper Data', Industry: 'Technology', Type: 'Prospect', AnnualRevenue: 4200000, NumberOfEmployees: 35, BillingCountry: 'USA', Rating: 'Warm', OwnerId: '005A01', CreatedDate: '2025-04-17' },
    { Id: '001A09', Name: 'Soylent Foods', Industry: 'Food & Beverage', Type: 'Customer', AnnualRevenue: 29000000, NumberOfEmployees: 310, BillingCountry: 'France', Rating: 'Cold', OwnerId: '005A03', CreatedDate: '2024-08-01' },
    { Id: '001A10', Name: 'Cyberdyne Systems', Industry: 'Technology', Type: 'Other', AnnualRevenue: null, NumberOfEmployees: 90, BillingCountry: 'Japan', Rating: null, OwnerId: '005A02', CreatedDate: '2025-02-11' },
    { Id: '001A11', Name: 'Tyrell Biotech', Industry: 'Healthcare', Type: 'Prospect', AnnualRevenue: 76000000, NumberOfEmployees: 640, BillingCountry: 'USA', Rating: 'Hot', OwnerId: '005A01', CreatedDate: '2025-05-22' },
    { Id: '001A12', Name: 'Oscorp Labs', Industry: 'Healthcare', Type: 'Customer', AnnualRevenue: 12000000, NumberOfEmployees: 150, BillingCountry: 'UK', Rating: 'Warm', OwnerId: '005A03', CreatedDate: '2023-12-05' }
  ];
  var contacts = [
    ['003A01', 'Alice', 'Walker', '001A01', 'VP Operations', 'alice.walker@acme.example', true],
    ['003A02', 'Ben', 'Carter', '001A01', 'Procurement Lead', 'ben.carter@acme.example', false],
    ['003A03', 'Chloe', 'Meyer', '001A02', 'CIO', 'chloe.meyer@globex.example', true],
    ['003A04', 'Dev', 'Patel', '001A02', 'IT Manager', 'dev.patel@globex.example', false],
    ['003A05', 'Elena', 'Rossi', '001A02', 'Buyer', null, false],
    ['003A06', 'Frank', 'Lopez', '001A03', 'CTO', 'frank.lopez@initech.example', true],
    ['003A07', 'Grace', 'Kim', '001A04', 'Head of Clinical Systems', 'grace.kim@umbrella.example', true],
    ['003A08', 'Hassan', 'Ali', '001A04', 'Finance Director', 'hassan.ali@umbrella.example', false],
    ['003A09', 'Isla', 'Murray', '001A05', 'Energy Programme Lead', 'isla.murray@stark.example', true],
    ['003A10', 'Jack', 'Nolan', '001A05', 'Supply Chain Lead', 'jack.nolan@stark.example', false],
    ['003A11', 'Kara', 'Singh', '001A06', 'Fleet Manager', 'kara.singh@wayne.example', true],
    ['003A12', 'Liam', 'Evans', '001A07', 'Director of Engineering', 'liam.evans@hooli.example', true],
    ['003A13', 'Mei', 'Tanaka', '001A07', 'Platform Architect', 'mei.tanaka@hooli.example', false],
    ['003A14', 'Noah', 'Fischer', '001A07', 'Procurement Lead', null, false],
    ['003A15', 'Olivia', 'Grant', '001A08', 'Founder', 'olivia.grant@piedpiper.example', true],
    ['003A16', 'Pavel', 'Novak', '001A09', 'Operations Manager', 'pavel.novak@soylent.example', false],
    ['003A17', 'Quinn', 'Reyes', '001A10', 'Research Lead', 'quinn.reyes@cyberdyne.example', true],
    ['003A18', 'Rosa', 'Alvarez', '001A11', 'Chief Medical Officer', 'rosa.alvarez@tyrell.example', true],
    ['003A19', 'Sam', 'Okoye', '001A12', 'Lab Manager', 'sam.okoye@oscorp.example', false],
    ['003A20', 'Tina', 'Brandt', null, 'Freelance Consultant', 'tina.brandt@example.com', false]
  ].map(function (c) { return { Id: c[0], FirstName: c[1], LastName: c[2], AccountId: c[3], Title: c[4], Email: c[5], HasOptedOutOfEmail: !c[5], IsPrimary: c[6] }; });
  var opps = [
    ['006A01', 'Acme Plant Upgrade', '001A01', 'Closed Won', 120000, 100, '2025-03-15', 'New Business'],
    ['006A02', 'Acme Service Renewal', '001A01', 'Negotiation', 45000, 80, '2026-01-31', 'Existing Business'],
    ['006A03', 'Globex EMEA Rollout', '001A02', 'Proposal', 380000, 50, '2026-02-28', 'New Business'],
    ['006A04', 'Globex Training Package', '001A02', 'Closed Won', 22000, 100, '2025-06-30', 'Existing Business'],
    ['006A05', 'Initech Pilot', '001A03', 'Qualification', 30000, 20, '2026-03-31', 'New Business'],
    ['006A06', 'Umbrella Ward Systems', '001A04', 'Closed Won', 260000, 100, '2025-09-12', 'New Business'],
    ['006A07', 'Umbrella Support Plan', '001A04', 'Closed Lost', 40000, 0, '2025-11-01', 'Existing Business'],
    ['006A08', 'Stark Grid Analytics', '001A05', 'Negotiation', 520000, 75, '2026-01-15', 'New Business'],
    ['006A09', 'Wayne Fleet Tracking', '001A06', 'Prospecting', 90000, 10, '2026-04-30', 'New Business'],
    ['006A10', 'Hooli Data Platform', '001A07', 'Closed Won', 750000, 100, '2025-12-20', 'New Business'],
    ['006A11', 'Hooli Security Add-on', '001A07', 'Proposal', 150000, 50, '2026-02-14', 'Existing Business'],
    ['006A12', 'Hooli Training', '001A07', 'Closed Lost', 18000, 0, '2025-08-08', 'Existing Business'],
    ['006A13', 'Pied Piper Starter', '001A08', 'Qualification', 12000, 20, '2026-03-10', 'New Business'],
    ['006A14', 'Soylent Line Automation', '001A09', 'Closed Won', 64000, 100, '2025-07-21', 'New Business'],
    ['006A15', 'Cyberdyne Research Licence', '001A10', 'Prospecting', 55000, 10, '2026-05-15', 'New Business'],
    ['006A16', 'Tyrell Lab Suite', '001A11', 'Negotiation', 310000, 80, '2026-01-25', 'New Business'],
    ['006A17', 'Oscorp Compliance Pack', '001A12', 'Closed Won', 27000, 100, '2025-10-05', 'Existing Business'],
    ['006A18', 'Acme Safety Audit', '001A01', 'Closed Lost', 15000, 0, '2025-04-19', 'Existing Business'],
    ['006A19', 'Globex Analytics Seat Pack', '001A02', 'Prospecting', 48000, 10, '2026-06-30', 'Existing Business'],
    ['006A20', 'Stark Field Sensors', '001A05', 'Closed Won', 410000, 100, '2025-05-28', 'New Business']
  ].map(function (o) { return { Id: o[0], Name: o[1], AccountId: o[2], StageName: o[3], Amount: o[4], Probability: o[5], CloseDate: o[6], Type: o[7], IsClosed: o[3].indexOf('Closed') === 0, IsWon: o[3] === 'Closed Won' }; });
  var cases = [
    ['500A01', '00001001', 'Login page times out', '001A01', '003A01', 'High', 'Open', 'Web', '2025-11-02'],
    ['500A02', '00001002', 'Invoice shows wrong tax rate', '001A02', '003A03', 'Medium', 'Closed', 'Email', '2025-10-14'],
    ['500A03', '00001003', 'Cannot export report', '001A07', '003A12', 'Low', 'Open', 'Web', '2025-11-20'],
    ['500A04', '00001004', 'Data sync delayed', '001A07', '003A13', 'High', 'Escalated', 'Phone', '2025-11-21'],
    ['500A05', '00001005', 'Password reset email missing', '001A04', '003A07', 'Medium', 'Closed', 'Email', '2025-09-30'],
    ['500A06', '00001006', 'Dashboard totals look off', '001A05', '003A09', 'Medium', 'Open', 'Web', '2025-11-18'],
    ['500A07', '00001007', 'Request for extra user licences', '001A03', '003A06', 'Low', 'Closed', 'Email', '2025-08-22'],
    ['500A08', '00001008', 'Mobile app crashes on launch', '001A06', '003A11', 'High', 'Open', 'Phone', '2025-11-25'],
    ['500A09', '00001009', 'Sandbox refresh failed', '001A02', '003A04', 'High', 'Escalated', 'Web', '2025-11-12'],
    ['500A10', '00001010', 'Training session reschedule', '001A12', '003A19', 'Low', 'Closed', 'Email', '2025-07-04'],
    ['500A11', '00001011', 'API limit warning', '001A07', '003A12', 'Medium', 'Open', 'Web', '2025-11-27'],
    ['500A12', '00001012', 'Duplicate contacts created', '001A01', '003A02', 'Low', 'Closed', 'Email', '2025-06-17'],
    ['500A13', '00001013', 'Unable to attach large files', '001A09', '003A16', 'Low', 'Open', 'Email', '2025-11-05'],
    ['500A14', '00001014', 'Report folder permissions', '001A11', '003A18', 'Medium', 'Closed', 'Web', '2025-10-01']
  ].map(function (c) { return { Id: c[0], CaseNumber: c[1], Subject: c[2], AccountId: c[3], ContactId: c[4], Priority: c[5], Status: c[6], Origin: c[7], CreatedDate: c[8], IsClosed: c[6] === 'Closed' }; });

  // IsPrimary marks the main contact at an account; contacts without an email address are treated as opted out.

  var schema = {
    User: { label: 'User', fields: { Id: 'id', Name: 'string', Title: 'string', IsActive: 'boolean' }, parents: {}, children: {} },
    Account: {
      label: 'Account',
      fields: { Id: 'id', Name: 'string', Industry: 'string', Type: 'string', AnnualRevenue: 'number', NumberOfEmployees: 'number', BillingCountry: 'string', Rating: 'string', OwnerId: 'id', CreatedDate: 'date' },
      parents: { Owner: { object: 'User', field: 'OwnerId' } },
      children: { Contacts: { object: 'Contact', field: 'AccountId' }, Opportunities: { object: 'Opportunity', field: 'AccountId' }, Cases: { object: 'Case', field: 'AccountId' } }
    },
    Contact: {
      label: 'Contact',
      fields: { Id: 'id', FirstName: 'string', LastName: 'string', AccountId: 'id', Title: 'string', Email: 'string', HasOptedOutOfEmail: 'boolean', IsPrimary: 'boolean' },
      parents: { Account: { object: 'Account', field: 'AccountId' } },
      children: { Cases: { object: 'Case', field: 'ContactId' } }
    },
    Opportunity: {
      label: 'Opportunity',
      fields: { Id: 'id', Name: 'string', AccountId: 'id', StageName: 'string', Amount: 'number', Probability: 'number', CloseDate: 'date', Type: 'string', IsClosed: 'boolean', IsWon: 'boolean' },
      parents: { Account: { object: 'Account', field: 'AccountId' } },
      children: {}
    },
    Case: {
      label: 'Case',
      fields: { Id: 'id', CaseNumber: 'string', Subject: 'string', AccountId: 'id', ContactId: 'id', Priority: 'string', Status: 'string', Origin: 'string', CreatedDate: 'date', IsClosed: 'boolean' },
      parents: { Account: { object: 'Account', field: 'AccountId' }, Contact: { object: 'Contact', field: 'ContactId' } },
      children: {}
    }
  };
  var data = { User: users, Account: accounts, Contact: contacts, Opportunity: opps, Case: cases };
  var out = { schema: schema, data: data };
  if (typeof module !== 'undefined' && module.exports) module.exports = out; else root.FN_SOQL_DATA = out;
})(typeof window !== 'undefined' ? window : this);
