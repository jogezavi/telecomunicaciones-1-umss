%% ========================================================================
%  UMSS - FCyT - Ingeniería Electrónica - Telecomunicaciones I
%  Docente: MSc. Ing. Jorge Zambrana Vilar
%  LABORATORIO 1B: Fasores, delta de Dirac, convolución y
%                  osciloscopio contra analizador de espectros
%  Compatible con MATLAB (sin toolboxes) y GNU Octave.
%  ========================================================================
%  Objetivos:
%   1. Ver un fasor girando y su proyección (la señal en el tiempo).
%   2. Ver cómo un pulso que se angosta tiende a delta(t) y su espectro se aplana.
%   3. Animar la convolución de un bit con un canal RC y observar la ISI.
%   4. Calcular la respuesta en frecuencia de un canal con eco (multitrayecto).
%   5. Comparar lo que muestra un osciloscopio y un analizador de espectros:
%      potencia total, potencia por componente, ancho de banda y componentes débiles.
%  ========================================================================
clc; close all;
if ~exist('animar', 'var'), animar = true; end              % false = sin animación
if ~exist('guardar_figuras', 'var'), guardar_figuras = false; end
deg = 180/pi;

%% ---------------- PARTE 1: Fasor giratorio -----------------------------
% v(t) = Re{ V * e^(j*w*t) },  V = 10∠30°  (fasor del ejercicio 1.2)
A1 = 10;  fase1 = 30;                                        % v1: amplitud [V] y fase [grados]
A2 = 5;   fase2 = -60;                                       % v2: amplitud [V] y fase [grados]
V1 = A1*exp(1j*fase1/deg);  V2 = A2*exp(1j*fase2/deg);  VT = V1 + V2;
f0 = 1;  t = linspace(0, 2, 400);                            % 2 periodos (unidades arbitrarias)
fig1 = figure('Name', 'Parte 1: Fasor giratorio');
pasos = 1:4:length(t);  if ~animar, pasos = length(t); end
for k = pasos
  z1 = V1*exp(1j*2*pi*f0*t(k));  zT = VT*exp(1j*2*pi*f0*t(k));
  subplot(1, 2, 1); cla; hold on; axis equal; grid on;
  plot(12*cos(linspace(0,2*pi,100)), 12*sin(linspace(0,2*pi,100)), ':', 'Color', [0.7 0.7 0.7]);
  plot([0 real(z1)], [0 imag(z1)], 'b', 'LineWidth', 2.5);
  plot([real(z1) real(zT)], [imag(z1) imag(zT)], 'g', 'LineWidth', 2.5);
  plot([0 real(zT)], [0 imag(zT)], 'r', 'LineWidth', 1.5);
  plot(real(zT), 0, 'ro', 'MarkerFaceColor', 'r');
  xlim([-13 13]); ylim([-13 13]); xlabel('Re'); ylabel('Im');
  title('Plano complejo: V_1 (azul) + V_2 (verde) = V_T (rojo)');
  subplot(1, 2, 2); cla; hold on; grid on;
  plot(t(1:k), real(V1*exp(1j*2*pi*f0*t(1:k))), 'b');
  plot(t(1:k), real(VT*exp(1j*2*pi*f0*t(1:k))), 'r', 'LineWidth', 2);
  xlim([0 2]); ylim([-13 13]); xlabel('t / T'); ylabel('v(t) [V]');
  title('v(t) = Re\{V e^{j\omegat}\}');
  drawnow;
end
fprintf('Parte 1: |VT| = %.3f V, fase = %.2f grados\n', abs(VT), angle(VT)*deg);

%% ---------------- PARTE 2: Del pulso a la delta de Dirac ---------------
sincn = @(u) (u == 0) + (u ~= 0).*sin(pi*u)./(pi*u + (u == 0));
taus = [1 0.3 0.1 0.03];                                     % anchos [ms], área = 1
tt = linspace(-1.5, 1.5, 3001);  ff = linspace(-30, 30, 3001); % ms y kHz
fig2 = figure('Name', 'Parte 2: Pulso -> delta');
colores = lines(length(taus));
for k = 1:length(taus)
  tau = taus(k);
  subplot(2,1,1); hold on;
  plot(tt, (abs(tt) <= tau/2)/tau, 'Color', colores(k,:), 'LineWidth', 1.5);
  subplot(2,1,2); hold on;
  plot(ff, abs(sincn(ff*tau)), 'Color', colores(k,:), 'LineWidth', 1.5);
end
subplot(2,1,1); grid on; xlabel('t [ms]'); ylabel('x(t)'); ylim([0 35]);
title('Pulsos de área 1: \tau = 1; 0,3; 0,1; 0,03 ms');
subplot(2,1,2); grid on; xlabel('f [kHz]'); ylabel('|X(f)|'); ylim([0 1.1]);
title('Espectros: cuanto más angosto el pulso, más plano el espectro (\delta(t) \leftrightarrow 1)');
fprintf('Parte 2: primer nulo para tau = 0,03 ms: %.1f kHz\n', 1/0.03);

%% ---------------- PARTE 3: Convolución animada y ISI -------------------
dt = 0.005;  tc = (-200:800)*dt;                             % -1 a 4 µs; tc(201) = 0 exacto
RC = 0.5;  T = 1;  i0 = 201;  iT0 = i0 + round(T/dt);
x = zeros(size(tc));  x(i0:iT0) = 1;  x([i0 iT0]) = 0.5;     % pulso (regla del trapecio en los bordes)
h = (tc >= 0).*exp(-tc/RC)/RC;  h(i0) = h(i0)/2;
y = conv(x, h)*dt;  y = y(i0:i0 + length(tc) - 1);           % alinear con tc
fig3 = figure('Name', 'Parte 3: Convolución');
pasos = 1:20:length(tc);  if ~animar, pasos = find(tc >= 1.5, 1); end
for k = pasos
  hinv = (tc(k) - tc >= 0).*exp(-(tc(k) - tc)/RC)/RC;        % h(t - lambda)
  subplot(2,1,1); cla; hold on; grid on;
  area(tc, x.*hinv, 'FaceColor', [0.6 0.85 0.6], 'EdgeColor', 'none');
  plot(tc, x, 'b', 'LineWidth', 2); plot(tc, hinv, 'r', 'LineWidth', 2);
  xlim([-1 4]); ylim([0 2.2]); xlabel('\lambda [\mus]');
  title(sprintf('x(\\lambda) (azul), h(t-\\lambda) (rojo), área del producto (verde); t = %.2f \\mus', tc(k)));
  subplot(2,1,2); cla; hold on; grid on;
  plot(tc, x, 'b:'); plot(tc(1:k), y(1:k), 'Color', [0 0.5 0], 'LineWidth', 2);
  xlim([-1 4]); ylim([0 1.2]); xlabel('t [\mus]'); ylabel('y(t)');
  title('Salida y(t) = x(t) * h(t)');
  drawnow;
end
[~, iT] = min(abs(tc - 1)); [~, i2] = min(abs(tc - 2));
fprintf('Parte 3: y(T) = %.4f V (teoría %.4f), y(2T) = %.4f V (teoría %.4f)\n', y(iT), 1 - exp(-2), y(i2), (1 - exp(-2))*exp(-2));

% Secuencia de bits a través de dos canales: poco y mucho ancho de banda
bits = [1 0 1 1 0 1 0 0 1 1];  m = round(1/dt);              % 1 bit = 1 µs
xb = kron(bits, ones(1, m));  tb = (0:length(xb)-1)*dt;
fig4 = figure('Name', 'Parte 3b: ISI');
RCs = [0.15 0.8];
for k = 1:2
  hb = exp(-tb/RCs(k))/RCs(k);  hb(1) = hb(1)/2;               % regla del trapecio
  yb = conv(xb, hb)*dt;  yb = yb(1:length(xb));
  subplot(2,1,k); plot(tb, xb, 'b:', tb, yb, 'r', 'LineWidth', 1.5); grid on; ylim([-0.2 1.3]);
  xlabel('t [\mus]'); ylabel('V');
  title(sprintf('Canal RC = %.2f \\mus (f_c = %.0f kHz)', RCs(k), 1e3/(2*pi*RCs(k))));
  legend('Bits transmitidos', 'Señal recibida');
end

%% ---------------- PARTE 4: Canal con eco (multitrayecto) ---------------
t0 = 2e-6;  a = 0.5;
f = linspace(0, 2e6, 2001);
H = 1 + a*exp(-1j*2*pi*f*t0);
fig5 = figure('Name', 'Parte 4: Multitrayecto');
plot(f/1e3, 20*log10(abs(H)), 'LineWidth', 1.5); grid on;
xlabel('f [kHz]'); ylabel('|H(f)| [dB]');
title('Canal h(t) = \delta(t) + 0,5\delta(t - 2 \mus): desvanecimiento selectivo');
fprintf('Parte 4: |H| máx = %.2f dB, mín = %.2f dB, periodo en f = %.0f kHz\n', ...
        20*log10(max(abs(H))), 20*log10(min(abs(H))), 1/t0/1e3);

%% ---------------- PARTE 5: Osciloscopio vs analizador ------------------
R  = 50;  fs = 2e6;  N = 2000;  tn = (0:N-1)/fs;              % 1 ms: periodos enteros
fc = 100e3;  fm = 5e3;  mAM = 0.5;  Vc = 1;                  % fc y fm: múltiplos de 1 kHz
arm_dBc = -40;                                               % nivel de la 2.ª armónica [dBc]
sigma = 0.003;                                               % ruido [V rms]
x5 = Vc*(1 + mAM*cos(2*pi*fm*tn)).*cos(2*pi*fc*tn) ...       % señal AM
   + Vc*10^(arm_dBc/20)*cos(2*pi*2*fc*tn) ...                  % 2.ª armónica
   + sigma*randn(1, N);                                        % ruido
% Osciloscopio: lo que se puede medir en el tiempo
Vpp = max(x5) - min(x5);  Vrms = sqrt(mean(x5.^2));  Pt_tiempo = Vrms^2/R;
% Analizador: espectro de potencia por componente (FFT, unilateral)
% |X| = Vp/2 en cada lado; potencia unilateral de un tono = Vp^2/(2R) = 2|X|^2/R
X  = fft(x5)/N;  Pf = 2*abs(X(1:N/2)).^2/R;  Pf(1) = abs(X(1))^2/R;     % W por bin
fa = (0:N/2-1)*fs/N;
Pt_frec = sum(Pf);
% Ancho de banda que contiene el 99 % de la potencia
Pac = cumsum(Pf)/Pt_frec;
f_inf = fa(find(Pac >= 0.005, 1));  f_sup = fa(find(Pac >= 0.995, 1));

fig6 = figure('Name', 'Parte 5: Osciloscopio vs analizador');
subplot(2,1,1); plot(tn*1e3, x5, 'Color', [0.8 0.7 0]); grid on;
xlabel('t [ms]'); ylabel('V'); title('OSCILOSCOPIO: AM + armónica a -40 dBc + ruido');
subplot(2,1,2); plot(fa/1e3, 10*log10(Pf/1e-3 + 1e-15), 'Color', [0 0.6 0.2]); grid on;
xlim([0 250]); ylim([-110 20]); xlabel('f [kHz]'); ylabel('dBm');
title('ANALIZADOR DE ESPECTROS (RBW = 1 kHz)');

fprintf('\nParte 5: osciloscopio vs analizador de espectros\n');
fprintf('  Osciloscopio: Vpp = %.3f V, Vrms = %.4f V -> P total = %.3f mW\n', Vpp, Vrms, Pt_tiempo*1e3);
fprintf('  Analizador:   P total = suma de bins = %.3f mW  (Parseval: igual)\n', Pt_frec*1e3);
for fk = [fc-fm fc fc+fm 2*fc]
  [~, i] = min(abs(fa - fk));
  fprintf('    %6.0f kHz -> %7.2f dBm\n', fa(i)/1e3, 10*log10(Pf(i)/1e-3));
end
fprintf('  Ancho de banda (99 %% de la potencia): %.0f a %.0f kHz = %.0f kHz\n', f_inf/1e3, f_sup/1e3, (f_sup - f_inf)/1e3);
fprintf('  La 2.ª armónica (200 kHz) NO se distingue en el osciloscopio, pero sí en el analizador.\n');

%% ---------------- Guardar figuras (opcional) ---------------------------
if guardar_figuras
  figs = [fig1 fig2 fig3 fig4 fig5 fig6];
  for k = 1:length(figs)
    set(figs(k), 'Position', [100 100 900 520]);
    saveas(figs(k), sprintf('lab01b_fig%d.png', k));
  end
  fprintf('\nFiguras guardadas como lab01b_fig1.png ... lab01b_fig%d.png\n', length(figs));
end

%% ---------------- PREGUNTAS PARA EL INFORME ----------------------------
% 1. En la parte 1, ¿por qué el fasor rojo gira a la misma velocidad que los otros dos?
% 2. En la parte 2, ¿qué ancho de banda tendría un pulso de 1 ns? ¿Por qué se usa
%    un impulso para medir un canal?
% 3. En la parte 3b, ¿con cuál canal se pueden distinguir los bits? Relacione RC,
%    ancho de banda y velocidad máxima de transmisión.
% 4. En la parte 4, cambie t0 a 1 µs. ¿Qué pasa con la separación de los mínimos?
% 5. En la parte 5, ¿por qué la potencia total es igual en el tiempo y en la
%    frecuencia? ¿Qué información da sólo el analizador?
