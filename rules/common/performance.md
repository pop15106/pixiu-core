# Performance Optimization

## Model Selection Strategy

Subagent models are set by the `model` field in each agent file. Give read-heavy, low-judgment work (search, collation, bulk checks) to a cheaper model; keep design decisions and hard debugging on the main model.

## Context Window Management

Avoid last 20% of context window for:
- Large-scale refactoring
- Feature implementation spanning multiple files
- Debugging complex interactions

Lower context sensitivity tasks:
- Single-file edits
- Independent utility creation
- Documentation updates
- Simple bug fixes

## Thinking + Plan Mode

Thinking is always on for current Claude models; its depth is set by the effort level, not by prompt wording or a thinking-token cap. Raise effort for harder work. Use **Plan Mode** when a large task needs the approach agreed before editing.

## Build Troubleshooting

If build fails:
1. Use **build-error-resolver** agent
2. Analyze error messages
3. Fix incrementally
4. Verify after each fix
