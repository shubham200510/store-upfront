# Design rules

## Editorial direction

Give each business category a deliberate palette and type pairing. Use warm cream, ink, and muted terracotta with Instrument Serif and DM Sans for dining. Use chalk, slate, and olive with Bricolage Grotesque and Inter for local services. Preserve readable contrast across brand palettes. Use real business photography where available and apply subtle film grain to selected backgrounds. Keep body text and controls clear.

## Motion and interaction

- Use restrained Framer Motion reveals built from `opacity` and a short `y` offset. Honor reduced-motion preferences.
- Use a shared `layoutId` for the active tab indicator. Keep the selected state visible when motion is disabled.
- Use mobile bottom sheets for contextual details and actions. Provide an obvious close control, keep keyboard focus inside modal sheets, and return focus to the trigger on close.

## Indian storefront conventions

- Format prices in rupees with `Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' })` so amounts use the ₹ symbol and Indian digit grouping.
- Calculate Open and Closed badges in Indian Standard Time using `Asia/Kolkata` and the business's configured hours. Handle overnight hours and show an unavailable state for unconfigured hours.
- Use the Indian green circle-in-square Veg indicator and brown triangle-in-square Non-Veg indicator beside applicable items. Pair each mark with an accessible text label.
