%% ========================================================================
%  UMSS - FCyT - Ingeniería Electrónica - Telecomunicaciones I
%  Docente: MSc. Ing. Jorge Zambrana Vilar
%  LABORATORIO 2: Potencia, ancho de banda, distorsión y capacidad de canal
%  Compatible con MATLAB (sin toolboxes) y GNU Octave.
%  ========================================================================
%  Objetivos:
%   1. Medir el valor eficaz y la potencia de una señal compuesta; PAPR.
%   2. Comparar definiciones de ancho de banda de un pulso (nulo, 90 %, 99 %).
%   3. Ver la distorsión lineal de un canal RC sobre una onda cuadrada.
%   4. Ver la distorsión no lineal: armónicos e intermodulación.
%   5. Calcular la capacidad de canal (Nyquist/Hartley y Shannon).
%  ========================================================================
clc; close all;
if ~exist('guardar_figuras', 'var'), guardar_figuras = false; end
dBm = @(W) 10*log10(W/1e-3);
sincn = @(u) (u == 0) + (u ~= 0).*sin(pi*u)./(pi*u + (u == 0));

%% ---------------- PARTE 1: Valor eficaz, potencia y PAPR ----------------
V0 = 2;              % componente continua [V]
A1 = 3;  f1 = 1e3;   % tono 1: amplitud [V] y frecuencia [Hz] (múltiplo de 1 kHz)
A2 = 4;  f2 = 3e3;   % tono 2
R  = 50;             % carga [ohm]
fs = 1e6;  t = (0:999)/fs;                                   % 1 ms (periodos enteros)
x  = V0 + A1*cos(2*pi*f1*t) + A2*cos(2*pi*f2*t);
Vrms = sqrt(mean(x.^2));
if f1 == f2, Vrms_teo = sqrt(V0^2 + (A1 + A2)^2/2); else, Vrms_teo = sqrt(V0^2 + A1^2/2 + A2^2/2); end
P = Vrms^2/R;  Vpico = max(abs(x));  PAPR = 10*log10(Vpico^2/Vrms^2);
fig1 = figure('Name', 'Parte 1: Potencia');
subplot(1,2,1); plot(t*1e3, x, 'b', [0 1], [Vrms Vrms], 'r--', [0 1], -[Vrms Vrms], 'r--'); grid on;
xlabel('t [ms]'); ylabel('x(t) [V]'); title('Señal y su valor eficaz (rojo)');
subplot(1,2,2); bar([V0^2 A1^2/2 A2^2/2]/R*1e3); grid on;
set(gca, 'XTickLabel', {'DC', 'Tono 1', 'Tono 2'}); ylabel('Potencia [mW]');
title('Potencia de cada componente (se suman)');
fprintf('Parte 1: Vrms medido = %.4f V (teoría %.4f V)\n', Vrms, Vrms_teo);
fprintf('         P = %.4f W = %.2f dBm; Vpico = %.3f V; PAPR = %.2f dB\n', P, dBm(P), Vpico, PAPR);

%% ---------------- PARTE 2: Ancho de banda de un pulso -------------------
Ap  = 1;             % amplitud [V]
tau = 1e-6;          % ancho del pulso [s]
f = linspace(0, 50/tau, 200001);
S = (Ap*tau*sincn(f*tau)).^2;                                % densidad espectral de energía
Ecum = 2*cumtrapz(f, S)/(Ap^2*tau);                          % fracción de la energía total
B90 = f(find(Ecum >= 0.90, 1));  B99 = f(find(Ecum >= 0.99, 1));  Bnulo = 1/tau;
fig2 = figure('Name', 'Parte 2: Ancho de banda');
plot(f*tau, 10*log10(S/max(S)), 'b'); grid on; hold on;
plot([1 1], [-60 0], 'k--', [B90 B90]*tau, [-60 0], 'g--', [B99 B99]*tau, [-60 0], 'r--');
xlim([0 15]); ylim([-60 2]); xlabel('f \cdot \tau'); ylabel('|X(f)|^2 [dB]');
legend('Espectro de energía', 'Nulo', '90 %', '99 %'); title('Definiciones de ancho de banda');
fprintf('\nParte 2: B nulo = %.4g Hz, B 90 %% = %.4g Hz, B 99 %% = %.4g Hz\n', Bnulo, B90, B99);
fprintf('         (en múltiplos de 1/tau: %.3f, %.3f y %.3f)\n', Bnulo*tau, B90*tau, B99*tau);

%% ---------------- PARTE 3: Canal RC sobre una onda cuadrada -------------
Vq  = 1;             % amplitud de la cuadrada [V]
fq  = 1e3;           % frecuencia [Hz]
fc  = 1e3;           % frecuencia de corte del canal [Hz]
Narm = 49;           % armónicos impares sumados
tq = linspace(0, 2/fq, 2000);
xin = zeros(size(tq));  yout = zeros(size(tq));
nn = 1:2:(2*Narm - 1);  Hn = 1./(1 + 1j*nn*fq/fc);  bn = 4*Vq./(nn*pi);
for k = 1:Narm
  xin  = xin  + bn(k)*sin(2*pi*nn(k)*fq*tq);
  yout = yout + bn(k)*abs(Hn(k))*sin(2*pi*nn(k)*fq*tq + angle(Hn(k)));
end
fig3 = figure('Name', 'Parte 3: Distorsión lineal');
subplot(2,1,1); plot(tq*1e3, xin, 'b:', tq*1e3, yout, 'r', 'LineWidth', 1.5); grid on;
xlabel('t [ms]'); ylabel('V'); legend('Entrada', 'Salida del canal'); title(sprintf('Canal RC con f_c = %.0f Hz', fc));
subplot(2,1,2); stem(nn(1:8)*fq/1e3, bn(1:8), 'b'); hold on; stem(nn(1:8)*fq/1e3, bn(1:8).*abs(Hn(1:8)), 'r', 'filled'); grid on;
xlabel('f [kHz]'); ylabel('Amplitud [V]'); legend('Entrada', 'Salida');
fprintf('\nParte 3: armónico   entrada [V]   |H|      salida [V]   fase [grados]\n');
for k = 1:3
  fprintf('         n = %d       %.4f       %.4f   %.4f       %.2f\n', nn(k), bn(k), abs(Hn(k)), bn(k)*abs(Hn(k)), angle(Hn(k))*180/pi);
end

%% ---------------- PARTE 4: Distorsión no lineal (armónicos e IMD) -------
a1 = 10;  a2 = 1;  a3 = -5;   % y = a1*x + a2*x^2 + a3*x^3
Ae = 0.1;                      % amplitud de cada tono [V]
fa = 10e3;  fb = 11e3;         % tonos [Hz] (múltiplos de 1 kHz, hasta 30 kHz)
fs4 = 200e3;  N4 = 200;  t4 = (0:N4-1)/fs4;                  % 1 ms
xe = Ae*cos(2*pi*fa*t4) + Ae*cos(2*pi*fb*t4);
ye = a1*xe + a2*xe.^2 + a3*xe.^3;
Y  = 2*abs(fft(ye))/N4;  Y(1) = Y(1)/2;  Y = Y(1:N4/2);  f4 = (0:N4/2-1)*fs4/N4;
fund = Y(fa/1e3 + 1);
fig4 = figure('Name', 'Parte 4: No linealidad');
subplot(1,2,1); xs = linspace(-3*Ae, 3*Ae, 200); plot(xs, a1*xs + a2*xs.^2 + a3*xs.^3, 'b', xs, a1*xs, 'k:'); grid on;
xlabel('x [V]'); ylabel('y [V]'); title('Curva de transferencia'); legend('Real', 'Lineal ideal', 'Location', 'northwest');
subplot(1,2,2); stem(f4/1e3, 20*log10(Y/fund + 1e-12), 'BaseValue', -100); grid on; ylim([-100 5]);
xlabel('f [kHz]'); ylabel('dBc'); title('Espectro de salida');
fprintf('\nParte 4: componentes de salida (relativas a la fundamental)\n');
lista = [fa fb; 2*fa-fb 2*fb-fa; fb-fa fa+fb; 2*fa 3*fa];
nombres = {'f1', 'f2'; '2f1-f2', '2f2-f1'; 'f2-f1', 'f1+f2'; '2f1', '3f1'};
lista = lista.';  nombres = nombres.';                       % recorrer fila por fila
for k = 1:numel(lista)
  fk = lista(k);
  if fk > 0 && fk < fs4/2
    fprintf('         %-7s %5.0f kHz: %.5f V  (%7.2f dBc)\n', nombres{k}, fk/1e3, Y(round(fk/1e3) + 1), 20*log10(Y(round(fk/1e3) + 1)/fund + 1e-12));
  end
end
fprintf('         Teoría: fundamental = %.5f V, IM3 = %.5f V\n', a1*Ae + (9/4)*a3*Ae^3, (3/4)*abs(a3)*Ae^3);

%% ---------------- PARTE 5: Capacidad de canal ---------------------------
B     = 3100;        % ancho de banda [Hz]
SNRdB = 30;          % relación señal a ruido [dB]
M     = 16;          % niveles por símbolo
Rbobj = 56e3;        % velocidad deseada [b/s]
C  = B*log2(1 + 10^(SNRdB/10));
Rn = 2*B*log2(M);
snr_req = 10*log10(2^(Rbobj/B) - 1);
fig5 = figure('Name', 'Parte 5: Capacidad');
sn = 0:0.5:60; plot(sn, B*log2(1 + 10.^(sn/10))/1e3, 'b', SNRdB, C/1e3, 'ro', 'LineWidth', 1.5); grid on;
xlabel('S/N [dB]'); ylabel('C [kb/s]'); title(sprintf('Capacidad de Shannon con B = %.0f Hz', B));
fprintf('\nParte 5: Shannon C = %.1f b/s; Nyquist/Hartley con M = %d: %.1f b/s\n', C, M, Rn);
fprintf('         S/N necesaria para %.0f b/s: %.2f dB\n', Rbobj, snr_req);

%% ---------------- Guardar figuras (opcional) ---------------------------
if guardar_figuras
  figs = [fig1 fig2 fig3 fig4 fig5];
  for k = 1:length(figs)
    set(figs(k), 'Position', [100 100 900 480]);
    saveas(figs(k), sprintf('lab02_fig%d.png', k));
  end
  fprintf('\nFiguras guardadas como lab02_fig1.png ... lab02_fig%d.png\n', length(figs));
end

%% ---------------- PREGUNTAS PARA EL INFORME ----------------------------
% 1. ¿Por qué las potencias de la DC y de los tonos se suman, pero las amplitudes no?
% 2. ¿Cuál definición de ancho de banda usaría para asignar un canal? ¿Por qué el
%    99 % es tanto mayor que el ancho hasta el primer nulo?
% 3. Baje fc a 300 Hz en la parte 3. ¿Qué armónicos «sobreviven»? ¿Cómo cambia la forma?
% 4. En la parte 4, ¿qué productos caen cerca de los tonos y no se pueden filtrar?
% 5. ¿Qué limita más a un módem telefónico: el ancho de banda o la S/N?
