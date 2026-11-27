%% ========================================================================
%  UMSS - FCyT - Ingeniería Electrónica - Telecomunicaciones I
%  Docente: MSc. Ing. Jorge Zambrana Vilar
%  LABORATORIO 5B: Medios no guiados — enlace de radio y satélites
%  Compatible con MATLAB (sin toolboxes) y GNU Octave.
%  ========================================================================
%  Objetivos:
%   1. Calcular el presupuesto de un enlace de radio (pérdida en espacio libre).
%   2. Ver el efecto del ruido, la interferencia y el desvanecimiento en un enlace digital.
%   3. Comparar latencia y pérdida de un satélite GEO (Tupak Katari) y uno LEO (Starlink),
%      y calcular el apuntamiento al TKSat-1 desde Bolivia.
%  ========================================================================
clc; close all;
if ~exist('guardar_figuras', 'var'), guardar_figuras = false; end
c = 299792458;
fspl = @(dkm, fMHz) 32.44 + 20*log10(dkm) + 20*log10(fMHz);

%% ---------------- PARTE 1: Presupuesto de enlace ------------------------
Pt = 30;  Gt = 30;  Gr = 30;   % potencia [dBm] y ganancias [dBi]
fMHz = 7000;  d = 40;          % frecuencia [MHz] y distancia [km]
Lc = 4;  Ll = 3;               % pérdidas en cables y por lluvia [dB]
sens = -80;                    % sensibilidad del receptor [dBm]
L0 = fspl(d, fMHz);  Pr = Pt + Gt + Gr - L0 - Lc - Ll;
dd = linspace(d/20, 3*d, 300);
fig1 = figure('Name', 'Parte 1: Presupuesto');
plot(dd, Pt + Gt + Gr - fspl(dd, fMHz) - Lc - Ll, 'b', [dd(1) dd(end)], [sens sens], 'r--', d, Pr, 'ko', 'LineWidth', 1.5); grid on;
xlabel('d [km]'); ylabel('P_r [dBm]'); legend('Potencia recibida', 'Sensibilidad', 'Su enlace'); title(sprintf('Enlace de %.0f MHz', fMHz));
fprintf('Parte 1: FSPL = %.2f dB; Pr = %.2f dBm; margen = %.2f dB\n', L0, Pr, Pr - sens);
fprintf('         distancia máxima (margen 0) = %.1f km\n', 10^((Pt + Gt + Gr - Lc - Ll - sens - 32.44 - 20*log10(fMHz))/20));

%% ---------------- PARTE 2: Ruido, interferencia y desvanecimiento -------
SNRdB = 10;    % relación señal a ruido [dB]
SIRdB = 30;    % relación señal a interferencia [dB]
desv  = 0;     % 0 sin desvanecimiento · 1 Rayleigh (multitrayecto)
Ns = 400;  sg = 10^(-SNRdB/20);  Ai = 10^(-SIRdB/20);
semilla = 7;  s = zeros(1, Ns);
for k = 1:Ns, semilla = mod(1103515245*semilla + 12345, 2^31); s(k) = 2*mod(floor(semilla/65536), 2) - 1; end
h = ones(1, Ns);
if desv == 1
  for b = 1:20:Ns, h(b:min(b+19, Ns)) = (randn + 1j*randn)/sqrt(2); end
end
r = h.*s + Ai*exp(1j*(2*pi*0.07*(1:Ns) + 2*pi*rand)) + sg*(randn(1, Ns) + 1j*randn(1, Ns));
dec = sign(real(conj(h).*r));  errores = sum(dec ~= s);
fig2 = figure('Name', 'Parte 2: Canal inalámbrico');
subplot(1,2,1); plot(real(r), imag(r), '.', [-1 1], [0 0], 'r+', 'MarkerSize', 10); axis equal; grid on;
xlabel('I'); ylabel('Q'); title('Constelación BPSK recibida');
subplot(1,2,2); plot(20*log10(abs(h)), 'LineWidth', 1.2); grid on; ylim([-30 10]);
xlabel('Símbolo'); ylabel('|h| [dB]'); title('Ganancia del canal');
fprintf('\nParte 2: S/N = %.1f dB, S/I = %.1f dB, desvanecimiento = %d\n', SNRdB, SIRdB, desv);
fprintf('         BER teórica (sólo ruido) = %.3g; errores medidos = %d de %d\n', 0.5*erfc(1/(sg*sqrt(2))), errores, Ns);

%% ---------------- PARTE 3: Satélites GEO y LEO ---------------------------
h_km = 550;     % altura del satélite a comparar [km]
fGHz = 12;      % frecuencia del enlace [GHz] (banda Ku)
lat = -17.39;  lon = -66.16;   % estación terrena (Cochabamba)
lonsat = -87.2;                % posición orbital del TKSat-1 [grados]
R = 6378.137;  r = 42164.17;
cg = cosd(lat)*cosd(lon - lonsat);
dgeo = sqrt(R^2 + r^2 - 2*R*r*cg);  el = atand((cg - R/r)/sqrt(1 - cg^2));
hs = logspace(log10(200), log10(40000), 300);
fig3 = figure('Name', 'Parte 3: Satélites');
subplot(1,2,1); semilogx(hs, 4*hs*1e3/c*1e3, 'b', [480 550 8062 35786], 4*[480 550 8062 35786]*1e3/c*1e3, 'ro', 'LineWidth', 1.5); grid on;
xlabel('Altura [km]'); ylabel('Ida y vuelta mínima [ms]'); title('Latencia por la altura');
text(550, 30, 'Starlink'); text(8062, 150, 'MEO'); text(35786, 400, 'GEO (TKSat-1)', 'HorizontalAlignment', 'right');
subplot(1,2,2); semilogx(hs, fspl(hs, fGHz*1e3), 'r', 'LineWidth', 1.5); grid on;
xlabel('Altura [km]'); ylabel('FSPL [dB]'); title(sprintf('Pérdida en espacio libre a %.0f GHz', fGHz));
fprintf('\nParte 3: satélite a %.0f km: ida y vuelta mínima = %.2f ms; FSPL = %.2f dB\n', h_km, 4*h_km*1e3/c*1e3, fspl(h_km, fGHz*1e3));
fprintf('         GEO (35786 km): ida y vuelta mínima = %.2f ms; FSPL = %.2f dB\n', 4*35786e3/c*1e3, fspl(35786, fGHz*1e3));
fprintf('         TKSat-1 desde (%.2f, %.2f): distancia = %.1f km, elevación = %.2f°, FSPL = %.2f dB\n', lat, lon, dgeo, el, fspl(dgeo, fGHz*1e3));

%% ---------------- Guardar figuras (opcional) ---------------------------
if guardar_figuras
  figs = [fig1 fig2 fig3];
  for e = 1:length(figs), set(figs(e), 'Position', [100 100 900 480]); saveas(figs(e), sprintf('lab05b_fig%d.png', e)); end
  fprintf('\nFiguras guardadas como lab05b_fig1.png ... lab05b_fig%d.png\n', length(figs));
end

%% ---------------- PREGUNTAS PARA EL INFORME ----------------------------
% 1. ¿Cuántos dB se pierden cada vez que se duplica la distancia? ¿Y la frecuencia?
% 2. Con desvanecimiento Rayleigh, ¿por qué aparecen errores aunque la S/N promedio sea alta?
% 3. ¿Por qué una videollamada por un satélite GEO se siente «con eco» y por Starlink no?
% 4. ¿Por qué una antena de Starlink tiene que «seguir» a los satélites y una de TV satelital no?
