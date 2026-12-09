<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import supabase from '#lib/supabase.ts';

	let registro = $state(false);
	let correo = $state('');
	let clave = $state('');
	let ocupado = $state(true);
	let error = $state('');
	let aviso = $state('');

	onMount(async () => {
		try {
			const { data, error: fallo } = await supabase.auth.getSession();
			if (fallo) throw fallo;
			if (data.session) await goto('/productos', { replaceState: true });
		} catch {
			error = 'No se pudo recuperar tu sesión. Vuelve a iniciar sesión.';
		} finally {
			ocupado = false;
		}
	});

	function cambiarModo() {
		registro = !registro;
		clave = '';
		error = '';
		aviso = '';
	}

	async function autenticar(event: SubmitEvent) {
		event.preventDefault();
		if (ocupado) return;
		ocupado = true;
		error = '';
		aviso = '';
		try {
			const credenciales = { email: correo.trim(), password: clave };
			const { data, error: fallo } = registro
				? await supabase.auth.signUp(credenciales)
				: await supabase.auth.signInWithPassword(credenciales);
			if (fallo) {
				const mensajes: Record<string, string> = {
					invalid_credentials: 'El correo o la contraseña son incorrectos.',
					email_not_confirmed: 'Confirma tu correo antes de iniciar sesión.',
					user_already_exists: 'Este correo ya está registrado. Inicia sesión.',
					weak_password: 'La contraseña es demasiado débil. Elige una más segura.',
					email_address_invalid: 'Ingresa una dirección de correo válida.',
					over_email_send_rate_limit: 'Espera unos minutos antes de solicitar otro correo.'
				};
				error = mensajes[fallo.code ?? ''] ?? `Supabase no pudo completar la solicitud. ${fallo.message}`;
				return;
			}
			clave = '';
			if (data.session) {
				await goto('/productos', {
					replaceState: true,
					state: { aviso: registro ? 'Cuenta creada correctamente.' : 'Sesión iniciada correctamente.' }
				});
			} else {
				registro = false;
				aviso = 'Revisa tu correo para confirmar el registro y luego inicia sesión.';
			}
		} catch {
			error = 'No se pudo conectar con Supabase. Revisa tu conexión y vuelve a intentarlo.';
		} finally {
			ocupado = false;
		}
	}
</script>

<svelte:head><title>{registro ? 'Crear cuenta' : 'Iniciar sesión'} · Product Manager</title></svelte:head>

<main class="container py-5">
	<div class="row justify-content-center">
		<section class="col-12 col-sm-10 col-md-7 col-lg-5">
			<div class="card rounded-4 shadow-sm">
				<div class="card-body p-4 p-lg-5">
					<h1 class="h2 mb-2">{registro ? 'Crear cuenta' : 'Iniciar sesión'}</h1>
					<p class="text-body-secondary mb-4">
						{registro ? 'Regístrate con tu correo para guardar tus productos.' : 'Accede a tu cuenta para registrar productos.'}
					</p>
					{#if aviso}<p class="alert alert-success" role="status">{aviso}</p>{/if}
					{#if error}<p class="alert alert-danger" role="alert">{error}</p>{/if}
					<form onsubmit={autenticar}>
						<fieldset class="d-grid gap-3" disabled={ocupado}>
							<div>
								<label for="correo" class="form-label">Correo electrónico</label>
								<input id="correo" class="form-control" type="email" autocomplete="email" bind:value={correo} required />
							</div>
							<div>
								<label for="clave" class="form-label">Contraseña</label>
								<input id="clave" class="form-control" type="password" autocomplete={registro ? 'new-password' : 'current-password'} minlength={registro ? 6 : undefined} aria-describedby={registro ? 'ayuda-clave' : undefined} bind:value={clave} required />
								{#if registro}<div id="ayuda-clave" class="form-text">Usa al menos 6 caracteres.</div>{/if}
							</div>
							<button class="btn btn-success mt-2" type="submit">{registro ? 'Crear cuenta' : 'Iniciar sesión'}</button>
						</fieldset>
					</form>
					<div class="border-top mt-4 pt-3 small">
						{registro ? '¿Ya tienes cuenta?' : '¿Aún no tienes cuenta?'}
						<button class="btn btn-link link-success btn-sm p-0 align-baseline" type="button" onclick={cambiarModo} disabled={ocupado}>
							{registro ? 'Iniciar sesión' : 'Crear cuenta'}
						</button>
					</div>
				</div>
			</div>
		</section>
	</div>
</main>
