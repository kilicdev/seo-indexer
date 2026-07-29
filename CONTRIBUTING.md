# Contributing to SEO Indexer

First off, thank you for considering contributing to SEO Indexer! Every contribution helps make this tool better for the SEO community.

## How to Contribute

### Reporting Bugs

- Check existing [issues](https://github.com/kilicdev/seo-indexer/issues) to avoid duplicates.
- Use a clear, descriptive title.
- Include steps to reproduce, expected vs. actual behavior, and your environment (Node.js version, OS).

### Suggesting Features

- Open an issue with the `enhancement` label.
- Describe the use case and the expected behavior.

### Pull Requests

1. Fork the repository.
2. Create a feature branch: `git checkout -b feature/your-feature-name`
3. Make your changes with clear, descriptive commit messages.
4. Ensure the application runs without errors: `npm start`
5. Push and open a Pull Request against `main`.

## Code Style

- Use ES Modules (`import`/`export`).
- Follow the existing code structure and patterns.
- Write JSDoc comments for all public methods.
- Use meaningful variable and function names.

## Project Structure

```
src/
├── index.js          # CLI entry point and orchestration
├── core/
│   ├── crawler.js    # Recursive sitemap parser
│   └── db.js         # SQLite persistence layer
├── engines/
│   ├── google.js     # Google Indexing API engine
│   ├── indexnow.js   # IndexNow protocol engine
│   └── pings.js      # Legacy ping engine (Bing/Yandex)
└── utils/
    └── logger.js     # Colored logging utility
```

## License

By contributing, you agree that your contributions will be licensed under the [MIT License](LICENSE).
