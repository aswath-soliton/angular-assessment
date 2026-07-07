import {
  APIRequestContext,
  expect,
  Locator,
  Page,
  Request,
  test
} from '@playwright/test';

test.describe.configure({ mode: 'serial' });

const seededStudentName = 'Aanya Rao';
const createdStudentName = `Playwright Student ${Date.now()}`;
const updatedDepartment = 'Playwright QA';
const updatedInterests = ['Automation', 'Reliability'];

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await expect(
    page.getByRole('heading', { name: 'Students Table Maintainer' })
  ).toBeVisible();
  await expect(page.getByTestId('students-page-title')).toHaveText(
    'Students Overview'
  );
});

test('loads the seeded dashboard data and interests API records', async ({
  page,
  request
}) => {
  await expect(page.getByTestId('table-caption')).toHaveText('6 visible rows');
  await expect(page.getByText(seededStudentName)).toBeVisible();
  await expect(page.locator('.hero-insights')).toContainText('Active students');
  await expect(page.locator('.hero-insights')).toContainText('Alumni');
  await expect(page.locator('.hero-insights')).toContainText('Upcoming');

  const seededStudent = await findStudentByName(request, seededStudentName);
  expect(seededStudent).not.toBeNull();
  await expectStudentInterests(request, seededStudent!.id, [
    'Machine Learning',
    'Robotics',
    'Badminton'
  ]);
});

test('applies all visible filters through the UI and resets them', async ({
  page
}) => {
  const filteredRequest = page.waitForRequest((request) => {
    const url = new URL(request.url());
    return (
      request.method() === 'GET' &&
      url.pathname.endsWith('/api/students') &&
      url.searchParams.get('studentNameOperator') === 'equals' &&
      url.searchParams.get('studentNameValue') === 'Aanya' &&
      url.searchParams.get('departmentOperator') === 'equals' &&
      url.searchParams.get('departmentValue') === 'Computer Science' &&
      url.searchParams.get('enrolmentDateOperator') === 'before' &&
      url.searchParams.get('enrolmentDateValue') === '2023-01-01'
    );
  });

  await setNimbleValue(page.getByTestId('filter-student-name'), 'Aanya');
  await setNimbleValue(
    page.getByTestId('filter-department'),
    'Computer Science'
  );
  await setNimbleValue(page.getByTestId('filter-enrolment-date'), '2023-01-01');

  await filteredRequest;
  await expect(page.getByTestId('table-caption')).toHaveText('1 visible rows');
  await expect(page.getByText('Aanya Rao')).toBeVisible();
  await expect(page.getByText('Leah Wilson')).toHaveCount(0);

  await page.getByTestId('reset-filters-button').click();

  await expect(page.getByTestId('table-caption')).toHaveText('6 visible rows');
  await expect(page.getByText('Leah Wilson')).toBeVisible();
});

test('supports alternate filter operators through the service and issues the expected API query', async ({
  page
}) => {
  const filteredRequest = page.waitForRequest((request) => {
    const url = new URL(request.url());
    return (
      request.method() === 'GET' &&
      url.pathname.endsWith('/api/students') &&
      url.searchParams.get('studentNameOperator') === 'notEquals' &&
      url.searchParams.get('studentNameValue') === 'Aanya' &&
      url.searchParams.get('departmentOperator') === 'notEquals' &&
      url.searchParams.get('departmentValue') === 'Computer Science' &&
      url.searchParams.get('enrolmentDateOperator') === 'after' &&
      url.searchParams.get('enrolmentDateValue') === '2019-01-01'
    );
  });

  await updateFiltersThroughComponent(page, {
    studentNameOperator: 'notEquals',
    studentNameValue: 'Aanya',
    departmentOperator: 'notEquals',
    departmentValue: 'Computer Science',
    enrolmentDateOperator: 'after',
    enrolmentDateValue: '2019-01-01'
  });

  await filteredRequest;
  await expect(page.getByTestId('table-caption')).toHaveText('3 visible rows');
  await expect(page.getByText('Aanya Rao')).toHaveCount(0);
  await expect(page.getByText('Vikram Shah')).toBeVisible();
  await expect(page.getByText('Mira Thomas')).toBeVisible();
  await expect(page.getByText('Sara Khan')).toBeVisible();
});

test('shows validation feedback in the create drawer', async ({ page }) => {
  await page.getByTestId('open-create-drawer').click();
  await expect(page.getByTestId('student-drawer')).toBeVisible();

  await page.getByTestId('drawer-submit').click();

  await expect(page.getByTestId('drawer-error')).toHaveText(
    'Fix the highlighted form fields before saving.'
  );
  await expect(page.getByTestId('field-error-name')).toHaveText(
    'Student name is required.'
  );
  await expect(page.getByTestId('field-error-department')).toHaveText(
    'Department is required.'
  );
  await expect(page.getByTestId('field-error-enrolment-date')).toHaveText(
    'Enrolment date is required.'
  );
});

test('creates a student and sends the POST payload with interests', async ({
  page,
  request
}) => {
  let createdStudentId: string | null = null;

  try {
    await page.getByTestId('open-create-drawer').click();
    await expect(page.getByTestId('student-drawer')).toBeVisible();

    await setNimbleValue(page.getByTestId('drawer-student-name'), createdStudentName);
    await setNimbleValue(
      page.getByTestId('drawer-department'),
      'Quality Engineering'
    );
    await setNimbleValue(page.getByTestId('drawer-enrolment-date'), '2025-08-11');
    await setNimbleValue(
      page.getByTestId('drawer-interests'),
      'Testing, Tooling'
    );

    const createRequestPromise = page.waitForRequest((nextRequest) => {
      return (
        nextRequest.method() === 'POST' &&
        new URL(nextRequest.url()).pathname.endsWith('/api/students')
      );
    });

    await page.getByTestId('drawer-submit').click();

    const createRequest = await createRequestPromise;
    expect(createRequest.postDataJSON()).toEqual({
      name: createdStudentName,
      department: 'Quality Engineering',
      enrolmentDate: '2025-08-11',
      manualStatus: null,
      interests: ['Testing', 'Tooling']
    });

    await expect(page.getByTestId('student-drawer')).toBeHidden();
    await expect(page.getByTestId('table-caption')).toHaveText('7 visible rows');
    await expect(page.getByText(createdStudentName)).toBeVisible();

    const createdStudent = await findStudentByName(request, createdStudentName);
    expect(createdStudent).not.toBeNull();
    createdStudentId = createdStudent!.id;
    await expectStudentInterests(request, createdStudentId, [
      'Testing',
      'Tooling'
    ]);
  } finally {
    if (createdStudentId) {
      await deleteStudentById(request, createdStudentId);
    }
  }
});

test('updates a student and persists both record and interests changes', async ({
  page,
  request
}) => {
  const studentId = await createStudentFixture(request, {
    name: `${createdStudentName} Edit`,
    department: 'Original Department',
    enrolmentDate: '2024-08-11',
    interests: ['Legacy Interest']
  });

  try {
    await page.reload();
    await expect(page.getByText(`${createdStudentName} Edit`)).toBeVisible();

    await openDrawerFromComponent(page, 'edit', studentId);
    await expect(page.getByTestId('student-drawer')).toBeVisible();

    await setNimbleValue(page.getByTestId('drawer-department'), updatedDepartment);
    await setNimbleValue(
      page.getByTestId('drawer-interests'),
      updatedInterests.join(', ')
    );

    const updateStudentRequestPromise = page.waitForRequest((nextRequest) => {
      const url = new URL(nextRequest.url());
      return (
        nextRequest.method() === 'PUT' &&
        url.pathname.endsWith(`/api/students/${studentId}`)
      );
    });
    const updateInterestsRequestPromise = page.waitForRequest((nextRequest) => {
      const url = new URL(nextRequest.url());
      return (
        nextRequest.method() === 'PUT' &&
        url.pathname.endsWith(`/api/students/${studentId}/interests`)
      );
    });

    await page.getByTestId('drawer-submit').click();

    const updateStudentRequest = await updateStudentRequestPromise;
    const updateInterestsRequest = await updateInterestsRequestPromise;

    expect(updateStudentRequest.postDataJSON()).toEqual({
      id: studentId,
      name: `${createdStudentName} Edit`,
      department: updatedDepartment,
      enrolmentDate: '2024-08-11',
      manualStatus: null
    });
    expect(updateInterestsRequest.postDataJSON()).toEqual({
      interests: updatedInterests
    });

    await expect(page.getByTestId('student-drawer')).toBeHidden();
    await expect(page.getByText(updatedDepartment)).toBeVisible();

    const updatedStudent = await findStudentByName(
      request,
      `${createdStudentName} Edit`
    );
    expect(updatedStudent?.department).toBe(updatedDepartment);
    await expectStudentInterests(request, studentId, updatedInterests);
  } finally {
    await deleteStudentById(request, studentId);
  }
});

test('deletes a student, deletes interests first, and removes both API records', async ({
  page,
  request
}) => {
  const studentId = await createStudentFixture(request, {
    name: `${createdStudentName} Delete`,
    department: 'Operations',
    enrolmentDate: '2024-08-11',
    interests: ['Temporary Interest', 'Cleanup Target']
  });

  await page.reload();
  await expect(page.getByText(`${createdStudentName} Delete`)).toBeVisible();

  const deleteRequests: string[] = [];
  const deleteRequestListener = (nextRequest: Request) => {
    if (nextRequest.method() !== 'DELETE') {
      return;
    }

    const pathname = new URL(nextRequest.url()).pathname;
    if (pathname.endsWith(`/api/students/${studentId}/interests`)) {
      deleteRequests.push(pathname);
    }
    if (pathname.endsWith(`/api/students/${studentId}`)) {
      deleteRequests.push(pathname);
    }
  };

  page.on('request', deleteRequestListener);

  try {
    await openDrawerFromComponent(page, 'delete', studentId);
    await expect(page.getByTestId('student-drawer')).toBeVisible();
    await expect(page.getByTestId('drawer-delete-card')).toContainText(
      `${createdStudentName} Delete`
    );

    const deleteInterestsRequestPromise = page.waitForRequest((nextRequest) => {
      const url = new URL(nextRequest.url());
      return (
        nextRequest.method() === 'DELETE' &&
        url.pathname.endsWith(`/api/students/${studentId}/interests`)
      );
    });
    const deleteStudentRequestPromise = page.waitForRequest((nextRequest) => {
      const url = new URL(nextRequest.url());
      return (
        nextRequest.method() === 'DELETE' &&
        url.pathname.endsWith(`/api/students/${studentId}`)
      );
    });

    await page.getByTestId('drawer-submit').click();

    await deleteInterestsRequestPromise;
    await deleteStudentRequestPromise;

    await expect(page.getByTestId('student-drawer')).toBeHidden();
    await expect(page.getByText(`${createdStudentName} Delete`)).toHaveCount(0);
    await expect(page.getByTestId('table-caption')).toHaveText('6 visible rows');

    expect(deleteRequests.slice(0, 2)).toEqual([
      `/api/students/${studentId}/interests`,
      `/api/students/${studentId}`
    ]);
    expect(await findStudentById(request, studentId)).toBeNull();
    await expectStudentInterestsMissing(request, studentId);
  } finally {
    page.off('request', deleteRequestListener);
    await deleteStudentById(request, studentId);
  }
});

test('refreshes the table data on the polling interval', async ({ page }) => {
  const polledStudentName = `${createdStudentName} Poll`;
  let interceptedCalls = 0;

  await page.route('**/api/students?*', async (route) => {
    interceptedCalls += 1;
    const response = await route.fetch();
    const students = (await response.json()) as Array<Record<string, unknown>>;

    await route.fulfill({
      response,
      json: [
        ...students,
        {
          id: 'ST-9999',
          name: polledStudentName,
          department: 'Polling Department',
          enrolmentDate: '2025-07-01',
          interests: ['Polling'],
          manualStatus: null
        }
      ]
    });
  });

  await expect
    .poll(() => interceptedCalls, {
      timeout: 7000
    })
    .toBeGreaterThan(0);

  await expect(page.getByTestId('table-caption')).toHaveText('7 visible rows', {
    timeout: 7000
  });
  await expect(page.getByText(polledStudentName)).toBeVisible();
});

async function setNimbleValue(locator: Locator, value: string): Promise<void> {
  await locator.evaluate((element, nextValue) => {
    const host = element as HTMLElement & { value?: string };
    host.value = nextValue;
    host.setAttribute('value', nextValue);
    host.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    host.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
  }, value);
}

async function updateFiltersThroughComponent(
  page: Page,
  filters: {
    studentNameOperator: 'equals' | 'notEquals';
    studentNameValue: string;
    departmentOperator: 'equals' | 'notEquals';
    departmentValue: string;
    enrolmentDateOperator: 'before' | 'after';
    enrolmentDateValue: string;
  }
): Promise<void> {
  await page.waitForFunction(() => {
    const ng = (
      window as Window & {
        ng?: { getComponent?: (node: Element | null) => unknown };
      }
    ).ng;
    return typeof ng?.getComponent === 'function';
  });

  await page.evaluate((nextFilters) => {
    const ng = (
      window as Window & {
        ng?: { getComponent?: (node: Element | null) => Record<string, unknown> };
      }
    ).ng;
    const host = document.querySelector('app-students-table');
    const component = ng?.getComponent?.(host);

    if (!component) {
      throw new Error('Unable to access the students table component instance.');
    }

    const draftFilters = component.draftFilters as {
      set: (value: typeof nextFilters) => void;
    };
    const service = component.studentsTableMaintainerService as {
      updateFilters: (value: typeof nextFilters) => void;
    };

    draftFilters.set(nextFilters);
    service.updateFilters(nextFilters);
  }, filters);
}

async function openDrawerFromComponent(
  page: Page,
  mode: 'edit' | 'delete',
  studentId: string
): Promise<void> {
  await page.waitForFunction(() => {
    const ng = (
      window as Window & {
        ng?: { getComponent?: (node: Element | null) => unknown };
      }
    ).ng;
    return typeof ng?.getComponent === 'function';
  });

  await page.evaluate(
    ({ drawerMode, id }) => {
      const ng = (
        window as Window & {
          ng?: {
            getComponent?: (
              node: Element | null
            ) => Record<string, (...args: unknown[]) => void>;
          };
        }
      ).ng;
      const host = document.querySelector('app-students-table');
      const component = ng?.getComponent?.(host);

      if (!component) {
        throw new Error('Unable to access the students table component instance.');
      }

      if (drawerMode === 'edit') {
        component.openEditDrawer(id);
        return;
      }

      component.openDeleteDrawer(id);
    },
    { drawerMode: mode, id: studentId }
  );
}

async function createStudentFixture(
  request: APIRequestContext,
  fixture: {
    name: string;
    department: string;
    enrolmentDate: string;
    interests: string[];
  }
): Promise<string> {
  const response = await request.post('/api/students', {
    data: {
      name: fixture.name,
      department: fixture.department,
      enrolmentDate: fixture.enrolmentDate,
      manualStatus: null,
      interests: fixture.interests
    }
  });

  expect(response.ok()).toBeTruthy();
  const student = (await response.json()) as { id: string };
  return student.id;
}

async function deleteStudentById(
  request: APIRequestContext,
  studentId: string
): Promise<void> {
  const interestsResponse = await request.delete(`/api/students/${studentId}/interests`);
  expect([204, 404]).toContain(interestsResponse.status());

  const studentResponse = await request.delete(`/api/students/${studentId}`);
  expect([204, 404]).toContain(studentResponse.status());
}

async function expectStudentInterests(
  request: APIRequestContext,
  studentId: string,
  interests: string[]
): Promise<void> {
  const response = await request.get(`/api/students/${studentId}/interests`);
  expect(response.ok()).toBeTruthy();
  const body = (await response.json()) as string[];
  expect(body).toEqual(interests);
}

async function expectStudentInterestsMissing(
  request: APIRequestContext,
  studentId: string
): Promise<void> {
  const response = await request.get(`/api/students/${studentId}/interests`);
  expect(response.status()).toBe(404);
}

async function findStudentById(
  request: APIRequestContext,
  studentId: string
): Promise<{ id: string; name: string; department: string; interests: string[] } | null> {
  const response = await request.get('/api/students');
  expect(response.ok()).toBeTruthy();
  const students = (await response.json()) as Array<{
    id: string;
    name: string;
    department: string;
    interests: string[];
  }>;

  return students.find((student) => student.id === studentId) ?? null;
}

async function findStudentByName(
  request: APIRequestContext,
  name: string
): Promise<{ id: string; name: string; department: string; interests: string[] } | null> {
  const response = await request.get(
    `/api/students?studentNameOperator=equals&studentNameValue=${encodeURIComponent(name)}`
  );
  expect(response.ok()).toBeTruthy();
  const students = (await response.json()) as Array<{
    id: string;
    name: string;
    department: string;
    interests: string[];
  }>;

  return students.find((student) => student.name === name) ?? null;
}
