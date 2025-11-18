# Design Guidelines: Mongolian Inventory Management System

## Design Approach
**Selected Framework:** Material Design (adapted for data-heavy applications)
**Rationale:** Utility-focused inventory management system requiring clear information hierarchy, efficient workflows, and consistent patterns for data entry and display.

## Typography
**Font Family:** 
- Primary: 'Inter' from Google Fonts (excellent Cyrillic support for Mongolian)
- Weight variations: 400 (regular), 500 (medium), 600 (semibold)

**Type Scale:**
- Page headers: text-2xl font-semibold (24px)
- Section titles: text-lg font-medium (18px)
- Body text/labels: text-base (16px)
- Product indices/secondary info: text-sm (14px)
- Helper text: text-xs (12px)

## Layout System
**Spacing Units:** Tailwind classes using 2, 4, 6, 8, 12, 16
- Consistent padding: p-4 for cards, p-6 for sections, p-8 for main container
- Element spacing: gap-4 for form fields, gap-6 for section separation
- Margins: mb-6 for section breaks, mb-4 for related elements

**Container Structure:**
- Max width: max-w-7xl mx-auto for main content
- Two-column grid on desktop (lg:grid-cols-2) for Warehouse and Main sections
- Single column on mobile with full-width cards

## Core Components

### Navigation Bar
Top sticky bar (h-16) with:
- Logo/title "Бараа Бүртгэл" (left)
- Primary action buttons (right): "Шинэ Бараа Нэмэх" (Add Product), "Агуулах" (Warehouse)
- Shadow-sm for subtle elevation

### Product Addition Form (Modal)
Clean modal overlay with:
- Centered card (max-w-md)
- Two input fields stacked vertically (gap-4)
- Large, clear labels above inputs
- Primary button at bottom (w-full)

### Search Bar
Prominent search input (h-12) with:
- Left-aligned search icon (Heroicons)
- Placeholder: "Барааны нэрээр хайх..."
- Full-width on mobile, max-w-md on desktop
- Positioned above product list with mb-6

### Product List (Main Page)
Vertical list of product cards with:
- Index number badge (left, rounded-full, w-8 h-8, centered text)
- Product name (text-lg font-medium)
- Three-column grid for inputs: Price | Quantity | Total
- Input fields: border-2, rounded-lg, p-3, focus ring
- Total display: read-only field with subtle background
- "Дуусгах" button: full-width within card, mt-4

**Card Structure:**
- White background, rounded-lg, shadow-md
- Padding: p-6
- Spacing between cards: gap-4
- Hover state: subtle shadow-lg transition

### Warehouse Section ("Агуулах")
Grid of product cards (grid-cols-1 md:grid-cols-2 gap-4) showing:
- Product name (editable on click with inline pencil icon)
- Current inventory count (large, prominent text-3xl)
- Edit button (icon-only, top-right)
- Last updated timestamp (text-xs, muted)

### Buttons
**Primary Action:** 
- Rounded-lg, px-6 py-3, font-medium
- "Дуусгах" and "Нэмэх" buttons

**Secondary Action:**
- Ghost style with border-2
- Edit icons using Heroicons (PencilIcon)

**Icon Buttons:**
- p-2, rounded-full for edit/delete actions

### Form Inputs
- Height: h-12 for all text inputs
- Border: border-2 with focus:ring-2
- Rounded: rounded-lg
- Padding: px-4
- Number inputs: text-right for prices/quantities

### Data Display
**Calculation Results:**
- Large, bold typography for totals (text-2xl font-semibold)
- Separated visually with subtle background (bg-gray-50)
- Clear currency formatting

**Inventory Status:**
- Stock level indicators: Low stock (< 10) gets warning treatment
- Updated inventory shows with smooth transition

## Icons
**Library:** Heroicons (via CDN)
**Key Icons:**
- MagnifyingGlassIcon (search)
- PencilIcon (edit)
- PlusIcon (add)
- CheckIcon (complete)
- XMarkIcon (close/cancel)

## Responsive Behavior
**Mobile (< 768px):**
- Single column layout
- Full-width inputs and buttons
- Stacked product cards
- Collapsible warehouse section

**Desktop (≥ 768px):**
- Side-by-side Warehouse and Main sections
- Multi-column product grids in warehouse
- Inline editing capabilities

## Visual Hierarchy
- Clear separation between warehouse (inventory source) and main page (transaction interface)
- Index numbers provide scannable structure
- Bold totals draw attention to calculated results
- Muted secondary information (timestamps, helper text)

## Interaction Patterns
- Inline editing: Click product name/inventory to edit in place
- Auto-calculation: Total updates immediately on price/quantity change
- Confirmation feedback: Brief success message after "Дуусгах" action
- Search filtering: Instant results as user types

## Animations
Minimal, functional animations only:
- Smooth transitions on card hover (transition-shadow duration-200)
- Fade-in for calculation results
- No decorative animations

**Critical:** All UI text, labels, placeholders, and buttons must display in Mongolian (Cyrillic script).