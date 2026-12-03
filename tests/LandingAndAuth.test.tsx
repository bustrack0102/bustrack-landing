import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { App } from '../src/App';

describe('BusTrack React Portal — Landing Urban Transit Pulse y Autenticación', () => {
  beforeEach(() => {
    window.sessionStorage.clear();
  });

  it('renderiza la landing pública con propuesta de valor, aviso de Google Play y equipo UTTT', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>
    );

    // Hero title
    expect(
      screen.getByRole('heading', { name: /Tu ruta, más clara\. Tu viaje, más fácil\./i })
    ).toBeInTheDocument();

    // Value propositions
    expect(screen.getByText(/Movilidad Inteligente en Hidalgo · UTTT/i)).toBeInTheDocument();
    expect(screen.queryByText(/Consulta rutas, paradas y tiempos de traslado en Hidalgo/i)).not.toBeInTheDocument();

    // Google Play disclaimer
    expect(
      screen.getByText(/El enlace oficial se habilitará al publicarse la aplicación en la tienda\./i)
    ).toBeInTheDocument();

    // Academic credits
    expect(
      screen.getByRole('heading', { name: /Equipo de Desarrollo e Innovación/i })
    ).toBeInTheDocument();
    expect(screen.getByText(/Fátima Ximena García González/i)).toBeInTheDocument();
    expect(screen.getByText(/Diego Parra Cruz/i)).toBeInTheDocument();
    expect(screen.getByText(/José de Jesús López Islas/i)).toBeInTheDocument();
    expect(screen.getByText(/Melanie Joliee Bonilla Domínguez/i)).toBeInTheDocument();
  });

  it('permite interactuar con la demo de rutas y abrir el modal de detalles', async () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: /Ver más/i }));

    // Click quick preset: Pachuca ↔ Mineral del Monte
    const pachucaBtn = screen.getByRole('button', { name: /Pachuca ↔ Mineral del Monte/i });
    fireEvent.click(pachucaBtn);

    // Wait for route results to update
    await waitFor(() => {
      expect(screen.getByText(/Pachuca – Real del Monte Express/i)).toBeInTheDocument();
    });

    // Click "Ver detalles" button on first route
    const detailsButtons = screen.getAllByRole('button', { name: /Ver detalles/i });
    fireEvent.click(detailsButtons[0]);

    // Modal should appear with stops timeline
    expect(screen.getByText(/Detalles de Ruta Oficial/i)).toBeInTheDocument();
    expect(screen.getByText(/Secuencia de Paradas Autorizadas/i)).toBeInTheDocument();

    // Close modal
    const closeBtn = screen.getByRole('button', { name: /Entendido, cerrar detalles/i });
    fireEvent.click(closeBtn);

    expect(screen.queryByText(/Secuencia de Paradas Autorizadas/i)).not.toBeInTheDocument();
  });

  it('permite alternar pestañas interactivas de arquitectura y cobertura', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: /Ver más/i }));

    // Switch Architecture Stage tab
    const stage3Btn = screen.getByRole('button', { name: /Etapa 3 · Machine Learning/i });
    fireEvent.click(stage3Btn);

    expect(
      screen.getByRole('heading', { name: /Detección de Paradas y Estimación de Aforo/i })
    ).toBeInTheDocument();

    // Switch Coverage zone
    const tepejiBtn = screen.getByRole('button', { name: /Tepeji del Río/i });
    fireEvent.click(tepejiBtn);

    expect(
      screen.getByText(/Zona Industrial y Conexión México–Querétaro/i)
    ).toBeInTheDocument();
  });

  it('permite interactuar con la Isla Dinámica en el Hero, el switch elástico de tarifas y el guardado offline', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: /Ver más/i }));

    // 1. Isla Dinámica en Hero
    const dynamicIsland = screen.getByTitle(/Toca para alternar la Isla Dinámica de Tránsito/i);
    expect(dynamicIsland).toBeInTheDocument();
    expect(screen.getByText(/UTTT en camino/i)).toBeInTheDocument();

    // Clic en la isla para alternar a Actividad en Tránsito con Ecualizador
    fireEvent.click(dynamicIsland);
    expect(screen.getByText(/Línea AVM · 4.2 km/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Pausar/i })).toBeInTheDocument();

    // 2. Switch Elástico de Tarifas en la Demo
    const fareSwitch = screen.getByRole('button', { name: /Alternar tarifa estudiante/i });
    expect(fareSwitch).toBeInTheDocument();
    expect(screen.getByText(/Tarifa General/i)).toBeInTheDocument();

    // Al alternar el switch, activa la tarifa de estudiante
    fireEvent.click(fareSwitch);
    expect(screen.getByText(/Estudiante UTTT \(-50%\)/i)).toBeInTheDocument();

    // 3. Botón de Sincronización Offline de Catálogo
    const syncBtn = screen.getByRole('button', { name: /Guardar Offline/i });
    expect(syncBtn).toBeInTheDocument();

    // 4. Botón Magnético de Simulación en Vivo
    const magSimBtn = screen.getByRole('button', { name: /Iniciar Simulación/i });
    expect(magSimBtn).toBeInTheDocument();

    // 5. Botones Hápticos de Recomendación en las Rutas
    const likeBtns = screen.getAllByTitle(/Recomendar esta corrida/i);
    expect(likeBtns.length).toBeGreaterThan(0);
    fireEvent.click(likeBtns[0]);
  });

  it('permite aceptar el aviso de privacidad y telemetría', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>
    );

    const acceptBtn = screen.getByRole('button', { name: /Aceptar/i });
    fireEvent.click(acceptBtn);

    expect(
      screen.queryByRole('region', { name: /Consentimiento de privacidad y telemetría/i })
    ).not.toBeInTheDocument();
  });

  it('redirige de /panel a /login cuando no hay sesión autenticada', () => {
    render(
      <MemoryRouter initialEntries={['/panel']}>
        <App />
      </MemoryRouter>
    );

    expect(
      screen.getByRole('heading', { name: /Inicio de sesión/i })
    ).toBeInTheDocument();
  });

  it('valida campos vacíos en el formulario de inicio de sesión, oculta demo y permite cambiar a crear cuenta', () => {
    render(
      <MemoryRouter initialEntries={['/login']}>
        <App />
      </MemoryRouter>
    );

    expect(screen.queryByText(/Cargar Credenciales Demo Evaluador UTTT/i)).not.toBeInTheDocument();

    const submitBtn = screen.getByRole('button', { name: /Ingresar/i });
    fireEvent.click(submitBtn);

    expect(screen.getByText('El usuario es obligatorio.')).toBeInTheDocument();
    expect(screen.getByText('La contraseña es obligatoria.')).toBeInTheDocument();

    const registerTab = screen.getByRole('tab', { name: /Crear cuenta/i });
    fireEvent.click(registerTab);
    expect(screen.getByRole('heading', { name: /Crear cuenta BusTrack/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/Nombre completo/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Confirmar contraseña/i)).toBeInTheDocument();
  });

  it('protege y bloquea por defecto los campos del perfil y la eliminación de cuenta en /panel', async () => {
    const futureIso = new Date(Date.now() + 3600 * 1000).toISOString();
    window.sessionStorage.setItem(
      'bustrack_active_session_v2',
      JSON.stringify({
        userName: 'Usuario Protegido',
        email: 'protegido@uttt.edu.mx',
        bearerValue: 'jwt-valid-panel',
        expiresAtIso: futureIso,
        rememberMe: false,
      })
    );

    render(
      <MemoryRouter initialEntries={['/panel']}>
        <App />
      </MemoryRouter>
    );

    const nameInput = screen.getByLabelText(/Nombre completo/i) as HTMLInputElement;
    const emailInput = screen.getByLabelText(/Correo electrónico/i) as HTMLInputElement;
    const deleteBtn = screen.getByRole('button', { name: /Eliminar mi cuenta/i });

    expect(nameInput).toBeDisabled();
    expect(emailInput).toBeDisabled();
    expect(deleteBtn).toBeDisabled();
    expect(screen.getByText(/Campos protegidos/i)).toBeInTheDocument();
    expect(screen.queryByText(/Cómo funciona/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Trayecto Vivo/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Descargar app/i)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Editar datos/i }));
    expect(nameInput).not.toBeDisabled();
    expect(emailInput).not.toBeDisabled();

    fireEvent.click(screen.getByRole('button', { name: /Cancelar/i }));
    expect(nameInput).toBeDisabled();
    expect(emailInput).toBeDisabled();

    fireEvent.click(screen.getByRole('button', { name: /Desbloquear eliminación/i }));
    expect(deleteBtn).not.toBeDisabled();
  });
});
