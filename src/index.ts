declare const joplin: any;

joplin.plugins.register({
	onStart: async function() {
		// 1. Creamos la ventana emergente (diálogo) para la paleta
		const dialog = await joplin.views.dialogs.create('paletaColoresDialog');

		// 2. Definimos los 25 colores básicos (5 filas de 5 colores)
		const colores = [
			// Fila 1: Rojos y Naranjas
			{ nombre: 'Rojo intenso', hex: '#e74c3c' },
			{ nombre: 'Rojo oscuro', hex: '#922b21' },
			{ nombre: 'Coral', hex: '#ff6f61' },
			{ nombre: 'Naranja', hex: '#e67e22' },
			{ nombre: 'Ámbar', hex: '#f39c12' },
			// Fila 2: Amarillos y Verdes claros
			{ nombre: 'Amarillo oro', hex: '#f1c40f' },
			{ nombre: 'Lima', hex: '#a3e635' },
			{ nombre: 'Verde esmeralda', hex: '#2ecc71' },
			{ nombre: 'Verde bosque', hex: '#1e8449' },
			{ nombre: 'Verde oliva', hex: '#6b8e23' },
			// Fila 3: Turquesas y Azules
			{ nombre: 'Turquesa', hex: '#1abc9c' },
			{ nombre: 'Cian', hex: '#00bcd4' },
			{ nombre: 'Azul cielo', hex: '#3498db' },
			{ nombre: 'Azul marino', hex: '#1f618d' },
			{ nombre: 'Índigo', hex: '#3f51b5' },
			// Fila 4: Morados y Rosas
			{ nombre: 'Violeta', hex: '#9b59b6' },
			{ nombre: 'Púrpura oscuro', hex: '#6c3483' },
			{ nombre: 'Magenta', hex: '#e91e63' },
			{ nombre: 'Rosa pastel', hex: '#f48fb1' },
			{ nombre: 'Salmón', hex: '#ffa07a' },
			// Fila 5: Marrones, Grises y Neutros
			{ nombre: 'Marrón', hex: '#795548' },
			{ nombre: 'Gris claro', hex: '#95a5a6' },
			{ nombre: 'Gris pizarra', hex: '#5d6d7e' },
			{ nombre: 'Negro', hex: '#000000' },
			{ nombre: 'Blanco', hex: '#ffffff' }
		];

		// 3. Construimos la cuadrícula visual en HTML
		const botonesHtml = colores.map(c => `
			<button type="button" class="color-btn" data-color="${c.hex}" title="${c.nombre}" 
				style="background-color: ${c.hex}; border: 2px solid #ccc; width: 42px; height: 42px; border-radius: 8px; cursor: pointer;">
			</button>
		`).join('');

		const htmlPaleta = `
			<div style="padding: 10px; text-align: center; font-family: sans-serif;">
				<h3 style="margin-top: 0; margin-bottom: 12px; font-size: 16px;">Elige un color</h3>
				<form name="colorForm" id="colorForm">
					<input type="hidden" name="selectedColor" id="selectedColor" value="" />
					<div style="display: grid; grid-template-columns: repeat(5, 1fr); gap: 10px; justify-items: center; max-width: 260px; margin: 0 auto;">
						${botonesHtml}
					</div>
				</form>
				<p style="font-size: 12px; color: #888; margin-top: 12px; margin-bottom: 0;">
					Toca un color y luego pulsa "Aplicar"
				</p>
			</div>
			<script>
				document.querySelectorAll('.color-btn').forEach(btn => {
					btn.addEventListener('click', function() {
						document.querySelectorAll('.color-btn').forEach(b => b.style.outline = 'none');
						this.style.outline = '3px solid #3498db';
						document.getElementById('selectedColor').value = this.getAttribute('data-color');
					});
				});
			</script>
		`;

		await joplin.views.dialogs.setHtml(dialog, htmlPaleta);
		await joplin.views.dialogs.setButtons(dialog, [
			{ id: 'ok', title: 'Aplicar' },
			{ id: 'cancel', title: 'Cancelar' }
		]);

		// 4. Registramos el comando que abre la paleta y colorea el texto
		await joplin.commands.register({
			name: 'abrirPaletaColores',
			label: 'Color de texto',
			iconName: 'fas fa-palette',
			execute: async () => {
				const textoSeleccionado = await joplin.commands.execute('selectedText');
				const resultado = await joplin.views.dialogs.open(dialog);

				if (resultado.id === 'ok' && resultado.formData && resultado.formData.colorForm) {
					const colorElegido = resultado.formData.colorForm.selectedColor;
					if (colorElegido) {
						const textoFinal = textoSeleccionado || 'Texto en color';
						const htmlColoreado = `<span style="color: ${colorElegido}">${textoFinal}</span>`;
						await joplin.commands.execute('replaceSelection', htmlColoreado);
					}
				}
			},
		});

		// 5. Añadimos el botón de la paleta a la barra de herramientas del editor
		await joplin.views.toolbarButtons.create(
			'botonPaletaColores',
			'abrirPaletaColores',
			'editorToolbar'
		);
	},
});
