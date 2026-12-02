import { defineEventHandler, createError, getRouterParam } from 'h3';

const TIMEOUT_MS = 12000;

// Server-side health check: avoids browser CORS limits and third-party proxies.
// Targets are resolved from runtime config only, never from user input.
export default defineEventHandler(async (event) => {
	const config = useRuntimeConfig().public;
	const key = getRouterParam(event, 'service');

	const targets: Record<string, { url: string }> = {
		// The VRE only answers on the trailing-slash path; without it nginx redirects to localhost
		vre: { url: `${config.VRE_URI}`.replace(/\/?$/, '/') },
		scientific: { url: `${config.SCIENTIFIC_SERVICE_URL}` },
		keycloak: { url: `${config.KEYCLOAK_HOST}` },
	};

	const target = key ? targets[key] : undefined;
	if (!target) {
		throw createError({ statusCode: 404, statusMessage: 'Unknown service' });
	}

	const start = performance.now();
	try {
		const response = await fetch(target.url, {
			method: 'GET',
			redirect: 'follow',
			signal: AbortSignal.timeout(TIMEOUT_MS),
		});
		const latency = performance.now() - start;
		// Reachable roots may legitimately answer 3xx/401/403/404; only 5xx means down
		const up = response.status < 500;
		return { up, latency: latency.toFixed(3), status: response.status };
	} catch {
		return { up: false, latency: null, status: null };
	}
});
