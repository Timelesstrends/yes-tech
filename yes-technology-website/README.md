# YES Technology & Services Website

React and TypeScript website for YES Technology & Services.

## Development

```bash
npm install
npm run dev
```

## Production build

```bash
npm run build
npm run preview
```

## Structure

- `src/App.tsx` - routes and website pages
- `src/components/layout/` - shared header layout
- `src/components/ui/` - shared UI components, including the cinematic footer
- `src/lib/` - shared TypeScript utilities
- `public/images/` - website photography
- `public/accreditation/` - accreditation certificates
- `public/logo.png` - business logo

## Hosting

The project is configured for Netlify through `netlify.toml`. Connect the `yes-technology-website` repository or folder to Netlify and deploy the `dist` folder.

Navigation uses hashes, so no server-side SPA fallback is required.

## Notes

Navigation uses URL hashes such as `#college`, `#workshop`, and `#contact`. Generated `node_modules` and `dist` directories are excluded by Git.
