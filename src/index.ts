declare const joplin: any;

joplin.plugins.register({
	onStart: async function() {
		try {
			if (!joplin || !joplin.views || !joplin.views.dialogs) {
				return;
			}

			const dialog = await joplin.views.dialogs.create('paletaColoresDialog');

			const colores = [
				{ nombre: 'Rojo intenso', hex: '#e74c3c' },
				{ nombre: 'Rojo oscuro', hex: '#922b21' },
				{ nombre: 'Coral', hex: '#ff6f61' },
				{ nombre: 'Naranja', hex: '#e67e22' },
				{ nombre: 'Ámbar', hex: '#f39c12' },
				{ nombre: 'Amarillo oro', hex: '#f1c40f' },
				{ nombre: 'Lima', hex: '#a3e635' },
				{ nombre: 'Verde esmeralda', hex: '#2ecc71' },
				{ nombre: 'Verde bosque', hex: '#1e8449' },
				{ nombre: 'Verde oliva', hex: '#6b8e23' },
				{ nombre: 'Turquesa', hex: '#1abc9c' },
				{ nombre: 'Cian', hex: '#00bcd4' },
				{ nombre: 'Azul cielo', hex: '#3498db' },
				{ nombre: 'Azul marino', hex: '#1f618d' },
				{ nombre: 'Índigo', hex: '#3f51b5' },
				{ nombre: 'Violeta', hex: '#9b59b6' },
				{ nombre: 'Púrpura oscuro', hex: '#6c3483' },
				{ nombre: 'Magenta', hex: '#e91e63' },
				{ nombre: 'Rosa pastel', hex: '#f48fb1' },
				{ nombre: 'Salmón', hex: '#ffa07a' },
				{ nombre: 'Marrón', hex: '#795548' },
				{ nombre: 'Gris claro', hex: '#95a5a6' },
				{ nombre: 'Gris pizarra', hex: '#5d6d7e' },
				{ nombre: 'Negro', hex: '#000000' },
				{ nombre: 'Blanco', hex: '#ffffff' }
			];

			const botonesHtml = colores.map(c => `
				<button type="button" class="color-btn" data-color="${c.hex}" data-nombre="${c.nombre}" 
					style="background-color: ${c.hex}; border: 2px solid #ccc; width: 42px; height: 42px; border-radius: 8px; cursor: pointer;">
				</button>
			`).join('');

			const estiloBotonNaranja = `
				background-color: rgba(0, 0, 0, 0.78);
				color: #ff8c00;
				border: 1px solid #ff8c00;
				border-radius: 6px;
				padding: 9px 18px;
				font-size: 14px;
				font-weight: 600;
				cursor: pointer;
				min-width: 95px;
			`;

			const htmlPaleta = `
				<div style="padding: 12px 10px; text-align: center; font-family: sans-serif;">
					<h3 id="tituloColor" style="margin-top: 0; margin-bottom: 14px; font-size: 16px;">Elige un color</h3>
					<form name="colorForm" id="colorForm">
						<input type="hidden" name="selectedColor" id="selectedColor" value="" />
						<input type="hidden" name="accion" id="accion" value="cancel" />
						<div style="display: grid; grid-template-columns: repeat(5, 1fr); gap: 10px; justify-items: center; max-width: 260px; margin: 0 auto;">
							${botonesHtml}
						</div>
						<div style="display: flex; justify-content: center; gap: 14px; margin-top: 18px;">
							<button type="submit" id="btnCancelar" value="cancel" style="${estiloBotonNaranja}">Cancelar</button>
							<button type="submit" id="btnAplicar" value="ok" style="${estiloBotonNaranja}">Aplicar</button>
						</div>
					</form>
				</div>
				<script>
					document.querySelectorAll('.color-btn').forEach(btn => {
						btn.addEventListener('click', function() {
							document.querySelectorAll('.color-btn').forEach(b => b.style.outline = 'none');
							this.style.outline = '3px solid #ff8c00';
							document.getElementById('selectedColor').value = this.getAttribute('data-color');
							document.getElementById('tituloColor').innerText = this.getAttribute('data-nombre');
						});
					});

					document.getElementById('btnAplicar').addEventListener('click', function(e) {
						document.getElementById('accion').value = 'ok';
						if (typeof webviewApi !== 'undefined' && webviewApi.postMessage) {
							webviewApi.postMessage({
								accion: 'ok',
								color: document.getElementById('selectedColor').value
							});
						}
					});

					document.getElementById('btnCancelar').addEventListener('click', function(e) {
						document.getElementById('accion').value = 'cancel';
						if (typeof webviewApi !== 'undefined' && webviewApi.postMessage) {
							webviewApi.postMessage({
								accion: 'cancel',
								color: ''
							});
						}
					});
				</script>
			`;

			await joplin.views.dialogs.setHtml(dialog, htmlPaleta);
			await joplin.views.dialogs.setButtons(dialog, []);

			// Escuchamos el mensaje directo desde los botones personalizados en Android
			if (joplin.views.dialogs.onMessage) {
				await joplin.views.dialogs.onMessage(dialog, async (mensaje: any) => {
					if (mensaje && mensaje.accion === 'ok' && mensaje.color) {
						let textoSeleccionado = '';
						try {
							textoSeleccionado = await joplin.commands.execute('selectedText');
						} catch (e) {}
						const textoFinal = textoSeleccionado || 'Texto en color';
						const htmlColoreado = `<span style="color: ${mensaje.color}">${textoFinal}</span>`;
						await joplin.commands.execute('replaceSelection', htmlColoreado);
					}
					if (joplin.views.dialogs.close) {
						await joplin.views.dialogs.close(dialog);
					}
				});
			}

			await joplin.commands.register({
				name: 'abrirPaletaColores',
				label: 'Color de texto',
				iconName: 'fas fa-palette',
				execute: async () => {
					let textoSeleccionado = '';
					try {
						textoSeleccionado = await joplin.commands.execute('selectedText');
					} catch (e) {}

					const resultado = await joplin.views.dialogs.open(dialog);
					const datos = resultado && resultado.formData && resultado.formData.colorForm;

					if (datos && datos.accion === 'ok' && datos.selectedColor) {
						const textoFinal = textoSeleccionado || 'Texto en color';
						const htmlColoreado = `<span style="color: ${datos.selectedColor}">${textoFinal}</span>`;
						await joplin.commands.execute('replaceSelection', htmlColoreado);
					}
				},
			});

			if (joplin.views.toolbarButtons && typeof joplin.views.toolbarButtons.create === 'function') {
				await joplin.views.toolbarButtons.create(
					'botonPaletaColores',
					'abrirPaletaColores',
					'editorToolbar'
				);
			}
		} catch (error) {
			// Silenciamos avisos de inicialización en Android
		}
	},
});
