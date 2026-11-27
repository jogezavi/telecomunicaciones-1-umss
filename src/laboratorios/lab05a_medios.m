%% ========================================================================
%  UMSS - FCyT - Ingeniería Electrónica - Telecomunicaciones I
%  Docente: MSc. Ing. Jorge Zambrana Vilar
%  LABORATORIO 5A: Medios guiados — par trenzado, coaxial y fibra óptica
%  Compatible con MATLAB (sin toolboxes) y GNU Octave.
%  ========================================================================
%  Objetivos:
%   1. Comparar la atenuación del par trenzado (Cat 6), el coaxial (RG-6) y la fibra.
%   2. Transmitir bits por un medio guiado con atenuación, distorsión, ruido e
%      interferencia, y contar los errores.
%   3. Calcular la apertura numérica y la dispersión modal de una fibra.
%  Modelos (aproximados, en dB/100 m, f en MHz):
%   Cat 6 : 1,808*sqrt(f) + 0,017*f + 0,2/sqrt(f)   (modelo tipo TIA-568, válido hasta 250 MHz)
%   RG-6  : 0,66*sqrt(f)                            (efecto pelicular ajustado a datos de la UIT)
%   Fibra monomodo 1550 nm: 0,22 dB/km;  multimodo 850 nm: 3 dB/km
%  ========================================================================
clc; close all;
if ~exist('guardar_figuras', 'var'), guardar_figuras = false; end
c = 299792458;
cat6 = @(f) 1.808*sqrt(f) + 0.017*f + 0.2./sqrt(f);
rg6  = @(f) 0.66*sqrt(f);

%% ---------------- PARTE 1: Atenuación de los medios guiados -------------
L  = 100;      % longitud [m]
f0 = 100;      % frecuencia de interés [MHz]
f = logspace(0, 3, 400);                                     % 1 MHz a 1 GHz
fig1 = figure('Name', 'Parte 1: Atenuación');
loglog(f(f <= 250), cat6(f(f <= 250))*L/100, 'b', f(f > 250), cat6(f(f > 250))*L/100, 'b:', ...
       f, rg6(f)*L/100, 'r', f, 0.22*L/1000*ones(size(f)), 'g', 'LineWidth', 1.5); grid on;
xlabel('f [MHz]'); ylabel('Atenuación [dB]'); title(sprintf('Atenuación en %.0f m', L));
legend('Par trenzado Cat 6', 'Cat 6 fuera de norma', 'Coaxial RG-6', 'Fibra monomodo (1550 nm)', 'Location', 'northwest');
fprintf('Parte 1: atenuación en %.0f m a %.0f MHz\n', L, f0);
fprintf('         Cat 6: %.2f dB | RG-6: %.2f dB | fibra monomodo: %.4f dB\n', cat6(f0)*L/100, rg6(f0)*L/100, 0.22*L/1000);
fprintf('         distancia para perder 30 dB: Cat 6 %.0f m | RG-6 %.0f m | fibra %.0f km\n', 30/cat6(f0)*100, 30/rg6(f0)*100, 30/0.22);

%% ---------------- PARTE 2: Bits por un medio guiado ---------------------
medio = 1;     % 1 Cat 6 · 2 RG-6 · 3 fibra monomodo · 4 fibra multimodo
Lm    = 100;   % longitud [m]
Rb    = 100;   % velocidad [Mb/s]
sigma = 20;    % ruido en el receptor [mV]
Ai    = 0;     % amplitud de la interferencia [mV]
fi    = 30;    % frecuencia de la interferencia [MHz]
Nb = 64;  spb = 16;  N = Nb*spb;  fs = Rb*spb;               % fs en MHz
semilla = 1;  bits = zeros(1, Nb);                           % bits pseudoaleatorios (siempre los mismos)
for k = 1:Nb, semilla = mod(1103515245*semilla + 12345, 2^31); bits(k) = mod(floor(semilla/65536), 2); end
tx = kron(2*bits - 1, ones(1, spb));                         % NRZ de ±1 V
fk = [0:N/2, -N/2+1:-1]*fs/N;  fa = max(abs(fk), 0.01);      % frecuencias de cada bin [MHz]
switch medio
  case 1, H = 10.^(-cat6(fa)*Lm/100/20);  nombre = 'Par trenzado Cat 6';
  case 2, H = 10.^(-rg6(fa)*Lm/100/20);   nombre = 'Coaxial RG-6';
  case 3, H = 10^(-0.22*Lm/1000/20)*ones(1, N);  nombre = 'Fibra monomodo';
  otherwise
    dt = 67.63e-9*Lm/1000;                                   % dispersión modal [s]
    H = 10^(-3*Lm/1000/20)*exp(-(2*pi*fk*1e6*dt/2).^2/2);  nombre = 'Fibra multimodo';
end
rx0 = real(ifft(fft(tx).*H));                                % salida sin ruido (atenuación + distorsión)
t = (0:N-1)/fs;                                              % [µs]
rx = rx0 + Ai/1e3*sin(2*pi*fi*t) + sigma/1e3*randn(1, N);
mu = (0:Nb-1)*spb + spb/2 + 1;                               % instantes de muestreo (centro del bit)
dec = rx(mu) > 0;  errores = sum(dec ~= bits);
Arx = mean(abs(rx0(mu)));
fig2 = figure('Name', 'Parte 2: Enlace guiado');
subplot(2,1,1); nv = 1:16*spb;
plot(t(nv), tx(nv), 'b:', t(nv), rx(nv)/max(Arx, 1e-6), 'r', t(mu(1:16)), rx(mu(1:16))/max(Arx, 1e-6), 'ko'); grid on;
xlabel('t [\mus]'); ylabel('V (rx normalizada)'); legend('Transmitida', 'Recibida / amplitud', 'Muestras');
title(sprintf('%s, %.0f m, %.0f Mb/s', nombre, Lm, Rb));
subplot(2,1,2); fp = fk(1:N/2);
plot(fp, 20*log10(abs(H(1:N/2))), 'LineWidth', 1.5); grid on; xlabel('f [MHz]'); ylabel('|H(f)| [dB]'); title('Respuesta del medio');
fprintf('\nParte 2: %s, %.0f m, %.0f Mb/s\n', nombre, Lm, Rb);
fprintf('         atenuación a Rb/2 = %.2f dB; amplitud recibida = %.4f V\n', -20*log10(abs(H(round(N/(2*spb))+1))), Arx);
fprintf('         S/N = %.2f dB; BER teórica (sin interferencia) = %.3g\n', 20*log10(Arx/(sigma/1e3)), 0.5*erfc(Arx/(sigma/1e3*sqrt(2))));
fprintf('         errores medidos: %d de %d bits (varía con el ruido)\n', errores, Nb);

%% ---------------- PARTE 3: Fibra óptica: apertura y dispersión ----------
n1 = 1.48;     % índice del núcleo
n2 = 1.46;     % índice del revestimiento
Lk = 1;        % longitud [km]
tp = 20;       % ancho del pulso de entrada [ns]
tc = asind(n2/n1);  AN = sqrt(n1^2 - n2^2);  ta = asind(min(AN, 1));
dtm = Lk*1e3*n1/c*(n1/n2 - 1)*1e9;                           % ensanchamiento modal [ns]
tsal = sqrt(tp^2 + dtm^2);
tn = linspace(-3*tsal, 3*tsal, 600);
fig3 = figure('Name', 'Parte 3: Fibra');
plot(tn, exp(-tn.^2/(2*(tp/2)^2)), 'g', tn, (tp/tsal)*exp(-tn.^2/(2*(tsal/2)^2)), 'r', 'LineWidth', 1.5); grid on;
xlabel('t [ns]'); ylabel('Potencia óptica (normalizada)'); legend('Monomodo (sin dispersión modal)', 'Multimodo de salto de índice');
title(sprintf('Pulso tras %.1f km', Lk));
fprintf('\nParte 3: ángulo crítico = %.2f°, AN = %.4f, ángulo de aceptación = %.2f°\n', tc, AN, ta);
fprintf('         dispersión modal = %.2f ns; pulso de %.0f ns sale de %.2f ns; Rb máx ≈ %.2f Mb/s\n', dtm, tp, tsal, 1/(2*dtm*1e-9)/1e6);

%% ---------------- Guardar figuras (opcional) ---------------------------
if guardar_figuras
  figs = [fig1 fig2 fig3];
  for e = 1:length(figs), set(figs(e), 'Position', [100 100 900 480]); saveas(figs(e), sprintf('lab05a_fig%d.png', e)); end
  fprintf('\nFiguras guardadas como lab05a_fig1.png ... lab05a_fig%d.png\n', length(figs));
end

%% ---------------- PREGUNTAS PARA EL INFORME ----------------------------
% 1. ¿Por qué la atenuación del cobre crece con la frecuencia y la de la fibra no (en RF)?
% 2. Con el par trenzado, suba Lm a 300 m a 100 Mb/s. ¿Qué pasa con los bits? ¿Por qué Ethernet limita a 100 m?
% 3. Agregue una interferencia de 200 mV. ¿Cuántos errores aparecen? ¿Cómo se defiende el par trenzado?
% 4. ¿Por qué la fibra multimodo limita la velocidad aunque casi no atenúe?
