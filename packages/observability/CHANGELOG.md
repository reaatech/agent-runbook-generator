# @reaatech/agent-runbook-observability

## 0.2.1

### Patch Changes

- [#126](https://github.com/reaatech/agent-runbook-generator/pull/126) [`3bf7428`](https://github.com/reaatech/agent-runbook-generator/commit/3bf7428dfce0caffec0b304fc76eaeda35f1bdcc) Thanks [@reaatech](https://github.com/reaatech)! - Replace backtracking-prone Markdown and duration parsing with linear scanners and preserve CloudWatch metric names.

## 0.2.0

### Minor Changes

- [#122](https://github.com/reaatech/agent-runbook-generator/pull/122) [`58185da`](https://github.com/reaatech/agent-runbook-generator/commit/58185daa66963a2bc7f531382939497d9b899b09) Thanks [@reaatech](https://github.com/reaatech)! - Modernize the runtime, dependencies, testing, CI, and OIDC release pipeline. Prevent script injection in generated HTML, bound repository traversal while excluding dependency and build trees, and fix the packaged CommonJS CLI version lookup. Require Node 22.18 or newer.
