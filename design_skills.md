# Nimble Design System Standards

Use Nimble Design System as the primary UI framework and design language.

## Core Principle

Nimble is the source of truth for:

* Components
* Typography
* Colors
* Spacing
* Elevation
* Layout patterns
* Accessibility patterns
* Design tokens
* User interaction patterns

Angular is responsible for:

* Routing
* State management
* Business logic
* Forms
* Services
* API integration
* Application architecture

Do not recreate components that already exist in Nimble.

## Component Usage Hierarchy

Always follow this order:

```text id="s2uhvk"
1. Use existing Nimble component
2. Compose multiple Nimble components
3. Extend Nimble component behavior
4. Build custom component only if absolutely necessary
```

Before creating a component ask:

```text id="8zrr0n"
Does Nimble already provide this?
```

If yes:

```text id="dhr8tz"
Use Nimble
```

Do not build duplicate implementations.

---

## UI Consistency Rules

All screens must follow Nimble standards.

Use:

* Nimble buttons
* Nimble forms
* Nimble dialogs
* Nimble tables
* Nimble cards
* Nimble navigation
* Nimble typography

Avoid mixing UI libraries.

Never mix:

```text id="g8l5jl"
Nimble
Angular Material
PrimeNG
Bootstrap Components
Ant Design Components
```

inside the same application.

One design system should control the entire experience.

---

## Design Token Rules

Never hardcode design values.

Avoid:

```scss id="9db6dn"
background: #1976d2;
padding: 18px;
font-size: 19px;
```

Use Nimble tokens.

Prefer:

```scss id="gc2sl5"
var(--nimble-color-primary)
var(--nimble-spacing-medium)
var(--nimble-font-size-body)
```

or the official token system provided by Nimble.

The design system must own:

* colors
* spacing
* radius
* shadows
* typography
* transitions

---

## Layout Rules

Use modern layout techniques.

Prefer:

```scss id="91v7vk"
display: grid;
display: flex;
```

Avoid layout hacks.

Use:

```scss id="gwx8g6"
auto-fit
auto-fill
minmax()
clamp()
gap
```

for responsive layouts.

Example:

```scss id="b9tqom"
.dashboard-grid {
  display: grid;
  grid-template-columns:
    repeat(auto-fit, minmax(18rem, 1fr));
  gap: var(--nimble-spacing-medium);
}
```

Avoid excessive media queries.

Layouts should adapt naturally.

---

## Responsive Design Standards

Every screen must support:

```text id="8b4bvn"
Mobile
Tablet
Laptop
Desktop
Large Desktop
```

Use fluid sizing.

Prefer:

```scss id="r0x9xg"
width: 100%;
max-width: 80rem;

font-size:
clamp(1rem, 2vw, 1.5rem);
```

Avoid fixed widths.

Avoid pixel-perfect layouts.

Build adaptive layouts.

---

## Form Standards

Use Nimble form components whenever available.

All forms should:

* support keyboard navigation
* support accessibility
* support validation states
* support disabled states
* support loading states

Use Angular Reactive Forms.

Keep validation logic in TypeScript.

Do not place complex validation inside templates.

---

## Table Standards

For tables:

Use Nimble table components.

Support:

* sorting
* filtering
* pagination
* loading state
* empty state
* error state

Large datasets should use:

```text id="1d7ezd"
Virtual Scrolling
```

through Angular CDK when appropriate.

---

## Dialog Standards

Use Nimble modal/dialog components.

Every dialog should support:

* escape key close
* focus trapping
* keyboard navigation
* loading state
* confirmation state

Business logic should remain in Angular services or containers.

Dialogs should focus on presentation.

---

## Accessibility Standards

Accessibility is mandatory.

Every component must support:

* keyboard navigation
* screen readers
* focus states
* semantic HTML
* accessible labels

Prefer:

```html id="2vf1vn"
<button>
```

instead of:

```html id="c7qwpv"
<div (click)="...">
```

unless absolutely required.

Accessibility should be inherited from Nimble whenever possible.

---

## Theming Standards

Use Nimble theming mechanisms.

Do not create separate custom theme systems.

Colors should come from:

```text id="3dj6uv"
Nimble Theme Tokens
```

Support:

* light theme
* dark theme

through Nimble standards if available.

---

## Component Composition Pattern

Prefer composition over customization.

Good:

```text id="o6d2jp"
Nimble Card
   ├── Nimble Header
   ├── Nimble Content
   └── Nimble Actions
```

Bad:

```text id="9xzy8k"
Custom Card
Custom Header
Custom Footer
Custom Button
```

when Nimble already provides them.

---

## Enterprise UI Rule

The UI should feel like:

```text id="6t0ncb"
One Product
One Design Language
One User Experience
```

regardless of how many teams contribute.

Nimble must provide the visual consistency.

Angular must provide the application architecture.

---

## Final Nimble Decision Tree

Before implementing UI:

```text id="0n2j8v"
Does Nimble already have a component?
        |
       Yes
        |
Use Nimble Component
        |
        No
        |
Can multiple Nimble components be composed?
        |
       Yes
        |
Compose Existing Components
        |
        No
        |
Create Minimal Custom Component
```

The goal is maximum consistency, maintainability, accessibility, and design-system compliance across every Angular application.
