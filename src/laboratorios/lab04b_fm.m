%% ========================================================================
%  UMSS - FCyT - Ingeniería Electrónica - Telecomunicaciones I
%  Docente: MSc. Ing. Jorge Zambrana Vilar
%  LABORATORIO 4B: Modulación angular (FM y PM), Bessel, Carson y preénfasis
%  Compatible con MATLAB (sin toolboxes) y GNU Octave.
%  ========================================================================
%  Objetivos:
%   1. Generar una señal FM y comparar su espectro (FFT) con las funciones de Bessel.
%   2. Analizar Jn(beta): bandas laterales significativas y ancho de banda.
%   3. Comparar FM y PM cuando cambia la frecuencia de la moduladora.
%   4. Diseñar las redes de preénfasis y deénfasis.
%  ========================================================================
clc; close all;
if ~exist('guardar_figuras', 'var'), guardar_figuras = false; end

%% ---------------- PARTE 1: Señal FM y su espectro -----------------------
Ac = 1;        % amplitud de la portadora [V]
fc = 100e3;    % portadora [Hz] (múltiplo de 1 kHz)
fm = 5e3;      % moduladora [Hz] (múltiplo de 1 kHz)
df = 25e3;     % desviación de frecuencia [Hz]
beta = df/fm;
fs = 2e6;  N = 2000;  t = (0:N-1)/fs;                       % 1 ms
s = Ac*cos(2*pi*fc*t + beta*sin(2*pi*fm*t));
S = 2*abs(fft(s))/N;  S = S(1:N/2);  f = (0:N/2-1)*fs/N;
fig1 = figure('Name', 'Parte 1: FM');
tv = t <= 2/fm;
subplot(2,1,1); plot(t(tv)*1e3, s(tv), 'b', t(tv)*1e3, 0.5*cos(2*pi*fm*t(tv)) - 1.6, 'r'); grid on; ylim([-2.2 1.2]);
xlabel('t [ms]'); ylabel('V'); legend('Señal FM', 'Moduladora (desplazada)'); title(sprintf('FM con \\beta = %.2f', beta));
nb = -ceil(beta+3):ceil(beta+3);
subplot(2,1,2); stem(f/1e3, S, 'filled', 'MarkerSize', 3); hold on; grid on;
plot((fc + nb*fm)/1e3, Ac*abs(besselj(nb, beta)), 'ro', 'MarkerSize', 8);
xlim([fc - (beta+4)*fm, fc + (beta+4)*fm]/1e3); xlabel('f [kHz]'); ylabel('Amplitud [V]');
legend('FFT', 'Bessel A_c|J_n(\beta)|'); title('Espectro de la señal FM');
fprintf('Parte 1: beta = %.2f; ancho de banda de Carson = %.1f kHz\n', beta, 2*(df + fm)/1e3);
fprintf('         n   f [kHz]   FFT [V]   Ac|Jn| [V]\n');
for n = 0:min(6, ceil(beta+2))
  k = round((fc + n*fm)/1e3) + 1;
  fprintf('         %d   %6.1f    %.4f    %.4f\n', n, f(k)/1e3, S(k), Ac*abs(besselj(n, beta)));
end
fprintf('         potencia (1 ohm): medida = %.4f W, teoría Ac^2/2 = %.4f W (no depende de beta)\n', mean(s.^2), Ac^2/2);

%% ---------------- PARTE 2: Funciones de Bessel --------------------------
beta2 = 2.4;   % índice de modulación
fm2   = 15e3;  % moduladora [Hz] (para el ancho de banda)
nmax  = 15;
Jn = besselj(0:nmax, beta2);
nsig = find(abs(Jn) >= 0.01, 1, 'last') - 1;                 % última banda lateral significativa
fig2 = figure('Name', 'Parte 2: Bessel');
subplot(1,2,1); bar(0:nmax, abs(Jn)); grid on; hold on; plot([-0.5 nmax+0.5], [0.01 0.01], 'r--');
xlabel('n'); ylabel('|J_n(\beta)|'); title(sprintf('\\beta = %.2f', beta2));
bb = linspace(0, 12, 400);  Jc = zeros(4, numel(bb));
for n = 0:3, Jc(n+1, :) = besselj(n, bb); end
subplot(1,2,2); plot(bb, Jc, 'LineWidth', 1.2); grid on; hold on;
plot([beta2 beta2], [-0.5 1], 'k--'); xlabel('\beta'); ylabel('J_n(\beta)'); legend('J_0', 'J_1', 'J_2', 'J_3', '\beta elegido');
title('J_0 a J_3 en función de \beta');
fprintf('\nParte 2: J0..J4 = %.4f %.4f %.4f %.4f %.4f\n', Jn(1:5));
fprintf('         suma de potencias J0^2 + 2*sum(Jn^2) = %.6f\n', Jn(1)^2 + 2*sum(Jn(2:end).^2));
fprintf('         bandas laterales significativas (|Jn| >= 0,01): %d pares -> B = %.1f kHz; Carson = %.1f kHz\n', ...
  nsig, 2*nsig*fm2/1e3, 2*(beta2 + 1)*fm2/1e3);

%% ---------------- PARTE 3: FM contra PM ---------------------------------
kf = 5e3;      % sensibilidad del modulador FM [Hz/V]
kp = 2;        % sensibilidad del modulador PM [rad/V]
Vm = 1.5;      % amplitud de la moduladora [V]
fm3 = 3e3;     % frecuencia de la moduladora [Hz]
fv = linspace(0.5e3, 15e3, 300);
fig3 = figure('Name', 'Parte 3: FM contra PM');
subplot(1,2,1); plot(fv/1e3, kf*Vm*ones(size(fv))/1e3, 'b', fv/1e3, kp*Vm*fv/1e3, 'r', 'LineWidth', 1.5); grid on; hold on;
plot(fm3/1e3, kf*Vm/1e3, 'bo', fm3/1e3, kp*Vm*fm3/1e3, 'ro'); xlabel('f_m [kHz]'); ylabel('\Deltaf [kHz]'); legend('FM', 'PM'); title('Desviación de frecuencia');
subplot(1,2,2); plot(fv/1e3, kf*Vm./fv, 'b', fv/1e3, kp*Vm*ones(size(fv)), 'r', 'LineWidth', 1.5); grid on;
xlabel('f_m [kHz]'); ylabel('\beta [rad]'); legend('FM', 'PM'); title('Índice de modulación');
fprintf('\nParte 3: FM: df = kf*Vm = %.0f Hz, beta = df/fm = %.3f\n', kf*Vm, kf*Vm/fm3);
fprintf('         PM: beta = kp*Vm = %.3f rad, df = beta*fm = %.0f Hz\n', kp*Vm, kp*Vm*fm3);

%% ---------------- PARTE 4: Preénfasis y deénfasis -----------------------
tau  = 75e-6;  % constante de tiempo [s] (75 us en América, 50 us en Europa)
fmax = 15e3;   % frecuencia máxima del audio [Hz]
f1 = 1/(2*pi*tau);
fa = logspace(1, log10(2*fmax), 300);
Hpre = 10*log10(1 + (fa/f1).^2);
fig4 = figure('Name', 'Parte 4: Preénfasis');
semilogx(fa, Hpre, 'r', fa, -Hpre, 'b', fa, 0*fa, 'k--', 'LineWidth', 1.5); grid on;
xlabel('f [Hz]'); ylabel('dB'); legend('Preénfasis (transmisor)', 'Deénfasis (receptor)', 'Total');
title(sprintf('\\tau = %.0f \\mus, f_1 = %.0f Hz', tau*1e6, f1));
fprintf('\nParte 4: f1 = 1/(2*pi*tau) = %.1f Hz; refuerzo en %.0f kHz = %.2f dB\n', f1, fmax/1e3, 10*log10(1 + (fmax/f1)^2));

%% ---------------- Guardar figuras (opcional) ---------------------------
if guardar_figuras
  figs = [fig1 fig2 fig3 fig4];
  for e = 1:length(figs)
    set(figs(e), 'Position', [100 100 900 480]);
    saveas(figs(e), sprintf('lab04b_fig%d.png', e));
  end
  fprintf('\nFiguras guardadas como lab04b_fig1.png ... lab04b_fig%d.png\n', length(figs));
end

%% ---------------- PREGUNTAS PARA EL INFORME ----------------------------
% 1. En la parte 1, ponga df = 12,025 kHz (beta = 2,405). ¿Qué pasa con la portadora? ¿Adónde fue su potencia?
% 2. ¿Por qué la potencia de una señal FM no depende de beta?
% 3. Compare el ancho de banda de Carson con el del criterio del 1 %. ¿Cuál es más exigente?
% 4. ¿Qué modulación conserva el ancho de banda cuando sube la frecuencia del audio: FM o PM?
% 5. ¿Por qué se usa preénfasis en FM? ¿Qué pasaría si el receptor no tuviera deénfasis?
