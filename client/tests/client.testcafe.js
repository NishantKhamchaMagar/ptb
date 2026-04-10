import { Selector } from 'testcafe';

fixture`Student Management Client Tests`
  .page`http://localhost:3000`
  .beforeEach(async t => {
    await t.wait(1000);
  });

// Test 1: Page loads correctly
test('Page loads with correct title and elements', async t => {
  await t
    .expect(Selector('h1').innerText).contains('Student Management System')
    .expect(Selector('#studentTable').exists).ok()
    .expect(Selector('#addStudentBtn').exists).ok()
    .expect(Selector('#searchInput').exists).ok();
});

// Test 2: Student table has 20+ records
test('Student table displays 20+ records', async t => {
  const rowCount = await Selector('#studentTableBody tr').count;
  
  await t
    .expect(rowCount).gte(20)
    .expect(Selector('th').nth(0).innerText).contains('ID')
    .expect(Selector('th').nth(1).innerText).contains('First Name')
    .expect(Selector('th').nth(2).innerText).contains('Last Name')
    .expect(Selector('th').nth(3).innerText).contains('Email')
    .expect(Selector('th').nth(4).innerText).contains('Course')
    .expect(Selector('th').nth(5).innerText).contains('Year')
    .expect(Selector('th').nth(6).innerText).contains('GPA')
    .expect(Selector('th').nth(7).innerText).contains('Status');
});

// Test 3: Statistics are displayed correctly
test('Statistics show total students and average GPA', async t => {
  const totalCount = await Selector('#totalCount').innerText;
  const avgGpa = await Selector('#avgGpa').innerText;
  
  await t
    .expect(parseInt(totalCount)).gte(20)
    .expect(parseFloat(avgGpa)).gte(0)
    .expect(parseFloat(avgGpa)).lte(4);
});

// Test 4: Search functionality works
test('Search filters students by name', async t => {
  const searchInput = Selector('#searchInput');
  
  const initialCount = await Selector('#studentTableBody tr').count;
  
  await t
    .typeText(searchInput, 'John')
    .wait(500);
  
  const filteredCount = await Selector('#studentTableBody tr').count;
  
  await t
    .expect(filteredCount).gt(0)
    .expect(filteredCount).lte(initialCount);
  
  await t
    .selectText(searchInput)
    .pressKey('delete')
    .wait(500);
  
  const resetCount = await Selector('#studentTableBody tr').count;
  await t.expect(resetCount).eql(initialCount);
});

// Test 5: Add Student modal opens and closes
test('Add Student button opens modal with correct form', async t => {
  await t
    .click('#addStudentBtn')
    .expect(Selector('#studentModal').visible).ok()
    .expect(Selector('#modalTitle').innerText).contains('Add Student')
    .expect(Selector('#firstName').exists).ok()
    .expect(Selector('#lastName').exists).ok()
    .expect(Selector('#email').exists).ok()
    .expect(Selector('#course').exists).ok()
    .expect(Selector('#year').exists).ok()
    .expect(Selector('#gpa').exists).ok()
    .expect(Selector('#status').exists).ok()
    .click('.close')
    .expect(Selector('#studentModal').visible).notOk();
});

// Test 6: Create a new student
test('Create new student successfully', async t => {
  const uniqueEmail = `test_${Date.now()}@test.com`;
  const testFirstName = 'E2ETest';
  const testLastName = 'User';
  
  await t
    .click('#addStudentBtn')
    .typeText('#firstName', testFirstName)
    .typeText('#lastName', testLastName)
    .typeText('#email', uniqueEmail)
    .typeText('#course', 'Automation Testing')
    .typeText('#year', '2')
    .typeText('#gpa', '3.8')
    .click('#studentForm button[type="submit"]')
    .wait(2000);
  
  const tableText = await Selector('#studentTableBody').innerText;
  await t
    .expect(tableText).contains(uniqueEmail)
    .expect(tableText).contains(testFirstName)
    .expect(tableText).contains(testLastName);
});

// Test 7: Edit existing student
test('Edit student works correctly', async t => {
  const firstNameCell = Selector('#studentTableBody tr').nth(0).find('td').nth(1);
  const newName = `Updated_${Date.now()}`;
  
  await t
    .click(Selector('.btn-edit').nth(0))
    .expect(Selector('#modalTitle').innerText).contains('Edit Student')
    .typeText('#firstName', newName, { replace: true })
    .click('#studentForm button[type="submit"]')
    .wait(2000);
  
  const updatedName = await Selector('#studentTableBody tr').nth(0).find('td').nth(1).innerText;
  await t.expect(updatedName).contains(newName);
});

// Test 8: Form validation - prevents empty submission
test('Form validates required fields', async t => {
  await t
    .click('#addStudentBtn')
    .click('#studentForm button[type="submit"]')
    .wait(500);
  
  await t.expect(Selector('#studentModal').visible).ok();
  await t.click('.close');
});

// Test 9: GPA and Year input validation
test('GPA and Year inputs accept valid ranges', async t => {
  await t
    .click('#addStudentBtn')
    .typeText('#year', '5')
    .typeText('#gpa', '4.5')
    .click('#studentForm button[type="submit"]')
    .wait(500);
  
  await t.expect(Selector('#studentModal').visible).ok();
  
  await t
    .typeText('#year', '2', { replace: true })
    .typeText('#gpa', '3.5', { replace: true })
    .typeText('#firstName', 'Valid')
    .typeText('#lastName', 'User')
    .typeText('#email', `valid_${Date.now()}@test.com`)
    .typeText('#course', 'Computer Science')
    .click('#studentForm button[type="submit"]')
    .wait(2000);
  
  await t.expect(Selector('#studentModal').visible).notOk();
});

// Test 10: Status dropdown has options
test('Status dropdown has active and graduated options', async t => {
  await t
    .click('#addStudentBtn')
    .click('#status');
  
  const activeOption = Selector('#status option[value="active"]');
  const graduatedOption = Selector('#status option[value="graduated"]');
  
  await t
    .expect(activeOption.exists).ok()
    .expect(graduatedOption.exists).ok()
    .click('.close');
});

// Test 11: Responsive design
test('Table is responsive and scrollable', async t => {
  await t.resizeWindow(480, 800);
  
  await t
    .expect(Selector('.table-container').exists).ok()
    .expect(Selector('#studentTable').exists).ok();
  
  await t.resizeWindow(1920, 1080);
});

// Test 12: Cancel edit does not change student
test('Cancel edit does not change student', async t => {
  const firstNameCell = Selector('#studentTableBody tr').nth(0).find('td').nth(1);
  const originalName = await firstNameCell.innerText;
  
  await t
    .click(Selector('.btn-edit').nth(0))
    .expect(Selector('#modalTitle').innerText).contains('Edit Student')
    .typeText('#firstName', 'TemporaryChange', { replace: true })
    .click('.close')
    .wait(500);
  
  const unchangedName = await Selector('#studentTableBody tr').nth(0).find('td').nth(1).innerText;
  await t.expect(unchangedName).eql(originalName);
});

// Test 13: Search input can be cleared
test('Search input can be cleared', async t => {
  const searchInput = Selector('#searchInput');
  
  await t
    .typeText(searchInput, 'Computer Science')
    .wait(500);
  
  const filteredCount = await Selector('#studentTableBody tr').count;
  await t.expect(filteredCount).gt(0);
  
  await t
    .selectText(searchInput)
    .pressKey('delete')
    .wait(500);
  
  const resetCount = await Selector('#studentTableBody tr').count;
  await t.expect(resetCount).gte(20);
});