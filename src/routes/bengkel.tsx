import { createFileRoute, redirect } from '@tanstack/react-router';

// This service is no longer offered; the old address permanently points to the top up home page.
export const Route = createFileRoute('/bengkel')({
  beforeLoad: () => {
    throw redirect({ to: '/', statusCode: 301 });
  },
});
