# Frontend Angular Delivery Guide

Use this guide together with `assessment_tool.md` and `design_skills.md` when building the assessment.

## Working Rules

Use Angular for:

* standalone components
* dependency injection
* routing if needed
* reactive forms
* RxJS polling and composition
* service-driven business logic
* testable state transitions

Prefer:

* small focused services
* typed models in `models/`
* constants in `constants/`
* page objects for component tests
* mocks for API and timer workflows
* container logic in TypeScript, not templates

Avoid:

* template-heavy business logic
* untyped `any`
* duplicated API logic across services
* tightly coupling DOM code to HTTP code

## Assessment Build Pattern

Implement features in this order:

1. Define models and constants.
2. Add HTTP client services for students and interests.
3. Add maintainer service that composes data and polling.
4. Add the students table component.
5. Add delete workflow.
6. Add server-side filtering.
7. Add configurable refresh interval.
8. Add unit tests.
9. Add Playwright acceptance tests.

This order keeps data flow stable before UI complexity grows.

## RxJS Expectations

Use RxJS to keep polling and filtering explicit.

Prefer:

* `BehaviorSubject` for filter and refresh inputs
* `combineLatest` for query state composition
* `switchMap` for server requests
* `timer` for polling
* `map` for status derivation
* `shareReplay` only when the stream must be shared safely

Polling should be driven by state, not duplicated subscriptions.

## Component Expectations

`StudentsTableComponent` should:

* subscribe through the template when practical
* expose simple view-model data
* keep column definitions and menu actions predictable
* render loading, empty, and error states
* keep filters and refresh controls easy to test

## Service Expectations

`StudentsHttpClient` should own:

* query students
* delete student
* filter query building input contract

`StudentsInterestsHttpClient` should own:

* query interests by student
* delete interests by student

`StudentsTableMaintainerService` should own:

* combining student and interest data
* polling cadence
* status calculation
* delete orchestration
* filter state
* refresh interval state

## Testing Expectations

Unit tests should cover:

* status calculation edge cases
* polling interval changes
* filter query generation
* merged student plus interests output
* delete workflow ordering
* component DOM rendering
* menu interactions
* filter form interactions

Use page objects to keep DOM tests readable.

Acceptance tests should cover:

* initial table load
* delete flow
* filter flow
* refresh interval change
* polling refresh retaining active filters

## Done Criteria

The feature is ready when:

* the table renders typed student data
* status values match the brief
* delete removes student and interests
* filters are server-side and persist across polling
* refresh interval is user-configurable
* unit tests cover services and component
* Playwright covers end-user flows
* UI uses Nimble components and tokens where available
