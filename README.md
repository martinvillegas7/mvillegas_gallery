This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Variables de entorno

Copia `.env.example` a `.env.local` y completa los valores. En Vercel, configúralas en **Project Settings → Environment Variables**.

### Google Search Console

Para verificar [https://mvillegas-gallery.vercel.app/](https://mvillegas-gallery.vercel.app/) con el método de etiqueta HTML:

1. En [Google Search Console](https://search.google.com/search-console), elige la propiedad y el método **Etiqueta HTML**.
2. Copia solo el valor de `content` de la etiqueta `google-site-verification` (no copies la etiqueta completa).
3. En Vercel, crea la variable `GOOGLE_SITE_VERIFICATION` con ese valor, para Production (y Preview si quieres verificar un despliegue de prueba).
4. Vuelve a desplegar. El layout raíz publica `metadata.verification.google`, y Next.js añade `<meta name="google-site-verification" content="...">` en el `<head>` de las páginas públicas.
5. Si `GOOGLE_SITE_VERIFICATION` está vacía o no existe, la etiqueta no se renderiza.

Después del despliegue, confirma en el código fuente de la página principal que la meta aparece y pulsa **Verificar** en Search Console.
