%% ========================================================================
%  UMSS - FCyT - Ingeniería Electrónica - Telecomunicaciones I
%  Docente: MSc. Ing. Jorge Zambrana Vilar
%  LABORATORIO 3: Ruido térmico, S/N, factor de ruido, Friis y sensibilidad
%  Compatible con MATLAB (sin toolboxes) y GNU Octave.
%  ========================================================================
%  Objetivos:
%   1. Calcular y simular el ruido térmico de una resistencia.
%   2. Ver cómo el ancho de banda del filtro cambia la relación S/N.
%   3. Calcular cómo un amplificador degrada la S/N (factor de ruido).
%   4. Calcular el factor de ruido de una cadena con la fórmula de Friis.
%   5. Calcular la sensibilidad de un receptor.
%  ========================================================================
clc; close all;
if ~exist('guardar_figuras', 'var'), guardar_figuras = false; end
k = 1.380649e-23;  T0 = 290;                                 % constante de Boltzmann [J/K], temperatura de referencia [K]
dBm = @(W) 10*log10(W/1e-3);  lin = @(d) 10.^(d/10);

%% ---------------- PARTE 1: Ruido térmico de una resistencia ------------
T  = 290;      % temperatura [K]
B  = 10e3;     % ancho de banda [Hz]
R  = 50;       % resistencia [ohm]
Pn = k*T*B;                         % potencia disponible [W]
Vn = sqrt(4*k*T*B*R);               % voltaje de ruido en circuito abierto [V rms]
v  = Vn*randn(1, 5000);             % muestras del ruido (gaussiano)
fig1 = figure('Name', 'Parte 1: Ruido térmico');
subplot(1,2,1); plot((0:199)/(2*B)*1e3, v(1:200)*1e9, 'b'); grid on;
xlabel('t [ms]'); ylabel('v_n [nV]'); title('Ruido térmico en el tiempo');
subplot(1,2,2); [c, cen] = hist(v*1e9, 40); bar(cen, c/sum(c)/(cen(2)-cen(1)), 1); hold on;
xs = linspace(-4, 4, 200)*Vn*1e9; plot(xs, exp(-xs.^2/(2*(Vn*1e9)^2))/(Vn*1e9*sqrt(2*pi)), 'r', 'LineWidth', 2); grid on;
xlabel('v_n [nV]'); ylabel('densidad'); title('Histograma y campana de Gauss');
fprintf('Parte 1: Pn = kTB = %.4g W = %.2f dBm\n', Pn, dBm(Pn));
fprintf('         Vn = sqrt(4kTBR) = %.4g V (medido en la simulación: %.4g V)\n', Vn, sqrt(mean(v.^2)));

%% ---------------- PARTE 2: S/N y ancho de banda del filtro -------------
S_dBm = -90;   % potencia de la señal [dBm]
N0dBm = -140;  % densidad de ruido [dBm/Hz] (sobre 50 ohm)
Bf    = 2e3;   % ancho de banda del filtro [Hz]
fs = 1.024e6;  Nm = 8192;  t2 = (0:Nm-1)/fs;  f0 = 10e3;     % f0 cae exacto en un bin
Rr = 50;  As = sqrt(2*Rr*lin(S_dBm)*1e-3);                   % amplitud de la señal [V]
sig = sqrt(lin(N0dBm)*1e-3*Rr*fs/2);                         % ruido blanco en 0..fs/2
x2 = As*cos(2*pi*f0*t2) + sig*randn(1, Nm);
X2 = fft(x2);  fb = (0:Nm-1)*fs/Nm;
banda = abs(fb - f0) <= Bf/2 | abs(fb - (fs - f0)) <= Bf/2;   % filtro pasabanda ideal
y2 = real(ifft(X2.*banda));
nb = sum(abs(fb(1:Nm/2) - f0) <= Bf/2);                      % bins dentro del filtro
SNR_teo = S_dBm - (N0dBm + 10*log10(Bf));
ruido_sal = real(ifft(fft(sig*randn(1, Nm)).*banda));
SNR_med = 10*log10(lin(S_dBm)*1e-3 / (mean(ruido_sal.^2)/Rr));
fig2 = figure('Name', 'Parte 2: S/N y filtro');
subplot(2,1,1); P2 = 2*abs(X2(1:Nm/2)/Nm).^2/Rr; plot(fb(1:Nm/2)/1e3, dBm(P2 + 1e-30), 'b'); grid on; hold on;
plot([f0-Bf/2 f0-Bf/2 f0+Bf/2 f0+Bf/2]/1e3, [-160 -60 -60 -160], 'r', 'LineWidth', 1.5);
xlim([0 50]); ylim([-160 -60]); xlabel('f [kHz]'); ylabel('dBm por bin'); title('Espectro y filtro (rojo)');
subplot(2,1,2); plot(t2(1:2000)*1e3, x2(1:2000)*1e6, 'Color', [0.7 0.7 0.7]); hold on;
plot(t2(1:2000)*1e3, y2(1:2000)*1e6, 'b', 'LineWidth', 1.5); grid on;
xlabel('t [ms]'); ylabel('\muV'); legend('Antes del filtro', 'Después del filtro'); title('Señal con ruido');
fprintf('\nParte 2: N = N0 + 10log(B) = %.2f dBm; S/N teórica = %.2f dB\n', N0dBm + 10*log10(Bf), SNR_teo);
fprintf('         S/N medida en la simulación = %.2f dB (varía con el ruido aleatorio)\n', SNR_med);

%% ---------------- PARTE 3: Un amplificador degrada la S/N ---------------
Sin = -90;     % señal a la entrada [dBm]
B3  = 200e3;   % ancho de banda [Hz]
G   = 20;      % ganancia [dB]
NF  = 3;       % figura de ruido [dB]
Nin = dBm(k*T0*B3);  SNRin = Sin - Nin;
Sout = Sin + G;  Nout = Nin + G + NF;  SNRout = Sout - Nout;  Te = T0*(lin(NF) - 1);
fig3 = figure('Name', 'Parte 3: Amplificador');
bar([Sin Sout; Nin Nout]'); grid on; set(gca, 'XTickLabel', {'Entrada', 'Salida'});
legend('Señal [dBm]', 'Ruido [dBm]'); ylabel('dBm'); title(sprintf('G = %d dB, NF = %.1f dB', G, NF));
fprintf('\nParte 3: entrada: S = %.2f dBm, N = %.2f dBm, S/N = %.2f dB\n', Sin, Nin, SNRin);
fprintf('         salida:  S = %.2f dBm, N = %.2f dBm, S/N = %.2f dB\n', Sout, Nout, SNRout);
fprintf('         F = %.4f, Te = %.1f K\n', lin(NF), Te);

%% ---------------- PARTE 4: Fórmula de Friis -----------------------------
G1 = 20;  NF1 = 1;    % etapa 1 (LNA): ganancia y figura de ruido [dB]
G2 = -6;  NF2 = 7;    % etapa 2 (mezclador pasivo: pérdida de 6 dB)
G3 = 30;  NF3 = 10;   % etapa 3 (amplificador de FI)
Gd  = [G1 G2 G3];  NFd = [NF1 NF2 NF3];
Gl = lin(Gd);  Fl = lin(NFd);
aporte = zeros(1, 3);  Gacum = 1;
for e = 1:3
  aporte(e) = (Fl(e) - (e > 1)) / Gacum;   % F1, (F2-1)/G1, (F3-1)/(G1 G2)
  Gacum = Gacum*Gl(e);
end
Ftot = sum(aporte);
fig4 = figure('Name', 'Parte 4: Friis');
subplot(1,2,1); bar(aporte); grid on; set(gca, 'XTickLabel', {'Etapa 1', 'Etapa 2', 'Etapa 3'});
ylabel('Aporte al factor F'); title('Aporte de cada etapa');
subplot(1,2,2); plot(1:3, 10*log10(cumsum(aporte)), 'o-', 'LineWidth', 1.5); grid on;
xlabel('Etapas incluidas'); ylabel('NF acumulada [dB]'); title(sprintf('NF total = %.3f dB', 10*log10(Ftot)));
fprintf('\nParte 4: aportes = %.4f + %.5f + %.5f\n', aporte);
fprintf('         F total = %.4f -> NF = %.3f dB, Te = %.1f K\n', Ftot, 10*log10(Ftot), T0*(Ftot - 1));

%% ---------------- PARTE 5: Sensibilidad del receptor --------------------
B5 = 200e3;    % ancho de banda [Hz]
NF5 = 8;       % figura de ruido del receptor [dB]
SNRmin = 12;   % S/N mínima para demodular [dB]
Smin = dBm(k*T0) + 10*log10(B5) + NF5 + SNRmin;
fig5 = figure('Name', 'Parte 5: Sensibilidad');
Bs = logspace(3, 8, 200); semilogx(Bs, dBm(k*T0) + 10*log10(Bs) + NF5 + SNRmin, 'b', B5, Smin, 'ro', 'LineWidth', 1.5); grid on;
xlabel('Ancho de banda [Hz]'); ylabel('S_{min} [dBm]'); title(sprintf('Sensibilidad con NF = %d dB y S/N = %d dB', NF5, SNRmin));
fprintf('\nParte 5: Smin = -174 + 10log(B) + NF + S/N = %.2f dBm (%.4g V en 50 ohm)\n', Smin, sqrt(lin(Smin)*1e-3*50));

%% ---------------- Guardar figuras (opcional) ---------------------------
if guardar_figuras
  figs = [fig1 fig2 fig3 fig4 fig5];
  for e = 1:length(figs)
    set(figs(e), 'Position', [100 100 900 480]);
    saveas(figs(e), sprintf('lab03_fig%d.png', e));
  end
  fprintf('\nFiguras guardadas como lab03_fig1.png ... lab03_fig%d.png\n', length(figs));
end

%% ---------------- PREGUNTAS PARA EL INFORME ----------------------------
% 1. ¿Por qué el ruido térmico no depende de la frecuencia (ruido blanco)?
% 2. En la parte 2, ¿cuántos dB mejora la S/N si el filtro se hace 10 veces más angosto?
% 3. ¿Por qué la S/N a la salida de un amplificador nunca es mejor que a la entrada?
% 4. En la parte 4, intercambie el LNA y el mezclador. ¿Qué pasa con la NF total? ¿Por qué?
% 5. ¿Qué cuesta más (en dB de sensibilidad): duplicar el ancho de banda o subir 3 dB la NF?
