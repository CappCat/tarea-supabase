<script lang="ts">
	import 'bootstrap/dist/css/bootstrap.min.css';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
</script>

<header class="navbar bg-dark border-bottom border-success border-4" data-bs-theme="dark">
	<div class="container py-2">
		<span class="navbar-brand fw-semibold mb-0">Product Manager</span>
	</div>
</header>
{@render children()}
