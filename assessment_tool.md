### Task 1: StudentsTable Component and Service

**Objective**:
Create a `StudentsTable` component with the following attributes:

- **Id**: string
- **Name**: string
- **Department**: string
- **Interests**: string[]
- **Enrolment Date**: string
- **Status**: calculated based on the enrolment date

**Status Conditions**:
- **Alumni**: If enrolment date is more than 6 years before the current date.
- **Recent Pass out**: If enrolment date is between 4 and 6 years before the current date.
- **Current Student**: If enrolment date is within the last 4 years.
- **Upcoming**: If enrolment date is after the current date.

The student details should be fetched by subscribing to an observable `studentDetails$` from the `StudentsTableMaintainerService`.

**Additional Features**:
- Provide an option to delete a student record via a kebab menu in the table. The deletion should be handled by a method in the `StudentsTableMaintainerService`.

**Service Requirements**:
Create a service called `StudentsTableMaintainerService` which should include:
- **studentDetails$**: An observable that fetches student details using `StudentsHttpClient`. The student’s interests should also be fetched using `StudentsInterestsHttpClient` and integrated into the student details. The observable should emit updated student data every 5 seconds.
- **Delete Method**: A method to delete student data, ensuring that the associated interests are also removed.

**Supporting Services**:
- **StudentsHttpClient**: A new service responsible for making HTTP API calls for querying and deleting student details.
- **StudentsInterestsHttpClient**: A new service responsible for making HTTP API calls for querying and deleting student interests.

**Testing Requirements**:
- Write test cases for the `StudentsTable` component, `StudentsTableMaintainerService`, `StudentsHttpClient`, and `StudentsInterestsHttpClient`.
- Test both component properties and DOM elements using page objects.
- Test subscriptions by mimicking the actual workflow, using mocks and spies as needed.

### Task 2: Filtering and Querying

**Objective**:
Enhance the `StudentsTable` to include filtering by:
- **Student Name**: [equals, does not equal]
- **Department**: [equals, does not equal]
- **Enrolment Date**: [before, after]

**Implementation**:
The filtering should be server-side. A query should be formed and sent to the API based on the selected filters. The filtered data should update the table content and be retained across refreshes due to polling.

**Testing Requirements**:
- Add test cases for the filtering feature, ensuring that the correct data is queried and displayed.

### Task 3: Configurable Auto-Refresh Interval

**Objective**:
Allow users to configure the auto-refresh interval for data updates.

**Implementation**:
Provide a dropdown with the following options: [5 sec, 10 sec, 30 sec]. Adjust the polling interval based on the selected option.

**Testing Requirements**:
- Update test cases to verify that data is queried at the correct interval based on the user’s selection.

### Task 4: Acceptance Testing with Playwright

**Objective**:
Write acceptance tests using the Playwright library.

**Implementation**:
Cover all end-user workflows involved in the application, ensuring comprehensive testing.

----------------------- Appendix -------------------------------

### File Structure Guidelines

- **components/students-table/**:
  - `students-table.component.ts`
  - `students-table.component.spec.ts`
  - `students-table.component.scss`
  - `students-table.component.html`
 
- **services/**:
  - **students-interest-http-client/**: `students-interest-http-client.ts`, `.spec.ts`
  - **students-http-client/**: `students-http-client.ts`, `.spec.ts`
  - **students-table-maintainer-service/**: `students-table-maintainer-service.ts`, `.spec.ts`
 
- **models/**: All model files.
 
- **page-objects/**: All page object files.
 
- **mocks/**: All mock files.
 
- **constants/**: All constant values.

---

## Feature-by-Feature Prerequisites Table

Use this as the working order for the assessment. It follows the Angular delivery rules in `frontend_angular_skills.md` and the Nimble-first UI rules in `design_skills.md`.

| Feature | What to build | Prerequisites | Angular control points | Design control points | Done check |
| --- | --- | --- | --- | --- | --- |
| Project foundation | Confirm repo can build, define folders from appendix, add base models/constants | Angular app installs and builds, folder structure created, API contract understood | Use standalone Angular structure, typed models, constants for status labels and refresh values | Confirm Nimble package/components are available before building UI; do not mix UI libraries | `npm run build` passes and folder structure is ready |
| Student models and status rules | Create student, interest, query filter, refresh interval models; implement status calculation utility | Task brief reviewed, current date rule agreed | Keep status logic in TypeScript, cover year-boundary edge cases with tests | No UI impact yet | Status utility returns correct values for alumni, recent pass out, current student, upcoming |
| `StudentsHttpClient` | Query students and delete students | API endpoints, request/response shapes, Angular `HttpClient` setup | One service owns student API calls, keep methods typed, keep query params explicit | No custom visual work | Service can request students and delete one student via tests |
| `StudentsInterestsHttpClient` | Query interests and delete interests | Interest endpoints and student-to-interest relation known | One service owns interest API calls, typed responses, no duplicated request code | No custom visual work | Service can fetch and delete interests via tests |
| `StudentsTableMaintainerService` base flow | Build `studentDetails$`, merge students with interests, poll every 5 seconds | Both HTTP clients done, models done | Use RxJS `timer`, `switchMap`, `combineLatest` or equivalent, keep one source of truth for polling | No UI yet | Stream emits merged rows every 5 seconds |
| `StudentsTableComponent` table UI | Render rows, columns, interest list, enrolment date, derived status | Maintainer service emits view data | Keep component thin, use async/template subscription, page object friendly selectors | Use Nimble table if available, plus Nimble empty/loading/error patterns and tokens | Table renders all required fields and states |
| Delete from kebab menu | Add row action to delete student and related interests | Table rows render, maintainer delete method available | Keep orchestration in maintainer service, component only triggers action | Use Nimble menu/dialog if available, keyboard accessible action flow | Deleting a row removes student and linked interests |
| Server-side filtering | Add filters for name, department, enrolment date and push query to API | Base table working, query model ready | Use reactive forms plus state subjects, polling must reuse active filters after refresh | Use Nimble form controls; keep layout responsive and token-based | Filtered query hits API correctly and table keeps filtered results while polling |
| Configurable auto-refresh | Add dropdown for `5 sec`, `10 sec`, `30 sec` and update polling | Maintainer service owns interval state | Interval should drive polling stream centrally, not multiple subscriptions | Use Nimble select/dropdown component if available | Table refreshes on selected cadence and tests verify timing |
| Unit tests | Add specs for component and all services | Implementation complete enough to exercise workflows | Use mocks, spies, fake timers, page objects, DOM plus property assertions | No visual customization in tests | All core logic and DOM workflows are covered |
| Playwright acceptance tests | Add end-to-end flows for load, filter, delete, refresh interval | App runnable with stable test data/mocks | Cover end-user workflows, keep selectors reliable | Validate accessible interactions, not fragile CSS-only hooks | Playwright passes for critical workflows |

## Concise Build Order

Follow this order to stay in control:

1. Set up models, constants, and folder structure.
2. Implement `StudentsHttpClient` and `StudentsInterestsHttpClient`.
3. Implement `StudentsTableMaintainerService` with 5-second polling.
4. Build `StudentsTableComponent` with loading, empty, and error states.
5. Add delete from the kebab menu.
6. Add server-side filters.
7. Add configurable refresh interval.
8. Add unit tests.
9. Add Playwright acceptance tests.

## Important Notes Before You Start

* `frontend_angular_skills.md` was empty, so the Angular implementation guide has now been defined from this assessment brief.
* `design_skills.md` requires Nimble components and tokens. This repository does not currently show a Nimble dependency, so confirm or install the Nimble package before starting UI implementation.
* Do not build custom table, menu, form, or dialog components if Nimble already provides them.
