<script lang="ts">
	import supabase from '#lib/supabase.ts';

	let { usuarioId }: { usuarioId: string } = $props();
	const categorias = ['Alimentos', 'Hogar', 'Papelería', 'Ropa', 'Tecnología', 'Otros'];
	let nombre = $state('');
	let descripcion = $state('');
	let precio = $state<number>();
	let stock = $state<number>();
	let categoria = $state('');
	let guardando = $state(false);
	let error = $state('');
	let aviso = $state('');

	async function guardar(event: SubmitEvent) {
		event.preventDefault();
		if (guardando) return;
		error = '';
		aviso = '';
		const name = nombre.trim();
		const description = descripcion.trim();
		if (!name || !description || !categorias.includes(categoria)) {
			error = 'Completa el nombre, la descripción y la categoría.';
			return;
		}
		if (precio === undefined || !Number.isFinite(precio) || precio <= 0) {
			error = 'El precio debe ser mayor que cero.';
			return;
		}
		if (stock === undefined || !Number.isInteger(stock) || stock < 0 || stock > 2147483647) {
			error = 'El stock debe ser un entero entre 0 y 2147483647.';
			return;
		}
		guardando = true;
		try {
			const { data, error: falloSesion } = await supabase.auth.getUser();
			if (falloSesion || data.user?.id !== usuarioId) {
				error = 'No se pudo verificar tu sesión. Vuelve a iniciar sesión.';
				return;
			}
			const { error: fallo } = await supabase.from('products').insert({
				name, description, price: precio, stock, category: categoria, user_id: data.user.id
			});
			if (fallo) {
				error = fallo.code === '42501'
					? 'Tu cuenta no tiene permiso para registrar este producto.'
					: `No se pudo guardar el producto. ${fallo.message}`;
				return;
			}
			aviso = `Se registró el producto «${name}».`;
			nombre = '';
			descripcion = '';
			precio = undefined;
			stock = undefined;
			categoria = '';
		} catch {
			error = 'No se pudo completar el registro. Revisa tu conexión con Supabase.';
		} finally {
			guardando = false;
		}
	}
</script>

<section class="card rounded-4 shadow-sm">
	<div class="card-body p-4 p-md-5">
		<h1 class="h2 mb-2">Registrar producto</h1>
		<p class="text-body-secondary mb-4">Completa todos los campos para guardar el producto en tu cuenta.</p>
		<form onsubmit={guardar}>
			<fieldset disabled={guardando} class="row g-3">
				<div class="col-12">
					<label for="nombre" class="form-label">Nombre</label>
					<input id="nombre" class="form-control" bind:value={nombre} required />
				</div>
				<div class="col-12">
					<label for="descripcion" class="form-label">Descripción</label>
					<textarea id="descripcion" class="form-control" rows="3" bind:value={descripcion} required></textarea>
				</div>
				<div class="col-12 col-sm-6">
					<label for="precio" class="form-label">Precio</label>
					<input id="precio" class="form-control" type="number" step="any" min="0" bind:value={precio} required />
				</div>
				<div class="col-12 col-sm-6">
					<label for="stock" class="form-label">Stock</label>
					<input id="stock" class="form-control" type="number" min="0" max="2147483647" step="1" bind:value={stock} required />
				</div>
				<div class="col-12">
					<label for="categoria" class="form-label">Categoría</label>
					<select id="categoria" class="form-select" bind:value={categoria} required>
						<option value="" disabled>Selecciona una categoría</option>
						{#each categorias as opcion (opcion)}<option value={opcion}>{opcion}</option>{/each}
					</select>
				</div>
				<div class="col-12 mt-4">
					<button type="submit" class="btn btn-success" disabled={guardando}>{guardando ? 'Guardando…' : 'Guardar producto'}</button>
				</div>
			</fieldset>
			{#if aviso}<p class="alert alert-success mt-3 mb-0" role="status">{aviso}</p>{/if}
			{#if error}<p class="alert alert-danger mt-3 mb-0" role="alert">{error}</p>{/if}
		</form>
	</div>
</section>
