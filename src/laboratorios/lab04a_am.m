%% ========================================================================
%  UMSS - FCyT - Ingeniería Electrónica - Telecomunicaciones I
%  Docente: MSc. Ing. Jorge Zambrana Vilar
%  LABORATORIO 4A: Modulación de amplitud (AM, DSB-SC, SSB) y superheterodino
%  Compatible con MATLAB (sin toolboxes) y GNU Octave.
%  ========================================================================
%  Objetivos:
%   1. Generar una señal AM y medir su envolvente, espectro y potencias.
%   2. Simular un detector de envolvente y elegir su constante RC.
%   3. Comparar AM, DSB-SC y SSB en espectro, potencia y ancho de banda.
%   4. Calcular la frecuencia imagen y su rechazo en un superheterodino.
%  ========================================================================
clc; close all;
if ~exist('guardar_figuras', 'var'), guardar_figuras = false; end
dBm = @(W) 10*log10(W/1e-3);

%% ---------------- PARTE 1: Señal AM: envolvente, espectro y potencia ----
Ac = 10;       % amplitud de la portadora [V]
m  = 0.5;      % índice de modulación
fc = 100e3;    % portadora [Hz] (múltiplo de 1 kHz)
fm = 5e3;      % moduladora [Hz] (múltiplo de 1 kHz)
R  = 50;       % carga [ohm]
fs = 2e6;  N = 2000;  t = (0:N-1)/fs;                       % 1 ms
s  = Ac*(1 + m*cos(2*pi*fm*t)).*cos(2*pi*fc*t);
env = Ac*(1 + m*cos(2*pi*fm*t));
S  = 2*abs(fft(s))/N;  S = S(1:N/2);  f = (0:N/2-1)*fs/N;
Pc = Ac^2/(2*R);  Pbl = (m*Ac/2)^2/(2*R);  Pt = Pc + 2*Pbl;
fig1 = figure('Name', 'Parte 1: AM');
tv = t <= 2/fm;
subplot(2,1,1); plot(t(tv)*1e3, s(tv), 'b', t(tv)*1e3, env(tv), 'r--', t(tv)*1e3, -env(tv), 'r--'); grid on;
xlabel('t [ms]'); ylabel('V'); title(sprintf('Señal AM, m = %.2f (envolvente en rojo)', m));
subplot(2,1,2); stem(f/1e3, S, 'filled', 'MarkerSize', 3); grid on; xlim([fc-4*fm fc+4*fm]/1e3);
xlabel('f [kHz]'); ylabel('Amplitud [V]'); title('Espectro de la señal AM');
fprintf('Parte 1: componentes: %.0f kHz -> %.3f V, %.0f kHz -> %.3f V, %.0f kHz -> %.3f V\n', ...
  (fc-fm)/1e3, S(round((fc-fm)/1e3)+1), fc/1e3, S(round(fc/1e3)+1), (fc+fm)/1e3, S(round((fc+fm)/1e3)+1));
fprintf('         Vmax = %.2f V, Vmin = %.2f V, ancho de banda = %.0f kHz\n', Ac*(1+m), Ac*(1-m), 2*fm/1e3);
fprintf('         Pc = %.4f W, Pbl = %.4f W c/u, Pt = %.4f W (medida: %.4f W), eficiencia = %.2f %%\n', ...
  Pc, Pbl, Pt, mean(s.^2)/R, 100*2*Pbl/Pt);
if m > 1, fprintf('         ¡SOBREMODULACIÓN! La envolvente se corta y aparece distorsión.\n'); end

%% ---------------- PARTE 2: Detector de envolvente -----------------------
Ad  = 1;       % amplitud de la portadora [V]
md  = 0.8;     % índice de modulación
fcd = 500e3;   % portadora [Hz]
fmd = 2e3;     % moduladora [Hz]
RC  = 40e-6;   % constante de tiempo del detector [s]
fsd = 100*fcd;  td = 0:1/fsd:2/fmd;                          % 100 muestras por ciclo de portadora
xd  = Ad*(1 + md*cos(2*pi*fmd*td)).*cos(2*pi*fcd*td);
yd  = zeros(size(xd));  a = exp(-1/(fsd*RC));
for n = 2:length(xd)
  yd(n) = max(xd(n), yd(n-1)*a);                             % diodo ideal + descarga del RC
end
envd = Ad*(1 + md*cos(2*pi*fmd*td));
RCmax = sqrt(1 - min(md,0.999)^2)/(2*pi*fmd*md);
mitad = td >= 1/fmd;                                         % ignorar el arranque
err = sqrt(mean((yd(mitad) - envd(mitad)).^2))/Ad*100;
fig2 = figure('Name', 'Parte 2: Detector de envolvente');
plot(td*1e3, xd, 'Color', [0.75 0.75 0.75]); hold on;
plot(td*1e3, envd, 'k--', td*1e3, yd, 'r', 'LineWidth', 1.5); grid on;
xlabel('t [ms]'); ylabel('V'); legend('Señal AM', 'Envolvente ideal', 'Salida del detector');
title(sprintf('Detector de envolvente con RC = %.1f \\mus', RC*1e6));
fprintf('\nParte 2: 1/fc = %.2f us; RC = %.2f us; RC máximo (sin recorte diagonal) = %.2f us\n', 1e6/fcd, RC*1e6, RCmax*1e6);
fprintf('         error eficaz respecto a la envolvente = %.2f %%\n', err);

%% ---------------- PARTE 3: AM, DSB-SC y SSB ------------------------------
Ac3 = 10;  m3 = 0.8;  fc3 = 100e3;  fm3 = 5e3;  R3 = 50;
s_am  = Ac3*(1 + m3*cos(2*pi*fm3*t)).*cos(2*pi*fc3*t);
s_dsb = Ac3*m3*cos(2*pi*fm3*t).*cos(2*pi*fc3*t);
s_ssb = (Ac3*m3/2)*(cos(2*pi*fm3*t).*cos(2*pi*fc3*t) - sin(2*pi*fm3*t).*sin(2*pi*fc3*t));   % método de fase (BLS)
P = [mean(s_am.^2) mean(s_dsb.^2) mean(s_ssb.^2)]/R3;
fig3 = figure('Name', 'Parte 3: AM, DSB-SC y SSB');
tv3 = t <= 2/fm3;
subplot(2,1,1); plot(t(tv3)*1e3, s_dsb(tv3), 'b', t(tv3)*1e3, s_ssb(tv3), 'r'); grid on;
xlabel('t [ms]'); ylabel('V'); legend('DSB-SC', 'SSB (BLS)'); title('Señales en el tiempo');
subplot(2,1,2);
E = [2*abs(fft(s_am))/N; 2*abs(fft(s_dsb))/N; 2*abs(fft(s_ssb))/N];
kk = round((fc3-2*fm3)/1e3):round((fc3+2*fm3)/1e3);
bar(kk, E(:, kk+1)'); grid on; legend('AM', 'DSB-SC', 'SSB'); xlabel('f [kHz]'); ylabel('Amplitud [V]');
title('Espectros');
fprintf('\nParte 3: potencia total: AM = %.4f W, DSB-SC = %.4f W (%.1f %% de AM), SSB = %.4f W (%.1f %% de AM)\n', ...
  P(1), P(2), 100*P(2)/P(1), P(3), 100*P(3)/P(1));
fprintf('         ancho de banda: AM = %.0f kHz, DSB-SC = %.0f kHz, SSB = %.0f kHz\n', 2*fm3/1e3, 2*fm3/1e3, fm3/1e3);

%% ---------------- PARTE 4: Superheterodino y frecuencia imagen ----------
fRF = 600e3;   % emisora deseada [Hz]
FI  = 455e3;   % frecuencia intermedia [Hz]
Q   = 40;      % factor de calidad del filtro de RF
fOL = fRF + FI;  fim = fRF + 2*FI;
rho = fim/fRF - fRF/fim;  IFRR = sqrt(1 + (Q*rho)^2);
ff  = linspace(100e3, 2.5e6, 2000);
Hrf = 1./sqrt(1 + (Q*(ff/fRF - fRF./ff)).^2);
fig4 = figure('Name', 'Parte 4: Superheterodino');
plot(ff/1e3, 20*log10(Hrf), 'b', 'LineWidth', 1.5); grid on; hold on;
plot([fRF fRF]/1e3, [-60 0], 'g--', [fim fim]/1e3, [-60 0], 'r--', [fOL fOL]/1e3, [-60 0], 'k:');
xlabel('f [kHz]'); ylabel('|H_{RF}| [dB]'); ylim([-60 3]); legend('Filtro de RF', 'f_{RF}', 'f_{imagen}', 'f_{OL}');
title(sprintf('Rechazo de imagen = %.1f dB', 20*log10(IFRR)));
fprintf('\nParte 4: fOL = %.0f kHz, f imagen = %.0f kHz\n', fOL/1e3, fim/1e3);
fprintf('         rho = %.4f, rechazo de imagen = %.2f (%.2f dB)\n', rho, IFRR, 20*log10(IFRR));

%% ---------------- Guardar figuras (opcional) ---------------------------
if guardar_figuras
  figs = [fig1 fig2 fig3 fig4];
  for e = 1:length(figs)
    set(figs(e), 'Position', [100 100 900 480]);
    saveas(figs(e), sprintf('lab04a_fig%d.png', e));
  end
  fprintf('\nFiguras guardadas como lab04a_fig1.png ... lab04a_fig%d.png\n', length(figs));
end

%% ---------------- PREGUNTAS PARA EL INFORME ----------------------------
% 1. Ponga m = 1,2 en la parte 1. ¿Qué le pasa a la envolvente? ¿Por qué no se puede usar un detector de envolvente?
% 2. En la parte 2, pruebe RC = 5 us y RC = 150 us. Explique los dos defectos que aparecen.
% 3. ¿Qué porcentaje de la potencia de AM lleva la información? ¿Cómo lo mejoran DSB-SC y SSB?
% 4. En la parte 4, ¿cómo cambia el rechazo de imagen si se sube la FI a 10,7 MHz? ¿Y si Q baja a 10?
