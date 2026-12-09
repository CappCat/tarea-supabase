<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import type { User } from '@supabase/supabase-js';
	import supabase from '#lib/supabase.ts';
	import FormularioProducto from '#lib/components/FormularioProducto.svelte';

	let usuario = $state<User | null>(null);
	let cerrando = $state(false);
	let error = $state('');

	onMount(() => {
		const { data } = supabase.auth.onAuthStateChange((_evento, sesion) => {
			usuario = sesion?.user ?? null;
			if (!usuario) void goto('/', { replaceState: true });
		});
		return () => data.subscription.unsubscribe();
	});

	async function cerrarSesion() {
		cerrando = true;
		error = '';
		try {
			const { error: fallo } = await supabase.auth.signOut({ scope: 'local' });
			if (fallo) throw fallo;
		} catch {
			error = 'No se pudo cerrar la sesión. Vuelve a intentarlo.';
		} finally {
			cerrando = false;
		}
	}
</script>

<svelte:head><title>Registrar producto · Product Manager</title></svelte:head>

<main class="container py-4 py-md-5">
	<div class="row justify-content-center">
		<div class="col-12 col-lg-9 col-xl-8">
			{#if usuario}
				<div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-4">
					<span class="text-body-secondary text-break">{usuario.email}</span>
					<button class="btn btn-outline-secondary btn-sm" type="button" disabled={cerrando} onclick={cerrarSesion}>
						{cerrando ? 'Cerrando sesión…' : 'Cerrar sesión'}
					</button>
				</div>
				{#if page.state.aviso}<p class="alert alert-success" role="status">{page.state.aviso}</p>{/if}
				{#if error}<p class="alert alert-danger" role="alert">{error}</p>{/if}
				{#key usuario.id}
					<FormularioProducto usuarioId={usuario.id} />
				{/key}
			{:else}
				<p class="text-body-secondary" role="status">Comprobando sesión…</p>
			{/if}
		</div>
	</div>
</main>
