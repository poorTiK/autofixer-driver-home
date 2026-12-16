# No overhead

This is the core principle. It overrides any reflex to add structure. When in doubt, choose the lighter option.

- Make every change as small and direct as the requirement allows.
- Do not add a manager, service, repository, factory, interface, or generic that has no real logic *today*.
- Do not add a cache, a sync layer, a dependency injection container, or a plugin architecture before a requirement needs it.
- Extend an existing file or type before you add a new one. Split it only when size or clarity demands it.
- Use the standard library and the platform before you add a dependency.
