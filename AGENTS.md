# Project guardrails

- Keep every React component under 200 lines. Extract cohesive subcomponents as a file grows.
- Keep templates tenant-agnostic. Pass tenant data through `TemplateProps`, including shop names, phone numbers, menus, and prices. Keep tenant-specific values out of template code.
- Use strict TypeScript throughout. The `any` type is prohibited. Narrow `unknown` before using untrusted values.
- Encode the business's Google Review URL directly in review QR codes. Give every customer the same route to Google. Review gating, incentives for reviews, and incentivized review walls are prohibited.
- Use restrained, category-specific editorial design. Generic purple or blue neon gradients, glowing card borders, and bouncy cartoonish animations are prohibited.

See [Architecture](docs/ARCHITECTURE.md) and [Design Rules](docs/DESIGN_RULES.md).
