%% ========================================================================
%  UMSS - FCyT - Ingeniería Electrónica - Telecomunicaciones I
%  Docente: MSc. Ing. Jorge Zambrana Vilar
%  LABORATORIO 1: Series de Fourier, espectro y decibelios
%  Compatible con MATLAB (sin toolboxes) y GNU Octave.
%  ========================================================================
%  Objetivos:
%   1. Sintetizar una onda cuadrada sumando armónicos (serie de Fourier).
%   2. Observar el fenómeno de Gibbs.
%   3. Obtener el espectro con la FFT y compararlo con la teoría.
%   4. Expresar el espectro en dBV.
%   5. Analizar el espectro de un tren de pulsos rectangulares (envolvente sinc).
%  ========================================================================
clc; close all;
if ~exist('guardar_figuras', 'var'), guardar_figuras = false; end

%% ---------------- PARÁMETROS (el estudiante puede cambiarlos) ----------
V   = 5;        % Amplitud de la onda cuadrada [V]  (oscila entre +V y -V)
f0  = 1e3;      % Frecuencia fundamental [Hz]
fs  = 200e3;    % Frecuencia de muestreo [Hz] (mucho mayor que f0)
Nciclos = 4;    % Número de periodos a simular

T0 = 1/f0;                          % Periodo [s]
t  = 0:1/fs:Nciclos*T0 - 1/fs;      % Vector de tiempo
n  = 0:length(t)-1;                 % Número de muestra
% Onda cuadrada: +V en la primera mitad de cada periodo y -V en la segunda.
% (Se define por número de muestra para evitar el valor dudoso de sign() en los cruces por cero).
x  = V*(2*(mod(n*f0/fs, 1) < 0.5) - 1);

%% ---------------- PARTE 1: Síntesis por serie de Fourier ---------------
% Para una onda cuadrada impar de amplitud V:
%   x(t) = sum_{n impar} (4V/(n*pi)) * sin(2*pi*n*f0*t)
Narm = [1 3 9 49];                  % Cantidad de armónicos impares a sumar
fig1 = figure('Name', 'Parte 1: Síntesis de Fourier');
for k = 1:length(Narm)
  xs = zeros(size(t));
  n_impares = 1:2:(2*Narm(k) - 1);
  for n = n_impares
    xs = xs + (4*V/(n*pi)) * sin(2*pi*n*f0*t);
  end
  subplot(2, 2, k);
  plot(t*1e3, x, 'k:', t*1e3, xs, 'b', 'LineWidth', 1.2); grid on;
  xlim([0 2*T0*1e3]); ylim([-1.4*V 1.4*V]);
  xlabel('t [ms]'); ylabel('x(t) [V]');
  title(sprintf('%d armónico(s) impar(es)', Narm(k)));
end
% Observe: aun con 49 armónicos aparece un sobrepico cerca de los saltos
% (~9 %% de la altura del salto): es el fenómeno de Gibbs.
xs_max = max(xs);
fprintf('Parte 1: valor máximo con %d armónicos = %.3f V (sobrepico de %.1f %% del salto 2V)\n', ...
        Narm(end), xs_max, 100*(xs_max - V)/(2*V));

%% ---------------- PARTE 2: Espectro con la FFT -------------------------
N  = length(x);
X  = fft(x)/N;                      % FFT normalizada
A  = 2*abs(X(1:N/2));               % Espectro de amplitud unilateral [V]
A(1) = abs(X(1));                   % La componente DC no se duplica
f  = (0:N/2-1)*fs/N;                % Eje de frecuencias [Hz]

fig2 = figure('Name', 'Parte 2: Espectro de amplitud');
stem(f/1e3, A, 'filled', 'MarkerSize', 3); grid on; hold on;
n_teo = 1:2:15;
plot(n_teo*f0/1e3, 4*V./(n_teo*pi), 'ro', 'MarkerSize', 8);
xlim([0 16*f0/1e3]);
xlabel('f [kHz]'); ylabel('Amplitud [V]');
legend('FFT', 'Teoría 4V/(n\pi)');
title('Espectro de amplitud de la onda cuadrada');

fprintf('\nParte 2: comparación FFT vs teoría\n');
fprintf('  n   f [kHz]   FFT [V]   Teoría [V]\n');
for n = 1:2:9
  [~, idx] = min(abs(f - n*f0));
  fprintf('  %d   %6.1f    %6.3f    %6.3f\n', n, f(idx)/1e3, A(idx), 4*V/(n*pi));
end

%% ---------------- PARTE 3: Espectro en decibelios ----------------------
% dBV = 20*log10(V_amplitud / 1 V)
A_dBV = 20*log10(A + eps);          % eps evita log10(0)
fig3 = figure('Name', 'Parte 3: Espectro en dBV');
plot(f/1e3, A_dBV, 'b'); grid on;
xlim([0 30*f0/1e3]); ylim([-60 25]);
xlabel('f [kHz]'); ylabel('Amplitud [dBV]');
title('Espectro de la onda cuadrada en dBV');
fprintf('\nParte 3: la 3.a armónica está %.2f dB por debajo de la fundamental (teoría: 20log10(3) = %.2f dB)\n', ...
        20*log10(4*V/pi) - 20*log10(4*V/(3*pi)), 20*log10(3));

%% ---------------- PARTE 4: Tren de pulsos rectangulares ----------------
Ap  = 1;        % Amplitud del pulso [V]
tau = 0.1e-3;   % Ancho del pulso [s]
Tp  = 0.5e-3;   % Periodo [s]
d   = tau/Tp;   % Ciclo de trabajo
fp  = 1/Tp;     % Fundamental [Hz]
sincn = @(u) (u == 0) + (u ~= 0).*sin(pi*u)./(pi*u + (u == 0));  % sinc normalizada

nmax = 30;
nn = 0:nmax;
An = 2*Ap*d*abs(sincn(nn*d)); An(1) = Ap*d;          % Amplitudes unilaterales
fenv = linspace(0, nmax*fp, 1000);
env  = 2*Ap*d*abs(sincn(fenv*tau));                   % Envolvente |sinc|

fig4 = figure('Name', 'Parte 4: Tren de pulsos');
subplot(2,1,1);
tp = 0:1/fs:3*Tp - 1/fs;
xp = Ap*(mod(tp, Tp) < tau);
plot(tp*1e3, xp, 'b', 'LineWidth', 1.2); grid on; ylim([-0.2 1.2]);
xlabel('t [ms]'); ylabel('x(t) [V]');
title(sprintf('Tren de pulsos: \\tau = %.1f ms, T = %.1f ms (d = %.2f)', tau*1e3, Tp*1e3, d));
subplot(2,1,2);
stem(nn*fp/1e3, An, 'filled', 'MarkerSize', 3); hold on; grid on;
plot(fenv/1e3, env, 'r--');
xlabel('f [kHz]'); ylabel('Amplitud [V]');
legend('Armónicos', 'Envolvente 2Ad|sinc(f\tau)|');
title(sprintf('Espectro: nulos cada 1/\\tau = %.0f kHz', 1/tau/1e3));
fprintf('\nParte 4: DC = %.2f V, primer nulo en %.0f kHz, armónico 1 = %.4f V\n', Ap*d, 1/tau/1e3, An(2));

%% ---------------- Guardar figuras (opcional) ---------------------------
if guardar_figuras
  figs = [fig1 fig2 fig3 fig4];
  for k = 1:4
    set(figs(k), 'Position', [100 100 900 520]);
    saveas(figs(k), sprintf('lab01_fig%d.png', k));
  end
  fprintf('\nFiguras guardadas como lab01_fig1.png ... lab01_fig4.png\n');
end

%% ---------------- PREGUNTAS PARA EL INFORME ----------------------------
% 1. ¿Por qué la onda cuadrada simétrica no tiene armónicos pares?
% 2. ¿Cuántos armónicos necesita para que el error RMS sea menor al 5 %%?
% 3. Cambie d a 0.5 y luego a 0.1. ¿Qué pasa con la ubicación de los nulos y
%    con el ancho de banda? Relacione con la regla "ancho de banda ~ 1/tau".
% 4. Explique por qué la 3.a armónica está 9,54 dB por debajo de la fundamental.
